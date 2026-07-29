'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Trophy,
  Users,
  TrendingUp,
  Search,
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckCircle,
  AlertCircle,
  History,
  Zap,
} from 'lucide-react';
import { api } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UserRankRow {
  id: string;
  fullName: string;
  email: string;
  currentRank: number;
  directQualifyingCount: number;
  totalTeamSize: number;
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: string;
}

interface RankHistoryEntry {
  id: string;
  previousRank: number;
  newRank: number;
  changeReason: 'UPGRADE' | 'DOWNGRADE' | 'INIT';
  triggeredBy: 'CRON' | 'MANUAL_ADMIN';
  createdAt: string;
}

interface RecalcResult {
  upgrades: number;
  downgrades: number;
  unchanged: number;
  total: number;
}

// ─── Rank badge config ────────────────────────────────────────────────────────
const RANK_COLORS: Record<number, { bg: string; text: string; border: string; label: string }> = {
  0: { bg: 'rgba(75,85,99,0.3)', text: '#9ca3af', border: '#4b5563', label: 'Unranked' },
  1: { bg: 'rgba(234,179,8,0.15)', text: '#facc15', border: '#eab308', label: 'Level 1' },
  2: { bg: 'rgba(59,130,246,0.15)', text: '#60a5fa', border: '#3b82f6', label: 'Level 2' },
  3: { bg: 'rgba(168,85,247,0.15)', text: '#c084fc', border: '#a855f7', label: 'Level 3' },
  4: { bg: 'rgba(249,115,22,0.15)', text: '#fb923c', border: '#f97316', label: 'Level 4' },
  5: { bg: 'rgba(20,184,166,0.15)', text: '#2dd4bf', border: '#14b8a6', label: 'Level 5' },
  6: { bg: 'rgba(239,68,68,0.15)', text: '#f87171', border: '#ef4444', label: 'Level 6' },
  7: { bg: 'rgba(250,204,21,0.2)', text: '#fcd34d', border: '#f59e0b', label: 'Level 7 ✦' },
};

