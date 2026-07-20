'use client';

import React, { useState, useEffect } from 'react';
import {
  Download,
  RefreshCw,
  Search,
  X,
  FileText,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatUSDT } from '@investment-platform/shared-utils';

interface DepositRow {
  id: string;
  userId: string;
  amount: string;
  transactionReference: string | null;
  txid: string | null;
  proofUrl: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
  createdAt: string;
  user: { fullName: string; email: string };
}

export default function DepositsPage() {
  const [deposits, setDeposits] = useState<DepositRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

  // Action state
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchDeposits = async () => {
    setIsLoading(true);
    try {
      const data = await api.get<DepositRow[]>('/deposits');
      setDeposits(data);
    } catch (err) {
      console.error('Failed to load deposits', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDeposits(); }, []);

  const filtered = deposits.filter(dep => {
    const matchesSearch = searchQuery === '' ||
      dep.user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dep.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (dep.transactionReference && dep.transactionReference.toLowerCase().includes(searchQuery.toLowerCase())) ||
      dep.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || dep.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = async (depositId: string) => {
    setActioningId(depositId);
    setActionType('approve');
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.put(`/deposits/${depositId}/approve`);
      setSuccessMsg('Deposit approved and balance credited successfully.');
      await fetchDeposits();
    } catch (err: any) {
      setErrorMsg(err.message || 'Deposit approval failed.');
    } finally {
      setActioningId(null);
      setActionType(null);
    }
  };

  const handleRejectConfirm = async (depositId: string) => {
    if (!rejectReason.trim()) {
      setErrorMsg('Please provide a rejection reason.');
      return;
    }
    setActioningId(depositId);
    setActionType('reject');
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.put(`/deposits/${depositId}/reject`, { reason: rejectReason });
      setSuccessMsg('Deposit rejected and user notified.');
      setRejectReason('');
      await fetchDeposits();
    } catch (err: any) {
      setErrorMsg(err.message || 'Deposit rejection failed.');
    } finally {
      setActioningId(null);
      setActionType(null);
    }
  };

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">Deposit Management</h1>
          <p className="welcome-desc">Review and approve investor deposit requests with proof-of-payment verification.</p>
        </div>
        <button
          onClick={fetchDeposits}
          disabled={isLoading}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'white', cursor: 'pointer', fontSize: '0.875rem' }}
        >
          <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </section>

      {/* Alerts */}
      {successMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
          <CheckCircle size={18} style={{ flexShrink: 0 }} />
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#059669' }}><X size={16} /></button>
        </div>
      )}
      {errorMsg && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
          <XCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}><X size={16} /></button>
        </div>
      )}

      {/* Filters & Search */}
      <div className="card" style={{ padding: '16px 24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '220px', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 14px', background: 'var(--bg-secondary)' }}>
            <Search size={16} style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search by name, email, or TxID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.875rem', width: '100%' }}
            />
          </div>
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-color)',
                background: filterStatus === status ? 'var(--primary-accent)' : 'white',
                color: filterStatus === status ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Deposits Table */}
      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
            <Loader2 size={22} className="animate-spin" />
            <span>Loading deposits...</span>
          </div>
        ) : filtered.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No deposit requests match current filter.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Investor</th>
                  <th>Amount</th>
                  <th>Reference TxID</th>
                  <th>Payment Proof</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(dep => {
                  const isPending = dep.status === 'PENDING';
                  const isActioning = actioningId === dep.id;
                  return (
                    <tr key={dep.id}>
                      <td>
                        <div className="table-user">
                          <span className="user-avatar">{initials(dep.user.fullName)}</span>
                          <div>
                            <div className="user-name">{dep.user.fullName}</div>
                            <div className="user-id">{dep.user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="table-amount">
                          <div className="amount-val">{formatUSDT(dep.amount)}</div>
                          <div className="amount-meta"><span className="currency-dot dot-trc"></span>TRC20</div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontFamily: 'sans-serif', fontSize: '0.8rem' }}>
                          {dep.txid ? (
                            <>
                              <div style={{ fontWeight: 600, color: '#059669', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ width: '6px', height: '6px', backgroundColor: '#059669', borderRadius: '50%' }}></span>
                                Verified On-Chain
                              </div>
                              <a
                                href={`https://tronscan.org/#/transaction/${dep.txid}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{ color: 'var(--primary-accent)', textDecoration: 'underline', display: 'block', marginTop: '4px', wordBreak: 'break-all', fontFamily: 'monospace' }}
                              >
                                {dep.txid.slice(0, 8)}...{dep.txid.slice(-8)}
                              </a>
                            </>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                              {dep.transactionReference || 'No Reference'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        {dep.proofUrl ? (
                          <a href={dep.proofUrl} target="_blank" rel="noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--primary-accent)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600 }}>
                            <Eye size={14} />
                            View Proof
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>None uploaded</span>
                        )}
                      </td>
                      <td className="text-muted">{new Date(dep.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-badge status-${dep.status.toLowerCase()}`}>{dep.status}</span>
                        {dep.rejectionReason && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={dep.rejectionReason}>
                            {dep.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td>
                        {isPending ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '180px' }}>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                onClick={() => handleApprove(dep.id)}
                                disabled={isActioning}
                                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#059669', color: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                              >
                                {isActioning && actionType === 'approve' ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                                Approve
                              </button>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <input
                                type="text"
                                placeholder="Rejection reason"
                                onChange={e => setRejectReason(e.target.value)}
                                style={{ flex: 1, padding: '4px 8px', borderRadius: '5px', border: '1px solid var(--border-color)', fontSize: '0.75rem', outline: 'none' }}
                              />
                              <button
                                onClick={() => handleRejectConfirm(dep.id)}
                                disabled={isActioning}
                                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '6px', border: 'none', background: '#dc2626', color: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                              >
                                {isActioning && actionType === 'reject' ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />}
                                Reject
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
