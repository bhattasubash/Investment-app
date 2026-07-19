'use client';

import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  Search,
  Calendar,
  ChevronDown,
  SlidersHorizontal,
  Copy,
  MoreVertical,
  X,
  Wallet,
} from 'lucide-react';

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
      walletAddress: 'TY8ka5812984183a8b2',
      network: 'TRC20',
      timeRelative: '30 mins ago',
      timeAbsolute: 'May 24, 2025 09:45 AM',
      status: 'Approved',
      withdrawalId: 'WID28943',
      availableBalance: '$88,100.00',
    },
    {
      investorName: 'Emily Davis',
      investorId: 'FN73333',
      amount: '$4,500.00',
      currency: 'USDT',
      walletAddress: 'TL8ka5812984183f9c4',
      network: 'TRC20',
      timeRelative: '1 hour ago',
      timeAbsolute: 'May 24, 2025 09:12 AM',
      status: 'Rejected',
      withdrawalId: 'WID28944',
      availableBalance: '$5,200.00',
    },
    {
      investorName: 'David Brown',
      investorId: 'FN88221',
      amount: '$1,500.00',
      currency: 'USDT',
      walletAddress: 'TM8ka5812984183d2d1',
      network: 'TRC20',
      timeRelative: '2 hours ago',
      timeAbsolute: 'May 24, 2025 08:21 AM',
      status: 'Pending',
      withdrawalId: 'WID28945',
      availableBalance: '$24,800.00',
    },
  ];

  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>(initialWithdrawals);
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Modal State
  const [activeModalWithdrawal, setActiveModalWithdrawal] = useState<WithdrawalRow | null>(null);

  // Filter calculations
  const filteredWithdrawals = withdrawals.filter((w) => {
    let matchesStatus = true;
    if (selectedStatus === 'Pending') {
      matchesStatus = w.status === 'Pending';
    } else if (selectedStatus === 'Approved') {
      matchesStatus = w.status === 'Approved';
    } else if (selectedStatus === 'Rejected') {
      matchesStatus = w.status === 'Rejected';
    }

    const matchesSearch =
      w.investorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.investorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.walletAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.withdrawalId.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allIds = filteredWithdrawals.map((w) => w.withdrawalId);
      setSelectedRows(new Set(allIds));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (withdrawalId: string, checked: boolean) => {
    const updated = new Set(selectedRows);
    if (checked) {
      updated.add(withdrawalId);
    } else {
      updated.delete(withdrawalId);
    }
    setSelectedRows(updated);
  };

  const handleModalApprove = () => {
    if (activeModalWithdrawal) {
      setWithdrawals((prev) =>
        prev.map((w) =>
          w.withdrawalId === activeModalWithdrawal.withdrawalId ? { ...w, status: 'Approved' } : w
        )
      );
      setActiveModalWithdrawal(null);
      alert('Withdrawal approved successfully.');
    }
  };

  const handleModalReject = () => {
    if (activeModalWithdrawal) {
      setWithdrawals((prev) =>
        prev.map((w) =>
          w.withdrawalId === activeModalWithdrawal.withdrawalId ? { ...w, status: 'Rejected' } : w
        )
      );
      setActiveModalWithdrawal(null);
      alert('Withdrawal rejected successfully.');
    }
  };

  const isAllSelected =
    filteredWithdrawals.length > 0 && filteredWithdrawals.every((w) => selectedRows.has(w.withdrawalId));

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">Withdrawal Pipeline</h1>
          <p className="welcome-desc">Authorize payouts, check compliance limits, and monitor transaction network routing.</p>
        </div>
        <div className="header-buttons">
          <button className="btn-secondary">
            <Download size={14} className="btn-icon" />
            <span>Export CSV</span>
          </button>
          <button className="btn-secondary" onClick={() => setWithdrawals(initialWithdrawals)}>
            <RefreshCw size={14} className="btn-icon" />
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
          <Search size={15} className="search-icon-small" />
          <input
            type="text"
            placeholder="Search by user ID, name, wallet address or withdrawal ID..."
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
            <Calendar size={14} className="filter-icon" />
            <span>Last 7 Days</span>
            <ChevronDown size={14} className="chevron-down-icon" />
          </div>

          <button className="btn-filter-trigger">
            <SlidersHorizontal size={14} className="filter-icon" />
            <span>Filters</span>
          </button>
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
                  key={w.withdrawalId}
                  className="row-hoverable"
                  onClick={() => setActiveModalWithdrawal(w)}
                  style={{ cursor: 'pointer' }}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedRows.has(w.withdrawalId)}
                      onChange={(e) => handleSelectRow(w.withdrawalId, e.target.checked)}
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
                        <div className="user-id">ID: {w.investorId}</div>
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
                    <div
                      className="table-wallet-copy-container"
                      onClick={(e) => e.stopPropagation()}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <span className="code-value">{w.walletAddress.substring(0, 10)}...</span>
                      <button
                        className="btn-copy-mini"
                        onClick={() => {
                          navigator.clipboard.writeText(w.walletAddress);
                          alert('Address copied to clipboard!');
                        }}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      >
                        <Copy size={12} className="copy-icon" style={{ color: 'var(--text-light)' }} />
                      </button>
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
                      <button
                        className="btn-approve"
                        onClick={() => setActiveModalWithdrawal(w)}
                      >
                        Authorize
                      </button>
                      <button className="btn-more-options">
                        <MoreVertical size={16} className="dots-icon" />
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
              <ChevronDown size={14} className="page-nav-icon" style={{ transform: 'rotate(90deg)' }} />
            </button>
            <button className="btn-page active">1</button>
            <button className="btn-page" disabled>2</button>
            <button className="btn-page" disabled>3</button>
            <span className="pagination-ellipsis">...</span>
            <button className="btn-page" disabled>248</button>
            <button className="btn-page-nav" disabled>
              <ChevronDown size={14} className="page-nav-icon" style={{ transform: 'rotate(-90deg)' }} />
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

      {/* Withdrawal Details Modal */}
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
                <h3 className="modal-title">Withdrawal Authorization</h3>
                <p className="modal-subtitle">Review compliance details and release payout.</p>
              </div>
              <button
                className="btn-modal-close"
                onClick={() => setActiveModalWithdrawal(null)}
              >
                <X size={18} className="close-icon" />
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-info-grid">
                <div className="modal-info-col">
                  <h4 className="info-group-title">Investor Details</h4>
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
                    <span className="info-value text-success text-bold">
                      {activeModalWithdrawal.availableBalance} USDT
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">KYC Compliance</span>
                    <span className="info-value text-bold text-success">Verified</span>
                  </div>
                </div>

                <div className="modal-info-col">
                  <h4 className="info-group-title">Payout Specifications</h4>
                  <div className="info-item">
                    <span className="info-label">Requested Payout</span>
                    <span className="info-value text-bold">
                      {activeModalWithdrawal.amount} {activeModalWithdrawal.currency}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Network Protocol</span>
                    <span className="info-value">{activeModalWithdrawal.network}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Requested At</span>
                    <span className="info-value">{activeModalWithdrawal.timeAbsolute}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Withdrawal ID</span>
                    <span className="info-value code-value">{activeModalWithdrawal.withdrawalId}</span>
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
                  <Wallet size={18} className="doc-icon" style={{ color: '#64748b' }} />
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
                      alert('Address copied!');
                    }}
                  >
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              <div className="notes-section">
                <h4 className="info-group-title">Admin Review Notes</h4>
                <textarea className="notes-textarea" placeholder="Add custom review note (optional)..."></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-modal-reject" onClick={handleModalReject}>
                Reject Payout
              </button>
              <button className="btn-modal-approve" onClick={handleModalApprove}>
                Authorize Payout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