function RankBadge({ rank }: { rank: number }) {
  const cfg = RANK_COLORS[rank] ?? RANK_COLORS[0];
  return (
    <span
      style={{
        background: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
        padding: '2px 10px',
        borderRadius: 9999,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      {cfg.label}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function RanksPage() {
  const [rows, setRows] = useState<UserRankRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRank, setFilterRank] = useState<number | 'ALL'>('ALL');
  const [sortField, setSortField] = useState<'currentRank' | 'totalTeamSize' | 'directQualifyingCount'>('currentRank');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [recalcResult, setRecalcResult] = useState<RecalcResult | null>(null);

  // History drawer
  const [historyUserId, setHistoryUserId] = useState<string | null>(null);
  const [historyUserName, setHistoryUserName] = useState('');
  const [historyEntries, setHistoryEntries] = useState<RankHistoryEntry[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await api.get<UserRankRow[]>('/api/ranks');
      setRows(data ?? []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load rank data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Recalculate ───────────────────────────────────────────────────────────
  const handleRecalculate = async () => {
    if (isRecalculating) return;
    setIsRecalculating(true);
    setSuccessMsg('');
    setErrorMsg('');
    setRecalcResult(null);
    try {
      const result = await api.post<RecalcResult>('/api/ranks/recalculate');
      setRecalcResult(result);
      setSuccessMsg(`Recalculation complete: ${result.upgrades} upgrades, ${result.downgrades} downgrades.`);
      await loadData(); // Refresh table
    } catch (err: any) {
      setErrorMsg(err.message || 'Recalculation failed.');
    } finally {
      setIsRecalculating(false);
    }
  };

  // ── History drawer ────────────────────────────────────────────────────────
  const openHistory = async (user: UserRankRow) => {
    setHistoryUserId(user.id);
    setHistoryUserName(user.fullName);
    setHistoryEntries([]);
    setIsHistoryLoading(true);
    try {
      const history = await api.get<RankHistoryEntry[]>(`/api/ranks/${user.id}/history`);
      setHistoryEntries(history ?? []);
    } catch {
      setHistoryEntries([]);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const closeHistory = () => setHistoryUserId(null);

  // ── Filter + sort ─────────────────────────────────────────────────────────
  const q = searchQuery.toLowerCase();
  const filtered = rows
    .filter(r =>
      (filterRank === 'ALL' || r.currentRank === filterRank) &&
      (r.fullName.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)),
    )
    .sort((a, b) => {
      const mul = sortDir === 'desc' ? -1 : 1;
      return (a[sortField] - b[sortField]) * mul;
    });

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  const SortIcon = ({ field }: { field: typeof sortField }) =>
    sortField === field
      ? (sortDir === 'desc' ? <ChevronDown size={14} /> : <ChevronUp size={14} />)
      : null;

  // ── Summary stats ─────────────────────────────────────────────────────────
  const rankCounts = rows.reduce<Record<number, number>>((acc, r) => {
    acc[r.currentRank] = (acc[r.currentRank] || 0) + 1;
    return acc;
  }, {});

  const topRankUsers = rows.filter(r => r.currentRank >= 5).length;

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div style={{ padding: '24px', color: '#e2e8f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f1f5f9', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={24} color="#facc15" /> Rank Management
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 14, margin: '4px 0 0' }}>
            View user ranks · Trigger recalculation · View rank history
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={loadData}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 13 }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={handleRecalculate}
            disabled={isRecalculating}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: isRecalculating ? 'rgba(234,179,8,0.1)' : 'rgba(234,179,8,0.15)', border: '1px solid #eab308', borderRadius: 8, color: '#facc15', cursor: isRecalculating ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 600 }}
          >
            {isRecalculating ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
            {isRecalculating ? 'Recalculating...' : 'Recalculate All Ranks'}
          </button>
        </div>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid #22c55e', borderRadius: 8, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#86efac' }}>
          <CheckCircle size={14} /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', borderRadius: 8, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#fca5a5' }}>
          <AlertCircle size={14} /> {errorMsg}
        </div>
      )}

      {/* Recalc result summary */}
      {recalcResult && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Total Processed', value: recalcResult.total, color: '#94a3b8' },
            { label: 'Upgrades', value: recalcResult.upgrades, color: '#4ade80' },
            { label: 'Downgrades', value: recalcResult.downgrades, color: '#f87171' },
            { label: 'Unchanged', value: recalcResult.unchanged, color: '#60a5fa' },
          ].map(stat => (
            <div key={stat.label} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '12px 16px' }}>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>{stat.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: stat.color }}>{stat.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Users size={16} color="#60a5fa" />
            <span style={{ fontSize: 13, color: '#94a3b8' }}>Total Users</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#f1f5f9' }}>{rows.length}</div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Trophy size={16} color="#facc15" />
            <span style={{ fontSize: 13, color: '#94a3b8' }}>Ranked Users (L1+)</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#facc15' }}>{rows.filter(r => r.currentRank > 0).length}</div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <TrendingUp size={16} color="#c084fc" />
            <span style={{ fontSize: 13, color: '#94a3b8' }}>Elite (L5–L7)</span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#c084fc' }}>{topRankUsers}</div>
        </div>
      </div>

      {/* Rank distribution mini-bar */}
      <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '14px 18px', marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 10, fontWeight: 600 }}>Rank Distribution</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map(rank => {
            const count = rankCounts[rank] || 0;
            const cfg = RANK_COLORS[rank];
            return (
              <div key={rank} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }} onClick={() => setFilterRank(filterRank === rank ? 'ALL' : rank)}>
                <RankBadge rank={rank} />
                <span style={{ fontSize: 13, color: '#94a3b8' }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            style={{ width: '100%', paddingLeft: 32, padding: '8px 12px 8px 32px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <select
          value={filterRank}
          onChange={e => setFilterRank(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
          style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#e2e8f0', fontSize: 13, outline: 'none' }}
        >
          <option value="ALL">All Ranks</option>
          <option value={0}>Unranked</option>
          {[1,2,3,4,5,6,7].map(l => <option key={l} value={l}>Level {l}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>
            <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 8px', display: 'block' }} />
            Loading rank data...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>No users match your filter.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', color: '#64748b', fontWeight: 600 }}>User</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>Status</th>
                <th
                  style={{ padding: '12px 16px', textAlign: 'center', color: '#64748b', fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => toggleSort('currentRank')}
                >
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    Rank <SortIcon field="currentRank" />
                  </span>
                </th>
                <th
                  style={{ padding: '12px 16px', textAlign: 'center', color: '#64748b', fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => toggleSort('directQualifyingCount')}
                >
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    Direct Qualifying <SortIcon field="directQualifyingCount" />
                  </span>
                </th>
                <th
                  style={{ padding: '12px 16px', textAlign: 'center', color: '#64748b', fontWeight: 600, cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => toggleSort('totalTeamSize')}
                >
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    Total Team <SortIcon field="totalTeamSize" />
                  </span>
                </th>
                <th style={{ padding: '12px 16px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>History</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, idx) => (
                <tr
                  key={row.id}
                  style={{
                    borderBottom: idx < filtered.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={e => (e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)')}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{row.fullName}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{row.email}</div>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <span style={{
                      background: row.accountStatus === 'ACTIVE' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                      color: row.accountStatus === 'ACTIVE' ? '#4ade80' : '#f87171',
                      border: `1px solid ${row.accountStatus === 'ACTIVE' ? '#22c55e' : '#ef4444'}`,
                      padding: '2px 8px', borderRadius: 9999, fontSize: 11, fontWeight: 600,
                    }}>
                      {row.accountStatus}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <RankBadge rank={row.currentRank} />
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center', color: '#60a5fa', fontWeight: 600 }}>
                    {row.directQualifyingCount}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center', color: '#c084fc', fontWeight: 600 }}>
                    {row.totalTeamSize.toLocaleString()}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <button
                      onClick={() => openHistory(row)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, color: '#94a3b8', cursor: 'pointer', fontSize: 12 }}
                    >
                      <History size={12} /> History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* History Drawer */}
      {historyUserId && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', justifyContent: 'flex-end' }}
          onClick={e => { if (e.target === e.currentTarget) closeHistory(); }}
        >
          <div style={{ width: 420, background: '#0f172a', borderLeft: '1px solid rgba(255,255,255,0.1)', padding: 24, overflowY: 'auto', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', margin: 0 }}>Rank History</h2>
                <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>{historyUserName}</p>
              </div>
              <button onClick={closeHistory} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>✕</button>
            </div>
            {isHistoryLoading ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 8px', display: 'block' }} />
                Loading...
              </div>
            ) : historyEntries.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 14 }}>No rank changes recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {historyEntries.map(entry => {
                  const isUp = entry.changeReason === 'UPGRADE';
                  return (
                    <div key={entry.id} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{
                          fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 9999,
                          background: isUp ? 'rgba(34,197,94,0.15)' : entry.changeReason === 'DOWNGRADE' ? 'rgba(239,68,68,0.15)' : 'rgba(100,116,139,0.2)',
                          color: isUp ? '#4ade80' : entry.changeReason === 'DOWNGRADE' ? '#f87171' : '#94a3b8',
                          border: `1px solid ${isUp ? '#22c55e' : entry.changeReason === 'DOWNGRADE' ? '#ef4444' : '#475569'}`,
                        }}>
                          {isUp ? '↑ UPGRADE' : entry.changeReason === 'DOWNGRADE' ? '↓ DOWNGRADE' : 'INIT'}
                        </span>
                        <span style={{ fontSize: 11, color: '#475569' }}>{entry.triggeredBy}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <RankBadge rank={entry.previousRank} />
                        <span style={{ color: '#475569', fontSize: 14 }}>→</span>
                        <RankBadge rank={entry.newRank} />
                      </div>
                      <div style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>
                        {new Date(entry.createdAt).toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
