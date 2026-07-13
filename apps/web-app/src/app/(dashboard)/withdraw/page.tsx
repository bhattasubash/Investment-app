'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { SYSTEM_CONFIG } from '../../../config/system.config';
import styles from './WithdrawPage.module.css';

export default function WithdrawPage() {
  const [amount, setAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [confirmAddress, setConfirmAddress] = useState('');
  const [showModal, setShowModal] = useState(true);
  const [modalAccepted, setModalAccepted] = useState(false);

  const addressesMatch = walletAddress !== '' && confirmAddress !== '' && walletAddress === confirmAddress;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressesMatch) {
      alert('Wallet addresses do not match.');
      return;
    }
    alert(`Withdrawal request of ${amount} USDT submitted successfully.`);
  };

  const handleModalContinue = () => {
    if (!modalAccepted) {
      alert('Please check the box to confirm you understand the process.');
      return;
    }
    setShowModal(false);
  };

  return (
    <DashboardLayout title="Withdrawal">
      <div className={styles.container}>
        <div className={styles.headerRow}>
          <h2 className={styles.title}>Asset Withdrawal</h2>
          <p className={styles.subtitle}>
            Add or update your destination wallet. All future withdrawals will be processed to this address.
          </p>
        </div>

        <div className={styles.grid}>
          {/* Withdrawal Form */}
          <div className={styles.leftCol}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.iconWrapper}>
                  <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
                </div>
                <div>
                  <h3 className={styles.cardTitle}>Withdrawal Wallet</h3>
                  <p className={styles.cardDesc}>
                    Configure your Trust Wallet address for USDT (TRC20) settlements.
                  </p>
                </div>
              </div>

              <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Withdrawal Amount</label>
                  <div className={styles.inputContainer}>
                    <span className={`material-symbols-outlined ${styles.fieldIcon}`}>payments</span>
                    <input
                      className={styles.inputAmount}
                      placeholder="0.00"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                    />
                    <span className={styles.currencyTag}>USDT</span>
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Wallet Address</label>
                  <div className={styles.inputContainer}>
                    <span className={`material-symbols-outlined ${styles.fieldIcon}`}>link</span>
                    <input
                      className={styles.inputText}
                      placeholder="Enter USDT (TRC20) address"
                      type="text"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Confirm Wallet Address</label>
                  <div className={styles.inputContainer}>
                    <span className={`material-symbols-outlined ${styles.fieldIcon}`}>verified</span>
                    <input
                      className={styles.inputText}
                      placeholder="Re-enter address to confirm"
                      type="text"
                      value={confirmAddress}
                      onChange={(e) => setConfirmAddress(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Match Feedback */}
                <div
                  className={`${styles.feedbackRow} ${
                    addressesMatch ? styles.feedbackVisible : ''
                  }`}
                >
                  <span className={`material-symbols-outlined ${styles.smallIcon}`}>check_circle</span>
                  <span>Wallet addresses match</span>
                </div>

                <div className={styles.submitContainer}>
                  <button type="submit" className={styles.submitBtn}>
                    <span>Save Withdrawal Wallet</span>
                    <span className={`material-symbols-outlined ${styles.mediumIcon}`}>arrow_forward</span>
                  </button>
                  <p className={styles.disclaimerText}>
                    For security, withdrawals are restricted to this verified address only.
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Security Column */}
          <div className={styles.rightCol}>
            <div className={styles.securityCard}>
              <div className={styles.securityHeader}>
                <span className={`material-symbols-outlined ${styles.mediumIcon}`}>warning</span>
                <h4 className={styles.securityTitle}>Security Protocols</h4>
              </div>
              <ul className={styles.protocolList}>
                <li className={styles.protocolItem}>
                  <div className={styles.bullet}></div>
                  <p className={styles.protocolText}>
                    Ensure the wallet address is correct. Assets sent to an incorrect address cannot
                    be recovered.
                  </p>
                </li>
                <li className={styles.protocolItem}>
                  <div className={styles.bullet}></div>
                  <p className={styles.protocolText}>
                    FUNDNEST strictly utilizes the <strong>TRC20 (Tron)</strong> network for all
                    USDT withdrawals.
                  </p>
                </li>
                <li className={styles.protocolItem}>
                  <div className={styles.bullet}></div>
                  <p className={styles.protocolText}>
                    Withdrawal requests undergo an institutional security review which may take up to{' '}
                    {SYSTEM_CONFIG.withdrawalProcessingHours} hours.
                  </p>
                </li>
                <li className={styles.protocolItem}>
                  <div className={styles.bullet}></div>
                  <p className={styles.protocolText}>
                    Staff will never ask for your seed phrase or login credentials. Protect your
                    account security.
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal Overlay */}
      {showModal && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Withdrawal Information</h2>
              <p className={styles.modalSubtitle}>
                Before requesting a withdrawal, please review the following information.
              </p>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.infoSection}>
                <h4 className={styles.infoTitle}>Processing Time</h4>
                <p className={styles.infoText}>
                  Withdrawals are reviewed by our operations team and are typically processed within{' '}
                  {SYSTEM_CONFIG.withdrawalProcessingHours} hours.
                </p>
              </div>

              <div className={styles.infoSection}>
                <h4 className={styles.infoTitle}>Supported Network</h4>
                <p className={styles.infoText}>
                  At this time, FUNDNEST supports withdrawals only in USDT (TRC20) to your verified
                  Trust Wallet address.
                </p>
              </div>

              <div className={styles.infoSection}>
                <h4 className={styles.infoTitle}>Withdrawal Review</h4>
                <ul className={styles.infoList}>
                  <li className={styles.infoListItem}>
                    <span className={`material-symbols-outlined ${styles.listIcon}`}>info</span>
                    <p className={styles.infoListText}>
                      Your withdrawal request enters our verification queue.
                    </p>
                  </li>
                  <li className={styles.infoListItem}>
                    <span className={`material-symbols-outlined ${styles.listIcon}`}>lock</span>
                    <p className={styles.infoListText}>
                      The requested amount is temporarily reserved and cannot be invested or withdrawn
                      again.
                    </p>
                  </li>
                  <li className={styles.infoListItem}>
                    <span className={`material-symbols-outlined ${styles.listIcon}`}>
                      verified_user
                    </span>
                    <p className={styles.infoListText}>
                      This is a normal security procedure and does not mean your funds are lost.
                    </p>
                  </li>
                </ul>
              </div>

              <div className={styles.infoSection}>
                <h4 className={styles.infoTitle}>Receiving Your Funds</h4>
                <p className={styles.infoText}>
                  After approval, your USDT will be transferred to your verified wallet. Most
                  withdrawals arrive within 2–{SYSTEM_CONFIG.withdrawalProcessingHours} hours, depending on blockchain network conditions.
                </p>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <label className={styles.checkboxLabel}>
                <input
                  className={styles.checkbox}
                  type="checkbox"
                  checked={modalAccepted}
                  onChange={(e) => setModalAccepted(e.target.checked)}
                />
                <span className={styles.checkboxText}>
                  I have read and understand the withdrawal process.
                </span>
              </label>

              <div className={styles.modalBtns}>
                <button className={styles.modalCancelBtn} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button className={styles.modalContinueBtn} onClick={handleModalContinue}>
                  Continue Withdrawal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
