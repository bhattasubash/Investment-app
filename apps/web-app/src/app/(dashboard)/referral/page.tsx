'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { SYSTEM_CONFIG } from '../../../config/system.config';
import styles from './ReferralPage.module.css';
import { 
  Copy, 
  Check, 
  Download, 
  Landmark 
} from 'lucide-react';
import { formatUSDT } from '@investment-platform/shared-utils';

export default function ReferralPage() {
  const [copied, setCopied] = useState(false);
  const referralCode = 'FUNDNEST-VIP-2026';

  const handleCopy = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleWithdrawEarnings = () => {
    window.location.href = '/withdraw';
  };

  const referrals = [
    {
      name: 'Marcus Sterling',
      email: 'm.sterling@example.com',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDgy8c21TMhTpZH7GvX-TXf3oyXFKvHcRRSRiX4BF0pHTsGpX_CMJNrbAFKT7rP_aQeGxt-aObRTSsU8Z8odiXe9PByrzezQf4mQX2Y4-AVJONEJsjMrBAyxn1kWwJtwwszyvyJxRtbs3bCcMBIHuZNr8vwIDBTrDL6_GmZlpG1MDjMRKahvgoWHDrrazQHbQ01Q2A-ykuNF0Ygl5HHKAfYe5JwzYqhVMnQJCKLtZHay--pwOAdb-Iw',
      dateJoined: 'Oct 12, 2023',
      status: 'Active',
      reward: '250.00',
    },
    {
      name: 'Elena Rodriguez',
      email: 'elena.rod@finanz.io',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA7Np6y_HXFVlAOzCK1E3o2wVcEL93KVxcbm-jh5nkCJOP3lrXZsv63Ew57PpTOIKZkXt8WFrq6uN-jQl6oj7srM4c3fZrYf8zcS6CiagQzbDcDlvOejjVhgNvpSElE0wq5hiLTp9mRE5oN3iS6AqlnYEpg3cNa_2IPZiPnX0fEIn0Z55chXKmimP9jOgjLf_QvidCsoxm9kZSgN0UbGZKwcqFdapuRsvIURrQGf_iBiU6NIOgrXpnP',
      dateJoined: 'Nov 05, 2023',
      status: 'Pending',
      reward: '0.00',
    },
    {
      name: 'Arthur Chen',
      email: 'arthur.chen@global.com',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCi4hmRxoD3CymSjqVqprh0oFEy9rOv35t_4YEJIDnD_g-qSdNmbYTqVqmHMFGP-xJveNfo9Ofpa3329kIYq3_uGBHOTlK4zRHlKdWxv83quGRZhtft4WJq0SavzjZvLtFQxbrqwMBtnqnFE3mGEhU-OxnPtDSE-OxpNhxjKNvWOxDgrSAhz_Qu3vKHlcBWYR9TJ1shc3eEYwYMGTAWEy-7znws1TrOQb12pQCGJ5M2FQAsHcbaMla7',
      dateJoined: 'Dec 20, 2023',
      status: 'Active',
      reward: '250.00',
    },
  ];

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
            <div className={styles.codeContainerCol}>
              <div className={styles.codeCard}>
                <div className={styles.codeRow}>
                  <div>
                    <span className={styles.codeLabel}>Your Unique Code</span>
                    <span className={styles.codeText}>{referralCode}</span>
                  </div>
                  <button className={styles.btnCopy} onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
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
                <table className={styles.table}>
                  <thead>
                    <tr className={styles.tableHeaderRow}>
                      <th className={styles.th}>Client</th>
                      <th className={styles.th}>Date Joined</th>
                      <th className={styles.th}>Status</th>
                      <th className={`${styles.th} ${styles.thRight}`}>Reward</th>
                    </tr>
                  </thead>
                  <tbody className={styles.tableBody}>
                    {referrals.map((ref, idx) => (
                      <tr key={idx} className={styles.tr}>
                        <td className={styles.tdClient}>
                          <div className={styles.avatar}>
                            <Image
                              src={ref.avatar}
                              alt={ref.name}
                              width={40}
                              height={40}
                              className={styles.avatarImg}
                            />
                          </div>
                          <div>
                            <div className={styles.clientName}>{ref.name}</div>
                            <div className={styles.clientEmail}>{ref.email}</div>
                          </div>
                        </td>
                        <td className={styles.tdJoined}>{ref.dateJoined}</td>
                        <td className={styles.td}>
                          <span
                            className={
                              ref.status === 'Active'
                                ? styles.badgeActive
                                : styles.badgePending
                            }
                          >
                            {ref.status}
                          </span>
                        </td>
                        <td className={styles.tdReward}>{formatUSDT(ref.reward)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                  <span className={styles.earningLabel}>Total Referral Money</span>
                  <span className={styles.earningValue}>{formatUSDT('1500.00')}</span>
                </div>
                <div className={styles.earningBox}>
                  <span className={styles.earningLabel}>Pending Referral Money</span>
                  <span className={styles.earningValue}>{formatUSDT('250.00')}</span>
                </div>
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
