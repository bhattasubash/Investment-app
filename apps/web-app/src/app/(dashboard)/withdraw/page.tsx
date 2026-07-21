'use client';

import React, { useState, useEffect } from 'react';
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
  ShieldCheck,
  FileText
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../lib/api';
import { createWithdrawalSchema } from '@investment-platform/shared-validators';
import { formatUSDT } from '@investment-platform/shared-utils';

interface WithdrawalRecord {
  id: string;
  requestedAmount: string;
  processingFee: string;
  netAmount: string;
  walletAddress: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

interface EligibilityData {
  eligible: boolean;
  reason: string | null;
  lockExpiresAt: string | null;
  availableBalance: string;
  dailyLimitRemaining: string;
}

export default function WithdrawPage() {
  const { user } = useAuth();
  
  const [amount, setAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [confirmAddress, setConfirmAddress] = useState('');
  
  // Modals & Flows
  const [showInfoModal, setShowInfoModal] = useState(true);
  const [modalAccepted, setModalAccepted] = useState(false);
  const [show2FaModal, setShow2FaModal] = useState(false);
  const [showFeeConfirmModal, setShowFeeConfirmModal] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  
  // Loading & Feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [twoFaError, setTwoFaError] = useState('');

  // Live Eligibility & History States
  const [eligibility, setEligibility] = useState<EligibilityData | null>(null);
  const [isLoadingElig, setIsLoadingElig] = useState(true);
  const [historyList, setHistoryList] = useState<WithdrawalRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  const fetchEligibilityAndHistory = async () => {
    try {
      const eligRes = await api.get<EligibilityData>('/withdraw/eligibility');
      setEligibility(eligRes);

      const histRes = await api.get<{ withdrawals: WithdrawalRecord[] }>('/withdraw/history');
      setHistoryList(histRes.withdrawals || []);
    } catch (err: any) {
      console.error('Failed to load withdrawal details', err);
      setValidationError('Failed to load withdrawal limits or history. Please reload the page.');
      setHistoryList([]); // Ensure historyList is always an array
    } finally {
      setIsLoadingElig(false);
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchEligibilityAndHistory();
  }, []);

  const addressesMatch = walletAddress !== '' && confirmAddress !== '' && walletAddress === confirmAddress;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');
    setSuccessMessage('');

    if (!eligibility || !eligibility.eligible) {
      setValidationError(eligibility?.reason || 'Withdrawals are currently locked for your account.');
      return;
    }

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
      const errorMsg = validation.error.errors[0]?.message || 'Invalid withdrawal input.';
      setValidationError(errorMsg);
      return;
    }

    // Show Fee Confirmation Modal first
    setShowFeeConfirmModal(true);
  };

  const handleConfirmFee = () => {
    setShowFeeConfirmModal(false);
    if (user?.totpEnabled) {
      setShow2FaModal(true);
    } else {
      executeWithdrawalSubmit(undefined);
    }
  };

  const handleVerify2Fa = (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaError('');
    setIsSubmitting(true);

    if (!/^\d{6}$/.test(totpCode)) {
      setTwoFaError('Verification code must be exactly 6 numeric digits.');
      setIsSubmitting(false);
      return;
    }

    executeWithdrawalSubmit(totpCode);
  };

