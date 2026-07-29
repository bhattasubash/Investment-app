import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { NotificationService } from '../notification/notification.service';
import { Cron } from '@nestjs/schedule';
import { randomUUID } from 'crypto';
import {
  RANK_DEFAULT,
  RANK_COUNT,
  RANK_LEVEL_1_DIRECT_COUNT,
  RANK_LEVEL_2_DIRECT_RANK_MIN, RANK_LEVEL_2_DIRECT_COUNT_AT_RANK, RANK_LEVEL_2_TOTAL_TEAM_SIZE,
  RANK_LEVEL_3_DIRECT_RANK_MIN, RANK_LEVEL_3_DIRECT_COUNT_AT_RANK, RANK_LEVEL_3_TOTAL_TEAM_SIZE,
  RANK_LEVEL_4_DIRECT_RANK_MIN, RANK_LEVEL_4_DIRECT_COUNT_AT_RANK, RANK_LEVEL_4_TOTAL_TEAM_SIZE,
  RANK_LEVEL_5_DIRECT_RANK_MIN, RANK_LEVEL_5_DIRECT_COUNT_AT_RANK, RANK_LEVEL_5_TOTAL_TEAM_SIZE,
  RANK_LEVEL_6_DIRECT_RANK_MIN, RANK_LEVEL_6_DIRECT_COUNT_AT_RANK, RANK_LEVEL_6_TOTAL_TEAM_SIZE,
  RANK_LEVEL_7_DIRECT_RANK_MIN, RANK_LEVEL_7_DIRECT_COUNT_AT_RANK, RANK_LEVEL_7_TOTAL_TEAM_SIZE,
} from '@investment-platform/shared-constants';

// ─── Internal computation types ────────────────────────────────────────────────

interface UserNode {
  id: string;
  referredBy: string | null;
  accountStatus: string;
  /** IDs of direct referrals with ≥1 APPROVED deposit */
  directQualifyingIds: Set<string>;
  /** All qualifying investors in the entire subtree (any depth) */
  totalTeamSize: number;
  /** The rank computed in this run (mutated pass by pass) */
  computedRank: number;
}

// Level config table — each row maps a level to its qualification thresholds.
// Using the named constants from shared-constants so numbers are never magic literals.
interface LevelConfig {
  level: number;
  directCountAtRank: number;
  directRankMin: number;
  totalTeamSize: number;
}

const LEVEL_CONFIGS: LevelConfig[] = [
  // Level 1 has no "direct members at rank X" requirement — only raw direct-qualifying count.
  // It is handled as a special case in the computation; this table starts at Level 2.
  { level: 2, directCountAtRank: RANK_LEVEL_2_DIRECT_COUNT_AT_RANK, directRankMin: RANK_LEVEL_2_DIRECT_RANK_MIN, totalTeamSize: RANK_LEVEL_2_TOTAL_TEAM_SIZE },
  { level: 3, directCountAtRank: RANK_LEVEL_3_DIRECT_COUNT_AT_RANK, directRankMin: RANK_LEVEL_3_DIRECT_RANK_MIN, totalTeamSize: RANK_LEVEL_3_TOTAL_TEAM_SIZE },
  { level: 4, directCountAtRank: RANK_LEVEL_4_DIRECT_COUNT_AT_RANK, directRankMin: RANK_LEVEL_4_DIRECT_RANK_MIN, totalTeamSize: RANK_LEVEL_4_TOTAL_TEAM_SIZE },
  { level: 5, directCountAtRank: RANK_LEVEL_5_DIRECT_COUNT_AT_RANK, directRankMin: RANK_LEVEL_5_DIRECT_RANK_MIN, totalTeamSize: RANK_LEVEL_5_TOTAL_TEAM_SIZE },
  { level: 6, directCountAtRank: RANK_LEVEL_6_DIRECT_COUNT_AT_RANK, directRankMin: RANK_LEVEL_6_DIRECT_RANK_MIN, totalTeamSize: RANK_LEVEL_6_TOTAL_TEAM_SIZE },
  { level: 7, directCountAtRank: RANK_LEVEL_7_DIRECT_COUNT_AT_RANK, directRankMin: RANK_LEVEL_7_DIRECT_RANK_MIN, totalTeamSize: RANK_LEVEL_7_TOTAL_TEAM_SIZE },
];

