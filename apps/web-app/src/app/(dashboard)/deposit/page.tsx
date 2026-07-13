'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { SYSTEM_CONFIG } from '../../../config/system.config';
import styles from './DepositPage.module.css';

export default function DepositPage() {
  const [copied, setCopied] = useState(false);
  const walletAddress = 'TXmY7kQj6vB8xK4Y8HdFjZ9w3uJ7d6h1Sg';

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleOpenWallet = () => {
    // Attempt deep linking or open trustwallet website
    window.open('https://trustwallet.com/', '_blank');
  };

  const transactions = [
    {
      date: 'May 29, 2026',
      time: '14:14',
      amount: '150.00',
      txId: 'a1b2c3...6g7h8',
      status: 'Completed',
    },
    {
      date: 'May 29, 2026',
      time: '11:08',
      amount: '300.00',
      txId: 'b2c3d4...g7h8i',
      status: 'Processing',
    },
    {
      date: 'May 28, 2026',
      time: '21:32',
      amount: '250.00',
      txId: 'c3d4e5...8i9j0',
      status: 'Completed',
    },
  ];

  return (
    <DashboardLayout title="Deposit Funds">
      <div className={styles.container}>
        <p className={styles.introText}>
          Deposit USDT (TRC20) safely into your institutional account.
        </p>

        <div className={styles.grid}>
          {/* Left Column: Form */}
          <div className={styles.leftCol}>
            {/* Deposit Card */}
            <section className={styles.depositCard}>
              <div className={styles.cardHeaderRow}>
                <Image
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQztny19WUiFbWtUiAN8HlQ1O0wekRIn9J_DB7Efge_ZAerxLcTtt716cVkTDhLoHsXOiHRFfOUHAWb30H328Mjel2WwxE5odzVYwVJ7jBWBVkrYwgDdByIi9M1qBlLArrZLWTbjQlNsc1ARhQDvL1Ae9iG2EdeKKsbGpEiLsYsbiFnbGEnHbs_C9PXAXIA_mSCUcMDAY453QnDYgfMw3PyOC0WiEVoK3KbKxq_gMW_LnLV5abAnVH8BRleQjIQ7Q-Kw"
                  alt="Trust Wallet Icon"
                  width={24}
                  height={24}
                  className={styles.walletIcon}
                />
                <h2 className={styles.cardTitle}>Deposit via Trust Wallet</h2>
              </div>

              {/* QR Code */}
              <div className={styles.qrContainer}>
                <div className={styles.qrBorder}>
                  {/* Standard QR Code mockup */}
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQztny19WUiFbWtUiAN8HlQ1O0wekRIn9J_DB7Efge_ZAerxLcTtt716cVkTDhLoHsXOiHRFfOUHAWb30H328Mjel2WwxE5odzVYwVJ7jBWBVkrYwgDdByIi9M1qBlLArrZLWTbjQlNsc1ARhQDvL1Ae9iG2EdeKKsbGpEiLsYsbiFnbGEnHbs_C9PXAXIA_mSCUcMDAY453QnDYgfMw3PyOC0WiEVoK3KbKxq_gMW_LnLV5abAnVH8BRleQjIQ7Q-Kw"
                    alt="Deposit QR Code"
                    width={180}
                    height={180}
                    className={styles.qrImg}
                  />
                </div>
              </div>

              <div className={styles.networkBadge}>USDT • TRC20</div>

              {/* Unique Address Box */}
              <div className={styles.addressBox}>
                <label className={styles.addressLabel}>Your Unique Wallet Address</label>
                <div className={styles.addressField}>
                  <code className={styles.addressText}>{walletAddress}</code>
                  <button className={styles.copyIconBtn} onClick={handleCopy} title="Copy Address">
                    <span className="material-symbols-outlined text-[20px]">
                      {copied ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className={styles.actionBtns}>
                <button
                  className={`${styles.btnCopyAddress} ${copied ? styles.btnCopySuccess : ''}`}
                  onClick={handleCopy}
                >
                  <span className={`material-symbols-outlined ${styles.mediumIcon}`}>
                    {copied ? 'check' : 'content_copy'}
                  </span>
                  <span>{copied ? 'Address Copied' : 'Copy Deposit Address'}</span>
                </button>
                <button className={styles.btnOpenWallet} onClick={handleOpenWallet}>
                  <span className={`material-symbols-outlined ${styles.mediumIcon}`}>launch</span>
                  Open Trust Wallet
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Instructions & Disclaimers */}
          <div className={styles.rightCol}>
            {/* Onboarding Steps */}
            <section className={styles.instructionsCard}>
              <h3 className={styles.cardTitleInstructions}>Onboarding Process</h3>
              <div className={styles.stepsTimeline}>
                <div className={styles.timelineBar}></div>

                <div className={styles.stepItem}>
                  <div className={styles.stepIcon}>
                    <span className={`material-symbols-outlined ${styles.mediumIcon}`}>smartphone</span>
                  </div>
                  <div>
                    <p className={styles.stepTitle}>1. Launch Application</p>
                    <p className={styles.stepDesc}>
                      Open your Trust Wallet or preferred exchange app.
                    </p>
                  </div>
                </div>

                <div className={styles.stepItem}>
                  <div className={styles.stepIcon}>
                    <span className={`material-symbols-outlined ${styles.mediumIcon}`}>token</span>
                  </div>
                  <div>
                    <p className={styles.stepTitle}>2. Select Asset</p>
                    <p className={styles.stepDesc}>
                      Navigate to USDT and ensure the TRC20 network is active.
                    </p>
                  </div>
                </div>

                <div className={styles.stepItem}>
                  <div className={styles.stepIcon}>
                    <span className={`material-symbols-outlined ${styles.mediumIcon}`}>qr_code_scanner</span>
                  </div>
                  <div>
                    <p className={styles.stepTitle}>3. Scan &amp; Verify</p>
                    <p className={styles.stepDesc}>
                      Scan the institutional QR code to auto-fill the address.
                    </p>
                  </div>
                </div>

                <div className={styles.stepItem}>
                  <div className={styles.stepIcon}>
                    <span className={`material-symbols-outlined ${styles.mediumIcon}`}>verified</span>
                  </div>
                  <div>
                    <p className={styles.stepTitle}>4. Finalize</p>
                    <p className={styles.stepDesc}>
                      Confirm the transaction and await block confirmation.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Security Notice Card */}
            <section className={styles.noticeCard}>
              <div className={styles.noticeHeader}>
                <span className={`material-symbols-outlined ${styles.shieldIcon}`}>shield</span>
                <h4 className={styles.noticeTitle}>Security &amp; Network</h4>
              </div>
              <ul className={styles.noticeList}>
                <li className={styles.noticeItem}>
                  <span className={styles.noticeBullet}>•</span>
                  <span>
                    Assets must be sent via <span className={styles.noticeBold}>TRC20 network</span> exclusively.
                  </span>
                </li>
                <li className={styles.noticeItem}>
                  <span className={styles.noticeBullet}>•</span>
                  <span>
                    Minimum deposit requirement:{' '}
                    <span className={styles.noticeBold}>{SYSTEM_CONFIG.minInvestment}.00 USDT</span>.
                  </span>
                </li>
                <li className={styles.noticeItem}>
                  <span className={styles.noticeBullet}>•</span>
                  <span>
                    SLA for credit:{' '}
                    <span className={styles.noticeBold}>2-15 minutes</span> post-blockchain
                    confirmation.
                  </span>
                </li>
              </ul>
            </section>
          </div>
        </div>

        {/* Transaction History Section (Full Width Below Grid) */}
        <section className={styles.historyCard}>
          <div className={styles.historyHeader}>
            <h2 className={styles.cardTitle}>Transaction History</h2>
            <button className={styles.exportBtn}>Export CSV</button>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr className={styles.tableHeaderRow}>
                  <th className={styles.th}>Date &amp; Time</th>
                  <th className={styles.th}>Amount</th>
                  <th className={styles.th}>TxID</th>
                  <th className={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody className={styles.tableBody}>
                {transactions.map((tx, idx) => (
                  <tr key={idx} className={styles.tr}>
                    <td className={styles.td}>
                      {tx.date} • {tx.time}
                    </td>
                    <td className={styles.td}>
                      <span className={styles.amountBold}>{tx.amount}</span>{' '}
                      <span className={styles.amountUnit}>USDT</span>
                    </td>
                    <td className={styles.tdMono}>{tx.txId}</td>
                    <td className={styles.td}>
                      <span
                        className={
                          tx.status === 'Completed'
                            ? styles.statusCompleted
                            : styles.statusProcessing
                        }
                      >
                        <span
                          className={
                            tx.status === 'Completed'
                              ? styles.dotSuccess
                              : styles.dotWarning
                          }
                        ></span>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
