'use client';

import React, { useState } from 'react';

interface WithdrawalRow {
  investorName: string;
  investorId: string;
  amount: string;
  currency: string;
  walletAddress: string;
  network: string;
  timeRelative: string;
  timeAbsolute: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  withdrawalId: string;
  availableBalance: string;
}

export default function WithdrawalsPage() {
  const initialWithdrawals: WithdrawalRow[] = [
    {
      investorName: 'John Smith',
      investorId: 'FN89234',
      amount: '$2,500.00',
      currency: 'USDT',
      walletAddress: 'TQ8H25812984183d7e1',
      network: 'TRC20',
      timeRelative: '2 mins ago',
      timeAbsolute: 'May 24, 2025 10:24 AM',
      status: 'Pending',
      withdrawalId: 'WID28941',
      availableBalance: '$45,200.00',
    },
    {
      investorName: 'Mike Johnson',
      investorId: 'FN75321',
      amount: '$1,200.00',
      currency: 'USDT',
      walletAddress: 'TH8ka5812984183e9f0',
      network: 'TRC20',
      timeRelative: '15 mins ago',
      timeAbsolute: 'May 24, 2025 10:11 AM',
      status: 'Pending',
      withdrawalId: 'WID28942',
      availableBalance: '$12,400.00',
    },
    {
      investorName: 'Sarah Williams',
      investorId: 'FN66211',
      amount: '$3,000.00',
      currency: 'USDT',
      walletAddress: 'TPz995812984183f8b2',
      network: 'TRC20',
      timeRelative: '30 mins ago',
      timeAbsolute: 'May 24, 2025 09:56 AM',
      status: 'Approved',
      withdrawalId: 'WID28943',
      availableBalance: '$68,000.00',
    },
    {
      investorName: 'David Brown',
      investorId: 'FN88221',
      amount: '$1,500.00',
      currency: 'USDT',
      walletAddress: '9d8c25812984183d5b6a',
      network: 'TRC20',
      timeRelative: '1 hour ago',
      timeAbsolute: 'May 24, 2025 09:25 AM',
      status: 'Rejected',
      withdrawalId: 'WID28944',
      availableBalance: '$3,500.00',
    },
    {
      investorName: 'Emily Davis',
      investorId: 'FN77333',
      amount: '$800.00',
      currency: 'USDT',
      walletAddress: 'TT7yu5812984183g1h4',
      network: 'TRC20',
      timeRelative: '1 hour ago',
      timeAbsolute: 'May 24, 2025 09:12 AM',
      status: 'Pending',
      withdrawalId: 'WID28945',
      availableBalance: '$9,200.00',
    },
  ];

  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>(initialWithdrawals);
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Modal State
  const [activeModalWithdrawal, setActiveModalWithdrawal] = useState<WithdrawalRow | null>(null);

  // Filters calculation
  const filteredWithdrawals = withdrawals.filter((w) => {
    const matchesStatus =
      selectedStatus === 'All Status' || w.status.toLowerCase() === selectedStatus.toLowerCase();
    const matchesSearch =
      w.investorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.investorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.walletAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.withdrawalId.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allIds = filteredWithdrawals.map((w) => w.investorId);
      setSelectedRows(new Set(allIds));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (investorId: string, checked: boolean) => {
    const updated = new Set(selectedRows);
    if (checked) {
      updated.add(investorId);
    } else {
      updated.delete(investorId);
    }
    setSelectedRows(updated);
  };

  const handleApprove = (investorId: string) => {
    setWithdrawals((prev) =>
      prev.map((w) => (w.investorId === investorId ? { ...w, status: 'Approved' } : w))
    );
    alert('Withdrawal approved successfully.');
  };

  const handleModalApprove = () => {
    if (activeModalWithdrawal) {
      handleApprove(activeModalWithdrawal.investorId);
      setActiveModalWithdrawal(null);
    }
  };

  const handleModalReject = () => {
    if (activeModalWithdrawal) {
      setWithdrawals((prev) =>
        prev.map((w) =>
          w.investorId === activeModalWithdrawal.investorId ? { ...w, status: 'Rejected' } : w
        )
      );
      setActiveModalWithdrawal(null);
      alert('Withdrawal rejected successfully.');
    }
  };

  const isAllSelected =
    filteredWithdrawals.length > 0 && filteredWithdrawals.every((w) => selectedRows.has(w.investorId));

  const formatShortWallet = (wallet: string) => {
    if (wallet.length > 12) {
      return `${wallet.slice(0, 5)}...${wallet.slice(-4)}`;
    }
    return wallet;
  };

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">Withdrawal Pipeline</h1>
          <p className="welcome-desc">Review, verify KYC compliance status, and approve outgoing payouts.</p>
        </div>
        <div className="header-buttons">
          <button className="btn-secondary">
            <svg viewBox="0 0 24 24" className="btn-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Export CSV</span>
          </button>
          <button className="btn-secondary" onClick={() => setWithdrawals(initialWithdrawals)}>
            <svg viewBox="0 0 24 24" className="btn-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 4v6h-6M1 20v-6h6M21.94 8.75a10 10 0 0 0-14.86-3.85L1 10m22 4l-6.08 5.1A10 10 0 0 1 1.06 15.25" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Operational Summary */}
      <section className="operational-summary-grid">
        {/* Card 1: Pending Withdrawals */}
        <div className="summary-card pending-summary-card">
          <div className="summary-header">
            <span className="summary-label">Pending Withdrawals</span>
          </div>
          <div className="summary-value">
            {withdrawals.filter((w) => w.status === 'Pending').length}
          </div>
          <div className="summary-footer text-warning">
            <span>$24,850.00</span>
            <span className="summary-meta">requires authorization</span>
          </div>
        </div>

        {/* Card 2: Today's Withdrawals */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Withdrawal Today</span>
          </div>
          <div className="summary-value">$8,450.00</div>
          <div className="summary-footer">
            <span className="footer-count">6 payouts processed</span>
          </div>
        </div>

        {/* Card 3: Today's Withdrawal Volume */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Today&apos;s Withdrawal Volume</span>
          </div>
          <div className="summary-value">$8,450.00</div>
          <div className="summary-footer">
            <span className="footer-count">6 payouts processed</span>
          </div>
        </div>
      </section>

      {/* Search & Filters Container */}
      <section className="filters-container">
        <div className="filter-search-box">
          <svg viewBox="0 0 24 24" className="search-icon-small" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/>
            <path d="M21 21l-4.35-4.35" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search by User ID, Name, Wallet Address or Withdrawal ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {['All Status', 'Pending', 'Approved', 'Rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`filter-pill ${selectedStatus === status ? 'active' : ''}`}
            >
              {status !== 'All Status' && (
                <span
                  className={`dot ${
                    status === 'Pending'
                      ? 'dot-warning'
                      : status === 'Approved'
                      ? 'dot-success'
                      : 'dot-danger'
                  }`}
                ></span>
              )}
              {status}
            </button>
          ))}
        </div>

        <div className="filter-dropdown-group">
          <div className="dropdown-trigger">
            <svg viewBox="0 0 24 24" className="filter-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round"/>
            </svg>
            <span>Last 7 Days</span>
            <svg viewBox="0 0 24 24" className="chevron-down-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>

          <div className="dropdown-trigger">
            <svg viewBox="0 0 24 24" className="filter-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 4h18M6 9h12M9 14h6M12 19h0" strokeLinecap="round"/>
            </svg>
            <span>Newest First</span>
            <svg viewBox="0 0 24 24" className="chevron-down-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </section>

      {/* Withdrawal Queue Table */}
      <section className="card table-card">
        <div className="table-responsive">
          <table className="data-table deposit-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }} className="th-checkbox">
                  <input
                    type="checkbox"
                    className="custom-checkbox select-all"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>Investor</th>
                <th>Withdrawal Amount</th>
                <th>Destination Wallet</th>
                <th>Requested</th>
                <th>Status</th>
                <th style={{ width: '140px' }} className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredWithdrawals.map((w) => (
                <tr
                  key={w.investorId}
                  className="row-hoverable"
                  onClick={() => setActiveModalWithdrawal(w)}
                  style={{ cursor: 'pointer' }}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedRows.has(w.investorId)}
                      onChange={(e) => handleSelectRow(w.investorId, e.target.checked)}
                    />
                  </td>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">
                        {w.investorName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                      <div>
                        <div className="user-name">{w.investorName}</div>
                        <div className="user-id" style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>
                          ID: {w.investorId}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">{w.amount}</div>
                      <div className="amount-meta">{w.currency}</div>
                    </div>
                  </td>
                  <td>
                    <div>
                      <div className="table-wallet">
                        <span>{formatShortWallet(w.walletAddress)}</span>
                        <button
                          className="btn-copy"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(w.walletAddress);
                            alert('Wallet address copied!');
                          }}
                        >
                          <svg viewBox="0 0 24 24" className="copy-icon" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" strokeLinecap="round"/>
                          </svg>
                        </button>
                      </div>
                      <div className="wallet-chain">{w.network}</div>
                    </div>
                  </td>
                  <td>
                    <div className="table-time">
                      <div className="time-relative">{w.timeRelative}</div>
                      <div className="time-absolute">{w.timeAbsolute}</div>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        w.status === 'Pending'
                          ? 'status-pending'
                          : w.status === 'Approved'
                          ? 'status-approved'
                          : 'status-rejected'
                      }`}
                    >
                      {w.status}
                    </span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="action-cell">
                      {w.status === 'Pending' ? (
                        <button
                          className="btn-approve"
                          onClick={() => handleApprove(w.investorId)}
                        >
                          Approve
                        </button>
                      ) : (
                        <span className="action-placeholder">—</span>
                      )}
                      <button className="btn-more-options">
                        <svg viewBox="0 0 24 24" className="dots-icon" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="1"/>
                          <circle cx="12" cy="5" r="1"/>
                          <circle cx="12" cy="19" r="1"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredWithdrawals.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No withdrawals matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <footer className="table-footer">
          <span className="pagination-count">
            Showing 1 to {filteredWithdrawals.length} of {filteredWithdrawals.length} results
          </span>
          <div className="pagination-controls">
            <button className="btn-page-nav" disabled>
              <svg viewBox="0 0 24 24" className="page-nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button className="btn-page active">1</button>
            <button className="btn-page" disabled>2</button>
            <button className="btn-page" disabled>3</button>
            <span className="pagination-ellipsis">...</span>
            <button className="btn-page" disabled>25</button>
            <button className="btn-page-nav" disabled>
              <svg viewBox="0 0 24 24" className="page-nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          <div className="pagination-selector">
            <select className="select-page-size" defaultValue="10 / page" disabled>
              <option>10 / page</option>
              <option>20 / page</option>
              <option>50 / page</option>
            </select>
          </div>
        </footer>
      </section>

      {/* Withdrawal Detail Modal */}
      {activeModalWithdrawal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveModalWithdrawal(null);
            }
          }}
          style={{ display: 'flex' }}
        >
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Withdrawal Details</h3>
                <p className="modal-subtitle">Review request details and KYC status before approval.</p>
              </div>
              <button
                className="btn-modal-close"
                onClick={() => setActiveModalWithdrawal(null)}
              >
                <svg viewBox="0 0 24 24" className="close-icon" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-info-grid">
                {/* Column 1: Investor */}
                <div className="modal-info-col">
                  <h4 className="info-group-title">Investor Information</h4>
                  <div className="info-item">
                    <span className="info-label">Name</span>
                    <span className="info-value">{activeModalWithdrawal.investorName}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">User ID</span>
                    <span className="info-value">ID: {activeModalWithdrawal.investorId}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Available Balance</span>
                    <span className="info-value text-bold">{activeModalWithdrawal.availableBalance}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">KYC Status</span>
                    <span className="status-badge status-approved" style={{ padding: '1px 6px' }}>Verified</span>
                  </div>
                </div>

                {/* Column 2: Withdrawal details */}
                <div className="modal-info-col">
                  <h4 className="info-group-title">Request Details</h4>
                  <div className="info-item">
                    <span className="info-label">Withdrawal ID</span>
                    <span className="info-value code-value">{activeModalWithdrawal.withdrawalId}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Withdrawal Amount</span>
                    <span className="info-value text-bold">
                      {activeModalWithdrawal.amount} {activeModalWithdrawal.currency}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Network / Chain</span>
                    <span className="info-value">{activeModalWithdrawal.network}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Requested At</span>
                    <span className="info-value">
                      {activeModalWithdrawal.timeRelative} ({activeModalWithdrawal.timeAbsolute})
                    </span>
                  </div>
                </div>
              </div>

              {/* Full Wallet Address Section */}
              <div className="receipt-preview-section">
                <h4 className="info-group-title">Destination Wallet Address</h4>
                <div
                  className="receipt-placeholder"
                  style={{
                    backgroundColor: '#fafafa',
                    border: '1px solid #e2e8f0',
                    padding: '10px 16px',
                    borderRadius: '6px',
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="doc-icon"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    style={{ color: '#64748b', width: '18px', height: '18px' }}
                  >
                    <rect x="2" y="5" width="20" height="14" rx="2" ry="2"/>
                    <path d="M12 11h0M16 11h0M2 10h20" strokeLinecap="round"/>
                  </svg>
                  <div className="doc-meta" style={{ marginLeft: '10px' }}>
                    <div
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: '#0f172a',
                        wordBreak: 'break-all',
                      }}
                    >
                      {activeModalWithdrawal.walletAddress}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '1px' }}>
                      Tether USD ({activeModalWithdrawal.network} Network)
                    </div>
                  </div>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      navigator.clipboard.writeText(activeModalWithdrawal.walletAddress);
                      alert('Wallet address copied!');
                    }}
                  >
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              {/* History Summary */}
              <div className="receipt-preview-section">
                <h4 className="info-group-title">Withdrawal History</h4>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: '#475569',
                    padding: '10px 14px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '6px',
                    border: '1px solid #f1f5f9',
                  }}
                >
                  Investor has completed <strong style={{ color: '#0f172a' }}>4 approved withdrawals</strong> previously. Account standing is <span className="status-badge status-approved" style={{ padding: '1px 6px', fontSize: '0.68rem' }}>Excellent</span>.
                </div>
              </div>

              {/* Notes Group */}
              <div className="notes-section">
                <h4 className="info-group-title">Internal Review Notes</h4>
                <textarea className="notes-textarea" placeholder="Add custom review note (optional)..."></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-modal-reject" onClick={handleModalReject}>
                Reject Request
              </button>
              <button className="btn-modal-approve" onClick={handleModalApprove}>
                Approve Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
