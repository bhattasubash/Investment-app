'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { SYSTEM_CONFIG } from '../../../config/system.config';
import styles from './ReferralPage.module.css';
import { 
  Copy, 
  Check, 
  Download, 
  Landmark,
  Loader2,
  UserCheck
} from 'lucide-react';
import { formatUSDT } from '@investment-platform/shared-utils';
import { api } from '../../../lib/api';

interface ReferralSummary {
  referralCode: string;
  referralLink: string;
  totalInvited: number;
  verifiedUsers: number;
  activeInvestors: number;
  pendingEarnings: string;
  totalCreditedEarnings: string;
  nextSettlementDate: string;
}

interface ReferralRecord {
  id: string;
  referredUserName: string;
  referredUserEmail: string;
  investmentAmount: string;
  commissionAmount: string;
  status: 'PENDING' | 'SETTLED';
  settlementDate: string | null;
  createdAt: string;
}

export default function ReferralPage() {
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  
  // Data loading states
  const [summary, setSummary] = useState<ReferralSummary | null>(null);
  const [history, setHistory] = useState<ReferralRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReferralData = async () => {
      try {
        const sumData = await api.get<ReferralSummary>('/referral');
        setSummary(sumData);

        const histData = await api.get<ReferralRecord[]>('/referral/history');
        setHistory(histData);
      } catch (err) {
        console.error('Failed to load referral details', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReferralData();
  }, []);

  const handleCopyCode = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary.referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleWithdrawEarnings = () => {
    window.location.href = '/withdraw';
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Referrals">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <Loader2 size={36} className="animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Referrals">
      <div className={styles.container}>
        {/* Hero Card Banner */}
        <section className={styles.heroCard}>
          <div className={styles.textureOverlay}></div>
          <div className={styles.heroContent}>
            <div className={styles.heroTextCol}>
              <h2 className={styles.heroTitle}>Invite your friends and earn rewards</h2>
              <p className={styles.heroDesc}>
                Share the exclusivity of FUNDNEST with your network. Earn a {SYSTEM_CONFIG.referralCommissionPercent}% referral commission on your friend&apos;s deposited amount through your referral code.
              </p>
            </div>
            <div className={styles.codeContainerCol} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className={styles.codeCard}>
                <div className={styles.codeRow}>
                  <div>
                    <span className={styles.codeLabel}>Your Unique Code</span>
                    <span className={styles.codeText}>{summary?.referralCode || '...'}</span>
                  </div>
                  <button className={styles.btnCopy} onClick={handleCopyCode} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>
              
              <div className={styles.codeCard} style={{ marginTop: 0 }}>
                <div className={styles.codeRow}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>
                    <span className={styles.codeLabel}>Your Referral Link</span>
                    <span className={styles.codeText} style={{ fontSize: '0.8rem', opacity: 0.8 }}>{summary?.referralLink || '...'}</span>
                  </div>
                  <button className={styles.btnCopy} onClick={handleCopyLink} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {copiedLink ? <Check size={16} /> : <Copy size={16} />}
                    <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Grid */}
        <div className={styles.grid}>
          {/* Left Column: Your Referrals List */}
          <div className={styles.leftCol}>
            <div className={styles.referralsCard}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>Your Referrals</h3>
                <button className={styles.exportBtn} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className={styles.exportText}>Export Data</span>
                  <Download size={16} />
                </button>
              </div>

              <div className={styles.tableWrapper}>
                {history.length === 0 ? (
                  <p style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                    You have not referred any users yet.
                  </p>
                ) : (
                  <table className={styles.table}>
                    <thead>
                      <tr className={styles.tableHeaderRow}>
                        <th className={styles.th}>Client Name</th>
                        <th className={styles.th}>Date Referred</th>
                        <th className={styles.th}>Calculated Reward</th>
                        <th className={styles.th}>Settle Status</th>
                      </tr>
                    </thead>
                    <tbody className={styles.tableBody}>
                      {history.map((ref) => (
                        <tr key={ref.id} className={styles.tr}>
                          <td className={styles.tdClient}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--color-background-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <UserCheck size={16} style={{ color: 'var(--color-primary)' }} />
                              </div>
                              <div>
                                <div className={styles.clientName}>{ref.referredUserName}</div>
                                <div className={styles.clientEmail} style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{ref.referredUserEmail}</div>
                              </div>
                            </div>
                          </td>
                          <td className={styles.tdJoined}>
                            {new Date(ref.createdAt).toLocaleDateString()}
                          </td>
                          <td className={styles.tdReward}>
                            {formatUSDT(ref.commissionAmount)}
                          </td>
                          <td className={styles.td}>
                            <span
                              className={
                                ref.status === 'SETTLED'
                                  ? styles.badgeActive
                                  : styles.badgePending
                              }
                            >
                              {ref.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Earnings Summary */}
          <div className={styles.rightCol}>
            <div className={styles.earningsCard}>
              <div className={styles.earningsHeader}>
                <div className={styles.earningsIconBox}>
                  <Landmark size={20} />
                </div>
                <h3 className={styles.cardTitle}>Referral Earnings</h3>
              </div>

              <div className={styles.earningsStack}>
                <div className={styles.earningBox}>
                  <span className={styles.earningLabel}>Total Settled Commission</span>
                  <span className={styles.earningValue}>{formatUSDT(summary?.totalCreditedEarnings || '0.00')}</span>
                </div>
                <div className={styles.earningBox}>
                  <span className={styles.earningLabel}>Pending Next Cycle</span>
                  <span className={styles.earningValue}>{formatUSDT(summary?.pendingEarnings || '0.00')}</span>
                </div>
                {summary && summary.pendingEarnings !== '0' && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'block', marginTop: '8px' }}>
                    Next settlement release: <strong>{new Date(summary.nextSettlementDate).toLocaleDateString()}</strong>
                  </div>
                )}
              </div>

              <button className={styles.btnWithdraw} onClick={handleWithdrawEarnings}>
                Withdraw Earnings
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
