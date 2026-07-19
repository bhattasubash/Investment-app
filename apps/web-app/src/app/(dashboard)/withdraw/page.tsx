'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { SYSTEM_CONFIG } from '../../../config/system.config';
import styles from './WithdrawPage.module.css';
import { 
  Wallet, 
  HelpCircle, 
  CheckCircle, 
  ArrowRight, 
  AlertTriangle,
  Info,
  Lock,
  ShieldAlert,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { createWithdrawalSchema } from '@investment-platform/shared-validators';

export default function WithdrawPage() {
  const [amount, setAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [confirmAddress, setConfirmAddress] = useState('');
  
  // Modals & Flows
  const [showInfoModal, setShowInfoModal] = useState(true);
  const [modalAccepted, setModalAccepted] = useState(false);
  const [show2FaModal, setShow2FaModal] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  
  // Loading & Feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [twoFaError, setTwoFaError] = useState('');

  const addressesMatch = walletAddress !== '' && confirmAddress !== '' && walletAddress === confirmAddress;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMessage('');

    if (!addressesMatch) {
      setValidationError('Wallet addresses do not match.');
      return;
    }

    // Run shared Zod validation
    const validation = createWithdrawalSchema.safeParse({
      amount,
      walletAddress
    });

    if (!validation.success) {
      // Extract first error message
      const errorMsg = validation.error.errors[0]?.message || 'Invalid withdrawal input.';
      setValidationError(errorMsg);
      return;
    }

    // If validation succeeds, trigger the 2FA verification step
    setShow2FaModal(true);
  };

  const handleVerify2Fa = (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaError('');
    setIsSubmitting(true);

    // Validate 6-digit code format
    if (!/^\d{6}$/.test(totpCode)) {
      setTwoFaError('Verification code must be exactly 6 numeric digits.');
      setIsSubmitting(false);
      return;
    }

    // Simulate cryptographic validation & database queue insertion (1.5s)
    setTimeout(() => {
      setIsSubmitting(false);
      setShow2FaModal(false);
      setSuccessMessage(`Withdrawal request of ${amount} USDT has been submitted for review. Transaction Reference: TX-${Math.floor(100000 + Math.random() * 900000)}.`);
      // Reset form fields
      setAmount('');
      setWalletAddress('');
      setConfirmAddress('');
      setTotpCode('');
    }, 1500);
  };

  const handleModalContinue = () => {
    if (!modalAccepted) {
      setValidationError('Please check the box to confirm you understand the process.');
      return;
    }
    setShowInfoModal(false);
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

        {/* Global Error Banner */}
        {validationError && (
          <div className={styles.errorAlert} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0 }} />
            <span>{validationError}</span>
          </div>
        )}

        {/* Global Success Banner */}
        {successMessage && (
          <div className={styles.successAlert} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            <span>{successMessage}</span>
          </div>
        )}

        <div className={styles.grid}>
          {/* Withdrawal Form */}
          <div className={styles.leftCol}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.iconWrapper}>
                  <Wallet size={24} />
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
                    <span className={styles.fieldIcon} style={{ display: 'flex', alignItems: 'center' }}>USDT</span>
                    <input
                      className={styles.inputAmount}
                      placeholder="0.00"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      disabled={isSubmitting}
                      required
                    />
                    <span className={styles.currencyTag}>USDT</span>
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Wallet Address</label>
                  <div className={styles.inputContainer}>
                    <Wallet size={16} className={styles.fieldIcon} style={{ color: 'var(--color-text-secondary)', marginRight: '12px' }} />
                    <input
                      className={styles.inputText}
                      placeholder="Enter USDT (TRC20) address (starts with T)"
                      type="text"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Confirm Wallet Address</label>
                  <div className={styles.inputContainer}>
                    <Wallet size={16} className={styles.fieldIcon} style={{ color: 'var(--color-text-secondary)', marginRight: '12px' }} />
                    <input
                      className={styles.inputText}
                      placeholder="Re-enter address to confirm"
                      type="text"
                      value={confirmAddress}
                      onChange={(e) => setConfirmAddress(e.target.value)}
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                </div>

                {/* Match Feedback */}
                {addressesMatch && (
                  <div className={`${styles.feedbackRow} ${styles.feedbackVisible}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#059669', fontSize: '0.85rem' }}>
                    <CheckCircle size={14} />
                    <span>Wallet addresses match</span>
                  </div>
                )}

                <div className={styles.submitContainer}>
                  <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                    <span>Request Withdrawal Wallet</span>
                    <ArrowRight size={18} />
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
                <AlertTriangle size={20} style={{ color: '#d97706', marginRight: '8px' }} />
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
      {showInfoModal && (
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
                    <Info size={16} className={styles.listIcon} style={{ color: 'var(--color-primary)' }} />
                    <p className={styles.infoListText}>
                      Your withdrawal request enters our verification queue.
                    </p>
                  </li>
                  <li className={styles.infoListItem}>
                    <Lock size={16} className={styles.listIcon} style={{ color: 'var(--color-primary)' }} />
                    <p className={styles.infoListText}>
                      The requested amount is temporarily reserved and cannot be invested or withdrawn
                      again.
                    </p>
                  </li>
                  <li className={styles.infoListItem}>
                    <CheckCircle size={16} className={styles.listIcon} style={{ color: 'var(--color-primary)' }} />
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
                <button className={styles.modalCancelBtn} onClick={() => setShowInfoModal(false)}>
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

      {/* 2FA Verification Modal Overlay */}
      {show2FaModal && (
        <div className={styles.overlay}>
          <div className={styles.modal} style={{ maxWidth: '400px' }}>
            <div className={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Lock size={20} style={{ color: 'var(--color-primary)' }} />
                <h2 className={styles.modalTitle} style={{ margin: 0 }}>Two-Factor Authentication</h2>
              </div>
              <p className={styles.modalSubtitle} style={{ marginTop: '6px' }}>
                Enter the 6-digit TOTP code from your Google Authenticator app to authorize this withdrawal.
              </p>
            </div>

            <form onSubmit={handleVerify2Fa}>
              <div className={styles.modalBody} style={{ padding: '20px 32px' }}>
                {twoFaError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '6px', fontSize: '0.8rem' }}>
                    <ShieldAlert size={14} style={{ flexShrink: 0 }} />
                    <span>{twoFaError}</span>
                  </div>
                )}
                
                <div className={styles.fieldGroup}>
                  <label className={styles.label} style={{ fontSize: '0.7rem' }}>AUTHENTICATOR CODE</label>
                  <input
                    className={styles.inputText}
                    placeholder="000000"
                    type="text"
                    pattern="\d*"
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    disabled={isSubmitting}
                    required
                    style={{ textAlign: 'center', fontSize: '1.4rem', letterSpacing: '0.4em', height: '56px' }}
                  />
                </div>
              </div>

              <div className={styles.modalFooter} style={{ padding: '20px 32px' }}>
                <div className={styles.modalBtns}>
                  <button 
                    type="button" 
                    className={styles.modalCancelBtn} 
                    onClick={() => { setShow2FaModal(false); setTotpCode(''); setTwoFaError(''); }}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className={styles.modalContinueBtn} 
                    disabled={isSubmitting}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={16} />
                        <span>Confirm Release</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
