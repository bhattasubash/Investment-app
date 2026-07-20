'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { SYSTEM_CONFIG } from '../../../config/system.config';
import styles from './DepositPage.module.css';
import { 
  Copy, 
  Check, 
  ExternalLink, 
  Smartphone, 
  Coins, 
  QrCode, 
  CheckCircle, 
  Shield, 
  Upload,
  AlertCircle,
  Loader2,
  FileText
} from 'lucide-react';
import { formatUSDT } from '@investment-platform/shared-utils';
import { api } from '../../../lib/api';
import { createDepositSchema } from '@investment-platform/shared-validators';

interface DepositRecord {
  id: string;
  amount: string;
  txid: string | null;
  transactionReference: string | null;
  proofUrl: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export default function DepositPage() {
  const [copied, setCopied] = useState(false);
  const [walletAddress, setWalletAddress] = useState('Loading...');
  
  // Submit Form States
  const [amount, setAmount] = useState('');
  const [txid, setTxid] = useState('');
  const [txRef, setTxRef] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  
  // UX Feedback States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [depositHistory, setDepositHistory] = useState<DepositRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  // Fetch static address and history at mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // Get platform deposit wallet address
        const addrRes = await api.get<{ address: string }>('/deposit/address');
        setWalletAddress(addrRes.address);

        // Get deposit records
        const historyRes = await api.get<{ deposits: DepositRecord[] }>('/deposit/history');
        setDepositHistory(historyRes.deposits);
      } catch (err: any) {
        console.error('Failed to retrieve deposit info', err);
        setErrorMsg('Failed to load deposit configuration or history. Please reload the page.');
      } finally {
        setIsLoadingHistory(false);
      }
    };
    fetchInitialData();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWallet = () => {
    window.open('https://trustwallet.com/', '_blank');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('Proof file exceeds maximum size threshold of 5MB.');
        return;
      }
      setProofFile(file);
      setErrorMsg('');
    }
  };

  const handleSubmitDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    // Zod validation
    const parsed = createDepositSchema.safeParse({ 
      amount, 
      txid,
      transactionReference: txRef || undefined 
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.errors[0].message);
      setIsSubmitting(false);
      return;
    }

    try {
      // 1. Create deposit request
      const deposit = await api.post<DepositRecord>('/deposit/request', {
        amount,
        txid,
        transactionReference: txRef.trim() || undefined,
      });

      // 2. Upload proof if present
      if (proofFile) {
        const formData = new FormData();
        formData.append('depositId', deposit.id);
        formData.append('proof', proofFile);

        await api.post('/deposit/upload-proof', formData);
      }

      setSuccessMsg('Deposit request submitted successfully! Pending administrator verification.');
      setAmount('');
      setTxid('');
      setTxRef('');
      setProofFile(null);

      // Refresh history logs
      const historyRes = await api.get<{ deposits: DepositRecord[] }>('/deposit/history');
      setDepositHistory(historyRes.deposits);
    } catch (err: any) {
      setErrorMsg(err.message || 'Deposit submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Deposit Funds">
      <div className={styles.container}>
        <p className={styles.introText}>
          Deposit USDT (TRC20) safely into your institutional account. Send payments to the address below, then submit a notification form with proof of payment.
        </p>

        {successMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className={styles.grid}>
          {/* Left Column: QR Code & Wallet Copy Address */}
          <div className={styles.leftCol}>
            <section className={styles.depositCard}>
              <div className={styles.cardHeaderRow}>
                <Coins size={24} style={{ color: 'var(--color-primary)' }} />
                <h2 className={styles.cardTitle}>TRC20 Wallet Gateway</h2>
              </div>

              {/* QR Code */}
              <div className={styles.qrContainer}>
                <div className={styles.qrBorder}>
                  {walletAddress !== 'Loading...' ? (
                    <Image
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(walletAddress)}`}
                      alt="Deposit QR Code"
                      width={180}
                      height={180}
                      className={styles.qrImg}
                    />
                  ) : (
                    <Loader2 size={32} className="animate-spin text-primary" />
                  )}
                </div>
              </div>

              <div className={styles.networkBadge}>USDT • TRC20</div>

              {/* Unique Address Box */}
              <div className={styles.addressBox}>
                <label className={styles.addressLabel}>System Deposit Destination Wallet</label>
                <div className={styles.addressField}>
                  <code className={styles.addressText}>{walletAddress}</code>
                  <button className={styles.copyIconBtn} onClick={handleCopy} title="Copy Address">
                    {copied ? <Check size={18} style={{ color: 'var(--color-success)' }} /> : <Copy size={18} />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className={styles.actionBtns}>
                <button
                  className={`${styles.btnCopyAddress} ${copied ? styles.btnCopySuccess : ''}`}
                  onClick={handleCopy}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  <span>{copied ? 'Address Copied' : 'Copy Deposit Address'}</span>
                </button>
                <button className={styles.btnOpenWallet} onClick={handleOpenWallet} style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                  <ExternalLink size={18} />
                  Open Trust Wallet
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Submit Notification Form */}
          <div className={styles.rightCol}>
            <section className={styles.instructionsCard} style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px', color: 'var(--color-on-surface)' }}>Submit Deposit Notification</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '24px', lineHeight: 1.5 }}>
                Enter the amount sent and attach the blockchain reference hash or upload a payment receipt screenshot so our admins can verify your transaction ledger.
              </p>

              <form onSubmit={handleSubmitDeposit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '8px', letterSpacing: '0.05em' }}>
                    Deposit Amount (USDT)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 500.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
                    required
                    disabled={isSubmitting}
                    style={{ width: '100%', height: '52px', padding: '0 24px', background: 'var(--color-background-secondary)', borderRadius: '18px', border: '1.5px solid transparent', outline: 'none', fontSize: '1rem', fontWeight: 500 }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '8px', letterSpacing: '0.05em' }}>
                    Transaction ID (TXID)
                  </label>
                  <input
                    type="text"
                    placeholder="64-character TRON transaction hash"
                    value={txid}
                    onChange={(e) => setTxid(e.target.value.trim())}
                    required
                    disabled={isSubmitting}
                    style={{ width: '100%', height: '52px', padding: '0 24px', background: 'var(--color-background-secondary)', borderRadius: '18px', border: '1.5px solid transparent', outline: 'none', fontSize: '1rem', fontFamily: 'monospace' }}
                  />
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '6px' }}>
                    After sending USDT in your wallet app, copy the Transaction ID (TXID) shown in your transaction history and paste it here.
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '8px', letterSpacing: '0.05em' }}>
                    Memo / Reference Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Optional reference description"
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    disabled={isSubmitting}
                    style={{ width: '100%', height: '52px', padding: '0 24px', background: 'var(--color-background-secondary)', borderRadius: '18px', border: '1.5px solid transparent', outline: 'none', fontSize: '1rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-secondary)', marginBottom: '8px', letterSpacing: '0.05em' }}>
                    Upload Payment Receipt Proof (Optional, Max 5MB)
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', border: '1px dashed var(--color-divider)', borderRadius: '12px', cursor: 'pointer', background: 'var(--color-background-secondary)', color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '0.85rem' }}>
                      <Upload size={16} />
                      <span>Choose File</span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        disabled={isSubmitting}
                        style={{ display: 'none' }}
                      />
                    </label>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                      {proofFile ? proofFile.name : 'No file selected'}
                    </span>
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', height: '52px', borderRadius: '18px', border: 'none', background: '#000000', color: '#ffffff', cursor: 'pointer', fontWeight: 700, fontSize: '1rem', marginTop: '8px' }}>
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <span>Submit Deposit Notification</span>
                  )}
                </button>
              </form>
            </section>
          </div>
        </div>

        {/* Transaction History Section (Full Width Below Grid) */}
        <section className={styles.historyCard}>
          <div className={styles.historyHeader}>
            <h2 className={styles.cardTitle}>My Deposit Notifications</h2>
            <button className={styles.exportBtn}>Export CSV</button>
          </div>

          <div className={styles.tableWrapper}>
            {isLoadingHistory ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                <Loader2 size={24} className="animate-spin text-primary" />
              </div>
            ) : depositHistory.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                No deposit history records found.
              </p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr className={styles.tableHeaderRow}>
                    <th className={styles.th}>Date Created</th>
                    <th className={styles.th}>Amount</th>
                    <th className={styles.th}>Reference TxID</th>
                    <th className={styles.th}>Proof Status</th>
                    <th className={styles.th}>Approval Status</th>
                  </tr>
                </thead>
                <tbody className={styles.tableBody}>
                  {depositHistory.map((tx) => (
                    <tr key={tx.id} className={styles.tr}>
                      <td className={styles.td}>
                        {new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className={styles.td}>
                        <span className={styles.amountBold}>{formatUSDT(tx.amount)}</span>
                      </td>
                      <td className={styles.tdMono}>{tx.txid || tx.transactionReference || 'N/A'}</td>
                      <td className={styles.td}>
                        {tx.proofUrl ? (
                          <a href={tx.proofUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-primary)', textDecoration: 'underline', fontSize: '0.85rem' }}>
                            <FileText size={14} />
                            <span>View Proof</span>
                          </a>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>No proof</span>
                        )}
                      </td>
                      <td className={styles.td}>
                        <span
                          className={
                            tx.status === 'APPROVED'
                              ? styles.statusCompleted
                              : tx.status === 'PENDING'
                              ? styles.statusProcessing
                              : styles.statusRejected
                          }
                          style={tx.status === 'REJECTED' ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#dc2626' } : undefined}
                        >
                          <span
                            className={
                              tx.status === 'APPROVED'
                                ? styles.dotSuccess
                                : tx.status === 'PENDING'
                                ? styles.dotWarning
                                : undefined
                            }
                            style={tx.status === 'REJECTED' ? { backgroundColor: '#dc2626' } : undefined}
                          ></span>
                          {tx.status === 'PENDING' ? 'Verified — Pending Admin Approval' : tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