// ─── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class RankService {
  constructor(
    @Inject(PrismaService) private prisma: PrismaService,
    @Inject(RedisService) private redisService: RedisService,
    @Inject(NotificationService) private notificationService: NotificationService,
  ) {}

  // ─── Public API ─────────────────────────────────────────────────────────────

  /**
   * Returns the current rank snapshot for a single user (for the user-facing profile screen).
   */
  async getUserRankSnapshot(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        currentRank: true,
        directQualifyingCount: true,
        totalTeamSize: true,
      },
    });

    if (!user) {
      return null;
    }

    const nextRankRequirements = this.getNextRankRequirements(user.currentRank);

    return {
      currentRank: user.currentRank,
      directQualifyingCount: user.directQualifyingCount,
      totalTeamSize: user.totalTeamSize,
      nextRank: nextRankRequirements,
    };
  }

  /**
   * Returns rank history for a user (newest first).
   */
  async getUserRankHistory(userId: string) {
    return this.prisma.rankHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Returns all users with their rank data for the admin rank management panel.
   */
  async getAllUsersRankData() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        currentRank: true,
        directQualifyingCount: true,
        totalTeamSize: true,
        accountStatus: true,
        createdAt: true,
      },
      orderBy: [{ currentRank: 'desc' }, { totalTeamSize: 'desc' }],
    });
  }

  // ─── Scheduled run ──────────────────────────────────────────────────────────

  /**
   * Daily rank recalculation. Runs at 01:00 UTC (one hour after daily compounding at 00:00).
   * Uses a Redis distributed lock to ensure single-instance execution across nodes.
   *
   * ⚠️  KNOWN FUTURE SCALING CONCERN:
   * This performs a full recalculation across ALL users on every run. For small to medium
   * user bases this is fine, but once users number in the hundreds of thousands the
   * in-memory tree approach here will need to be replaced with an incremental/graph DB
   * approach. Flag for architecture review when user count exceeds ~50,000.
   */
  @Cron('0 1 * * *') // 01:00 UTC daily
  async runDailyRankRecalculation() {
    const todayStr = new Date().toISOString().split('T')[0];
    const lockKey = `lock:rank:recalculation:${todayStr}`;
    const instanceId = randomUUID();

    const client = this.redisService.getClient();
    const acquired = await client.set(lockKey, instanceId, { NX: true, EX: 3600 });

    if (!acquired) {
      console.log(`[RankService] Lock for ${todayStr} already claimed. Skipping.`);
      return;
    }

    console.log(`[RankService] Acquired lock for ${todayStr}. Starting rank recalculation...`);
    const result = await this.recalculateAllRanks('CRON');
    console.log(`[RankService] Rank recalculation complete: ${result.upgrades} upgrades, ${result.downgrades} downgrades, ${result.unchanged} unchanged.`);
  }

  /**
   * Manually triggers a full rank recalculation. Called from the admin panel.
   * Does NOT use a date-based lock so it can run any time an admin requests it.
   */
  async triggerManualRecalculation(adminId: string) {
    console.log(`[RankService] Manual recalculation triggered by admin ${adminId}`);
    const result = await this.recalculateAllRanks('MANUAL_ADMIN');

    // Write audit log entry for the manual trigger
    try {
      await this.prisma.auditLog.create({
        data: {
          eventType: 'RANK_MANUAL_RECALCULATION',
          adminId,
          description: `Manual rank recalculation triggered. Upgrades: ${result.upgrades}, Downgrades: ${result.downgrades}, Unchanged: ${result.unchanged}.`,
          result: 'SUCCESS',
        },
      });
    } catch (err) {
      console.error('[RankService] Failed to write audit log for manual recalculation:', err);
    }

    return result;
  }

  // ─── Core computation ───────────────────────────────────────────────────────

  /**
   * THE MAIN RANK ENGINE.
   *
   * Algorithm (dependency-order multi-pass):
   *
   * Step 1 — Load all users + the set of user IDs that have ≥1 APPROVED deposit
   *          ("qualifying investors"). Build an in-memory adjacency map (who referred whom).
   *
   * Step 2 — For every user, compute two raw numbers via DFS:
   *          a. directQualifyingCount: count of direct referrals who are qualifying investors.
   *          b. totalTeamSize: count of ALL qualifying investors in the entire downline subtree.
   *
   * Step 3 — Pass 1 (Rank 1): For every user whose directQualifyingCount ≥
   *          RANK_LEVEL_1_DIRECT_COUNT, set computedRank = 1.
   *
   * Step 4 — Passes 2–7 (Ranks 2–7): For each level L, iterate all users and check:
   *          - count of direct members whose computedRank (from the previous pass) ≥ (L-1)
   *            is at least the required threshold for level L.
   *          - totalTeamSize ≥ the required threshold for level L.
   *          If both conditions met, set computedRank = L.
   *
   *          This must run in dependency order (1 before 2, 2 before 3, etc.) because
   *          Level 2 depends on Level 1 results. A single-pass approach would produce
   *          wrong results when a sub-tree's ranks influence the parent.
   *
   * Step 5 — Persist: Write the computed rank + raw stats to the users table.
   *          For any user whose rank changed vs what was previously stored, write a
   *          RankHistory record and an AuditLog entry.
   */
  async recalculateAllRanks(triggeredBy: 'CRON' | 'MANUAL_ADMIN'): Promise<{
    upgrades: number;
    downgrades: number;
    unchanged: number;
    total: number;
  }> {
    // ── Step 1: Load all users and the qualifying investor set ──────────────────
    const allUsers = await this.prisma.user.findMany({
      select: {
        id: true,
        referredBy: true,
        accountStatus: true,
        currentRank: true,
        deposits: {
          where: { status: 'APPROVED' },
          select: { id: true },
          take: 1, // We only need to know if ≥1 exists
        },
      },
    });

    // Set of user IDs who have ≥1 APPROVED deposit (these are "qualifying investors")
    const qualifyingInvestorIds = new Set<string>(
      allUsers.filter(u => u.deposits.length > 0).map(u => u.id),
    );

    // Build adjacency: parentId → [childId, ...] using referredBy
    const childrenOf = new Map<string, string[]>();
    for (const u of allUsers) {
      if (!childrenOf.has(u.id)) childrenOf.set(u.id, []);
      if (u.referredBy) {
        if (!childrenOf.has(u.referredBy)) childrenOf.set(u.referredBy, []);
        childrenOf.get(u.referredBy)!.push(u.id);
      }
    }

    // Build NodeMap for O(1) lookup
    const nodeMap = new Map<string, UserNode>();
    for (const u of allUsers) {
      nodeMap.set(u.id, {
        id: u.id,
        referredBy: u.referredBy ?? null,
        accountStatus: u.accountStatus,
        directQualifyingIds: new Set<string>(),
        totalTeamSize: 0,
        computedRank: RANK_DEFAULT,
      });
    }

    // ── Step 2: Compute directQualifyingCount + totalTeamSize for every user ────
    // We use a post-order DFS (children before parents) to propagate subtree totals.
    // The subtree total for a user = sum of subtree totals of their children + the
    // count of their children who are qualifying investors themselves.

    // Identify root nodes (users with no referrer, or whose referrer is not in our set)
    const roots = allUsers
      .filter(u => !u.referredBy || !nodeMap.has(u.referredBy))
      .map(u => u.id);

    // Iterative post-order DFS using an explicit stack to avoid call-stack overflow
    // on very deep referral trees.
    const visited = new Set<string>();
    const stack: Array<{ id: string; phase: 'enter' | 'exit' }> = roots.map(id => ({ id, phase: 'enter' }));

    while (stack.length > 0) {
      const frame = stack[stack.length - 1];

      if (frame.phase === 'enter') {
        if (visited.has(frame.id)) {
          stack.pop();
          continue;
        }
        visited.add(frame.id);
        frame.phase = 'exit';

        // Push children to be processed first (enter phase)
        const children = childrenOf.get(frame.id) ?? [];
        for (const childId of children) {
          if (!visited.has(childId)) {
            stack.push({ id: childId, phase: 'enter' });
          }
        }
      } else {
        // Exit phase: all children have been fully processed
        stack.pop();
        const node = nodeMap.get(frame.id);
        if (!node) continue;

        const children = childrenOf.get(frame.id) ?? [];
        let subtreeTotal = 0;

        for (const childId of children) {
          const childNode = nodeMap.get(childId);
          if (!childNode) continue;

          // Accumulate the child's subtree total into this node's total
          subtreeTotal += childNode.totalTeamSize;

          // If this child is a qualifying investor, count them as direct qualifying
          if (qualifyingInvestorIds.has(childId)) {
            node.directQualifyingIds.add(childId);
            subtreeTotal += 1; // The child themselves counts in the total
          }
        }

        node.totalTeamSize = subtreeTotal;
      }
    }

    // ── Step 3: Pass 1 — evaluate Rank 1 for all users ──────────────────────────
    // Rank 1 depends only on raw directQualifyingCount (no rank dependency on others).
    for (const node of nodeMap.values()) {
      if (node.directQualifyingIds.size >= RANK_LEVEL_1_DIRECT_COUNT) {
        node.computedRank = 1;
      }
    }

    // ── Step 4: Passes 2–7 — each pass depends on the previous pass's ranks ─────
    for (const config of LEVEL_CONFIGS) {
      // For each user, count their direct qualifying members who now have computedRank >= required
      for (const node of nodeMap.values()) {
        // Must first meet the team size threshold
        if (node.totalTeamSize < config.totalTeamSize) continue;

        // Count direct qualifying members at or above the required rank
        let directAtRequiredRank = 0;
        for (const directId of node.directQualifyingIds) {
          const directNode = nodeMap.get(directId);
          if (directNode && directNode.computedRank >= config.directRankMin) {
            directAtRequiredRank++;
          }
        }

        if (directAtRequiredRank >= config.directCountAtRank) {
          // Assign this level as the new rank. Since we iterate levels in ascending order
          // and never assign a lower level than what's already set, this naturally gives
          // the HIGHEST level the user qualifies for.
          node.computedRank = config.level;
        }
      }
    }

    // ── Step 5: Persist changes to DB ────────────────────────────────────────────
    let upgrades = 0;
    let downgrades = 0;
    let unchanged = 0;

    const previousRanks = new Map(allUsers.map(u => [u.id, u.currentRank]));

    for (const node of nodeMap.values()) {
      const prevRank = previousRanks.get(node.id) ?? RANK_DEFAULT;
      const newRank = node.computedRank;
      const directCount = node.directQualifyingIds.size;
      const teamSize = node.totalTeamSize;

      // Always write the current qualifying stats back regardless of rank change
      await this.prisma.user.update({
        where: { id: node.id },
        data: {
          currentRank: newRank,
          directQualifyingCount: directCount,
          totalTeamSize: teamSize,
        },
      });

      if (newRank === prevRank) {
        unchanged++;
        continue;
      }

      const isUpgrade = newRank > prevRank;
      if (isUpgrade) upgrades++; else downgrades++;

      const changeReason = isUpgrade ? 'UPGRADE' : 'DOWNGRADE';

      // Write RankHistory record (immutable audit trail)
      await this.prisma.rankHistory.create({
        data: {
          userId: node.id,
          previousRank: prevRank,
          newRank,
          changeReason,
          triggeredBy,
        },
      });

      // Write AuditLog entry
      try {
        await this.prisma.auditLog.create({
          data: {
            eventType: `RANK_${changeReason}`,
            userId: node.id,
            description: `User rank ${changeReason.toLowerCase()}d from ${prevRank} to ${newRank}. Direct qualifying: ${directCount}, Total team: ${teamSize}. Trigger: ${triggeredBy}.`,
            result: 'SUCCESS',
          },
        });
      } catch (err) {
        console.error(`[RankService] Failed to write audit log for user ${node.id}:`, err);
      }

      // Send in-app notification to the user on rank change
      try {
        const rankLabel = newRank === RANK_DEFAULT ? 'Unranked' : `Level ${newRank}`;
        const prevLabel = prevRank === RANK_DEFAULT ? 'Unranked' : `Level ${prevRank}`;
        await this.notificationService.createNotification(
          node.id,
          'SYSTEM',
          isUpgrade ? `🏆 Rank Upgraded to ${rankLabel}!` : `Rank Updated to ${rankLabel}`,
          isUpgrade
            ? `Congratulations! Your rank has been upgraded from ${prevLabel} to ${rankLabel} based on your team's performance.`
            : `Your rank has been updated from ${prevLabel} to ${rankLabel} due to a change in your team's qualification status.`,
        );
      } catch (err) {
        console.error(`[RankService] Failed to send rank notification to user ${node.id}:`, err);
      }
    }

    return { upgrades, downgrades, unchanged, total: nodeMap.size };
  }

  // ─── Helper methods ─────────────────────────────────────────────────────────

  /**
   * Returns the qualification requirements for the next rank above currentRank.
   * Returns null if the user is already at max rank.
   */
  private getNextRankRequirements(currentRank: number): {
    level: number;
    directCountAtRank?: number;
    directRankMin?: number;
    totalTeamSizeRequired: number;
    directCountRequired: number;
  } | null {
    const nextLevel = currentRank + 1;

    if (nextLevel > RANK_COUNT) return null;

    if (nextLevel === 1) {
      return {
        level: 1,
        directCountRequired: RANK_LEVEL_1_DIRECT_COUNT,
        totalTeamSizeRequired: RANK_LEVEL_1_DIRECT_COUNT, // same number — team IS the direct set at L1
      };
    }

    const config = LEVEL_CONFIGS.find(c => c.level === nextLevel);
    if (!config) return null;

    return {
      level: nextLevel,
      directCountAtRank: config.directCountAtRank,
      directRankMin: config.directRankMin,
      directCountRequired: config.directCountAtRank,
      totalTeamSizeRequired: config.totalTeamSize,
    };
  }
}