  const executeWithdrawalSubmit = async (otp?: string) => {
    setIsSubmitting(true);
    try {
      const res = await api.post<WithdrawalRecord>('/withdraw/request', {
        amount,
        walletAddress,
        totpCode: otp,
      });

      setSuccessMessage(`Withdrawal request submitted successfully! Reference: TX-${res.id.slice(0, 8).toUpperCase()}`);
      setAmount('');
      setWalletAddress('');
      setConfirmAddress('');
      setTotpCode('');
      setShow2FaModal(false);

      // Refresh eligibility metrics and log entries
      await fetchEligibilityAndHistory();
    } catch (err: any) {
      if (otp) {
        setTwoFaError(err.message || 'Verification failed. Incorrect code.');
      } else {
        setValidationError(err.message || 'Withdrawal submission failed.');
      }
    } finally {
      setIsSubmitting(false);
    }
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
            Request USDT (TRC20) withdrawals to your verified external wallet.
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
                  <h3 className={styles.cardTitle}>Withdrawal Request</h3>
                  <p className={styles.cardDesc}>
                    Configure your Trust Wallet address for USDT (TRC20) settlements.
                  </p>
                </div>
              </div>

              {isLoadingElig ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '24px' }}>
                  <Loader2 size={24} className="animate-spin text-primary" />
                </div>
              ) : (
                <form className={styles.form} onSubmit={handleSubmit}>
                  <div className={styles.fieldGroup}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <label className={styles.label}>Withdrawal Amount</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                        Available: {formatUSDT(eligibility?.availableBalance || '0.00')}
                      </span>
                    </div>
                    <div className={styles.inputContainer}>
                      <span className={styles.fieldIcon} style={{ display: 'flex', alignItems: 'center' }}>USDT</span>
                      <input
                        className={styles.inputAmount}
                        placeholder="0.00"
                        type="text"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
                        disabled={isSubmitting || !eligibility?.eligible}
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
                        onChange={(e) => setWalletAddress(e.target.value.trim())}
                        disabled={isSubmitting || !eligibility?.eligible}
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
                        onChange={(e) => setConfirmAddress(e.target.value.trim())}
                        disabled={isSubmitting || !eligibility?.eligible}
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
                    <button type="submit" className={styles.submitBtn} disabled={isSubmitting || !eligibility?.eligible}>
                      <span>Request Withdrawal Release</span>
                      <ArrowRight size={18} />
                    </button>
                    <p className={styles.disclaimerText}>
                      For security, withdrawals are restricted to this verified address only.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Security Column */}
          <div className={styles.rightCol}>
            <div className={styles.securityCard}>
              <div className={styles.securityHeader}>
                <AlertTriangle size={20} style={{ color: '#d97706', marginRight: '8px' }} />
                <h4 className={styles.securityTitle}>Account Eligibility Limits</h4>
              </div>
              <ul className={styles.protocolList}>
                <li className={styles.protocolItem}>
                  <div className={styles.bullet} style={{ backgroundColor: eligibility?.eligible ? '#059669' : '#dc2626' }}></div>
                  <p className={styles.protocolText}>
                    Status: <strong style={{ color: eligibility?.eligible ? '#059669' : '#dc2626' }}>{eligibility?.eligible ? 'Active Release' : 'Locked'}</strong>
                  </p>
                </li>
                {eligibility?.lockExpiresAt && (
                  <li className={styles.protocolItem}>
                    <div className={styles.bullet}></div>
                    <p className={styles.protocolText}>
                      Lock Expiry: <strong>{new Date(eligibility.lockExpiresAt).toLocaleDateString()}</strong>
                    </p>
                  </li>
                )}
                <li className={styles.protocolItem}>
                  <div className={styles.bullet}></div>
                  <p className={styles.protocolText}>
                    Daily limit remaining: <strong>{formatUSDT(eligibility?.dailyLimitRemaining || '0.00')}</strong>
                  </p>
                </li>
                <li className={styles.protocolItem}>
                  <div className={styles.bullet}></div>
                  <p className={styles.protocolText}>
                    Standard transaction fee: <strong>12.0%</strong>
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History Section */}
      <section className={styles.card} style={{ marginTop: '32px', padding: '24px 32px', border: '1px solid var(--color-divider)', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>Withdrawal Log History</h3>
          <button style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--color-divider)', background: 'transparent', cursor: 'pointer', fontSize: '0.85rem' }}>Export CSV</button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          {isLoadingHistory ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '24px' }}>
              <Loader2 size={24} className="animate-spin text-primary" />
            </div>
          ) : !historyList || historyList.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '24px 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              No withdrawal records found.
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-divider)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                  <th style={{ padding: '12px 16px' }}>Date</th>
                  <th style={{ padding: '12px 16px' }}>Requested Amount</th>
                  <th style={{ padding: '12px 16px' }}>Processing Fee</th>
                  <th style={{ padding: '12px 16px' }}>Net Payout</th>
                  <th style={{ padding: '12px 16px' }}>Destination Wallet</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {historyList.map((tx) => (
                  <tr key={tx.id} style={{ borderBottom: '1px solid var(--color-divider)' }}>
                    <td style={{ padding: '16px' }}>
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '16px', fontWeight: 700 }}>
                      {formatUSDT(tx.requestedAmount)}
                    </td>
                    <td style={{ padding: '16px', color: 'var(--color-text-muted)' }}>
                      {formatUSDT(tx.processingFee)} (12%)
                    </td>
                    <td style={{ padding: '16px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {formatUSDT(tx.netAmount)}
                    </td>
                    <td style={{ padding: '16px', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                      {tx.walletAddress}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          backgroundColor: tx.status === 'APPROVED' ? 'rgba(5, 150, 105, 0.1)' : tx.status === 'PENDING' ? 'rgba(217, 119, 6, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: tx.status === 'APPROVED' ? '#059669' : tx.status === 'PENDING' ? '#d97706' : '#dc2626',
                        }}
                      >
                        <span style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: tx.status === 'APPROVED' ? '#059669' : tx.status === 'PENDING' ? '#d97706' : '#dc2626',
                        }}></span>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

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
                      The requested amount is temporarily reserved and deducted from your available balance.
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

      {/* Fee Confirmation Modal Overlay */}
      {showFeeConfirmModal && (
        <div className={styles.overlay}>
          <div className={styles.modal} style={{ maxWidth: '480px' }}>
            <div className={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Info size={20} style={{ color: 'var(--color-primary)' }} />
                <h2 className={styles.modalTitle} style={{ margin: 0 }}>Confirm Withdrawal Fees</h2>
              </div>
              <p className={styles.modalSubtitle} style={{ marginTop: '6px' }}>
                Please review the breakdown of charges before executing this transaction.
              </p>
            </div>

            <div className={styles.modalBody} style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--color-divider)' }}>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Withdrawal Amount:</span>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{formatUSDT(amount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--color-divider)' }}>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Processing Fee ({SYSTEM_CONFIG.withdrawalFeePercent}%):</span>
                <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '0.9rem' }}>
                  -{formatUSDT((parseFloat(amount) * (parseFloat(SYSTEM_CONFIG.withdrawalFeePercent) / 100)).toFixed(2))}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1.5px solid var(--color-divider)' }}>
                <span style={{ color: 'var(--color-on-surface)', fontWeight: 700, fontSize: '1rem' }}>Net Payout Amount:</span>
                <span style={{ color: '#059669', fontWeight: 700, fontSize: '1rem' }}>
                  {formatUSDT((parseFloat(amount) * (1 - parseFloat(SYSTEM_CONFIG.withdrawalFeePercent) / 100)).toFixed(2))}
                </span>
              </div>
              <div style={{ padding: '12px', backgroundColor: 'var(--color-surface-container-low)', borderRadius: '8px', fontSize: '0.8rem', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                <strong>Destination Payout Address:</strong>
                <code style={{ display: 'block', marginTop: '4px', wordBreak: 'break-all', fontSize: '0.75rem', color: 'var(--color-on-surface)' }}>
                  {walletAddress}
                </code>
              </div>
            </div>

            <div className={styles.modalFooter} style={{ padding: '20px 32px' }}>
              <div className={styles.modalBtns}>
                <button
                  type="button"
                  className={styles.modalCancelBtn}
                  onClick={() => setShowFeeConfirmModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={styles.modalContinueBtn}
                  onClick={handleConfirmFee}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <span>Confirm & Proceed</span>
                  <ArrowRight size={16} />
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
                    style={{ textAlign: 'center', fontSize: '1.4rem', letterSpacing: '0.4em', height: '56px', outline: 'none' }}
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
