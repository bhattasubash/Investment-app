'use client';

import React, { useState } from 'react';

interface DepositRow {
  investorName: string;
  investorId: string;
  amount: string;
  currency: string;
  network: string;
  timeRelative: string;
  timeAbsolute: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  txHash: string;
  sponsor: string;
}

export default function DepositsPage() {
  const initialDeposits: DepositRow[] = [
    {
      investorName: 'John Smith',
      investorId: 'FN89234',
      amount: '$2,500.00',
      currency: 'USDT',
      network: 'TRC20',
      timeRelative: '2 mins ago',
      timeAbsolute: 'May 24, 2025 10:24 AM',
      status: 'Pending',
      txHash: '0x74a...83f12',
      sponsor: 'Sarah Connor',
    },
    {
      investorName: 'Mike Johnson',
      investorId: 'FN75321',
      amount: '$1,200.00',
      currency: 'USDT',
      network: 'TRC20',
      timeRelative: '15 mins ago',
      timeAbsolute: 'May 24, 2025 10:11 AM',
      status: 'Pending',
      txHash: '0x18e...29c42',
      sponsor: 'None',
    },
    {
      investorName: 'Sarah Williams',
      investorId: 'FN66211',
      amount: '$3,000.00',
      currency: 'USDT',
      network: 'TRC20',
      timeRelative: '30 mins ago',
      timeAbsolute: 'May 24, 2025 09:56 AM',
      status: 'Approved',
      txHash: '0x94f...64d21',
      sponsor: 'Sarah Connor',
    },
    {
      investorName: 'David Brown',
      investorId: 'FN88221',
      amount: '$1,500.00',
      currency: 'USDT',
      network: 'TRC20',
      timeRelative: '1 hour ago',
      timeAbsolute: 'May 24, 2025 09:25 AM',
      status: 'Rejected',
      txHash: '0x12a...74f32',
      sponsor: 'None',
    },
    {
      investorName: 'Emily Davis',
      investorId: 'FN77333',
      amount: '$800.00',
      currency: 'USDT',
      network: 'TRC20',
      timeRelative: '1 hour ago',
      timeAbsolute: 'May 24, 2025 09:12 AM',
      status: 'Pending',
      txHash: '0x53d...22a45',
      sponsor: 'Sarah Connor',
    },
  ];

  const [deposits, setDeposits] = useState<DepositRow[]>(initialDeposits);
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Modal State
  const [activeModalDeposit, setActiveModalDeposit] = useState<DepositRow | null>(null);

  // Filters calculation
  const filteredDeposits = deposits.filter((dep) => {
    const matchesStatus =
      selectedStatus === 'All Status' || dep.status.toLowerCase() === selectedStatus.toLowerCase();
    const matchesSearch =
      dep.investorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dep.investorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dep.txHash.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allIds = filteredDeposits.map((d) => d.investorId);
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
    setDeposits((prev) =>
      prev.map((d) => (d.investorId === investorId ? { ...d, status: 'Approved' } : d))
    );
    alert('Deposit approved successfully.');
  };

  const handleModalApprove = () => {
    if (activeModalDeposit) {
      handleApprove(activeModalDeposit.investorId);
      setActiveModalDeposit(null);
    }
  };

  const handleModalReject = () => {
    if (activeModalDeposit) {
      setDeposits((prev) =>
        prev.map((d) =>
          d.investorId === activeModalDeposit.investorId ? { ...d, status: 'Rejected' } : d
        )
      );
      setActiveModalDeposit(null);
      alert('Deposit rejected successfully.');
    }
  };

  const isAllSelected =
    filteredDeposits.length > 0 && filteredDeposits.every((d) => selectedRows.has(d.investorId));

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">Deposit Pipeline</h1>
          <p className="welcome-desc">Verify incoming wire receipts, TRC20 hashes, and process pending investor credits.</p>
        </div>
        <div className="header-buttons">
          <button className="btn-secondary">
            <svg viewBox="0 0 24 24" className="btn-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Export CSV</span>
          </button>
          <button className="btn-secondary" onClick={() => setDeposits(initialDeposits)}>
            <svg viewBox="0 0 24 24" className="btn-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 4v6h-6M1 20v-6h6M21.94 8.75a10 10 0 0 0-14.86-3.85L1 10m22 4l-6.08 5.1A10 10 0 0 1 1.06 15.25" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Operational Summary */}
      <section className="operational-summary-grid">
        {/* Card 1: Pending Deposits */}
        <div className="summary-card pending-summary-card">
          <div className="summary-header">
            <span className="summary-label">Pending Deposits</span>
          </div>
          <div className="summary-value">
            {deposits.filter((d) => d.status === 'Pending').length}
          </div>
          <div className="summary-footer text-warning">
            <span>$82,450.00</span>
            <span className="summary-meta">requires verification</span>
          </div>
        </div>

        {/* Card 2: Today's Deposits */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Today&apos;s Deposits</span>
          </div>
          <div className="summary-value">$124,500.00</div>
          <div className="summary-footer">
            <span className="footer-count">8 deposits processed</span>
          </div>
        </div>

        {/* Card 3: Today's Deposit Volume */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Total Deposit Value Today</span>
          </div>
          <div className="summary-value">$124,500.00</div>
          <div className="summary-footer">
            <span className="footer-count">8 deposits processed</span>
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
            placeholder="Search by user ID, name or transaction hash..."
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

          <button className="btn-filter-trigger">
            <svg viewBox="0 0 24 24" className="filter-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" strokeLinecap="round"/>
            </svg>
            <span>Filters</span>
          </button>
        </div>
      </section>

      {/* Deposit Queue Table */}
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
                <th>Amount</th>
                <th>Network</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Receipt</th>
                <th style={{ width: '140px' }} className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDeposits.map((dep) => (
                <tr key={dep.investorId} className="row-hoverable">
                  <td>
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedRows.has(dep.investorId)}
                      onChange={(e) => handleSelectRow(dep.investorId, e.target.checked)}
                    />
                  </td>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">
                        {dep.investorName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                      <div>
                        <div className="user-name">{dep.investorName}</div>
                        <div className="user-id">ID: {dep.investorId}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">{dep.amount}</div>
                      <div className="amount-meta">{dep.currency}</div>
                    </div>
                  </td>
                  <td>
                    <div className="table-network">
                      <span className="network-indicator red-tether"></span>
                      <span>{dep.network}</span>
                    </div>
                  </td>
                  <td>
                    <div className="table-time">
                      <div className="time-relative">{dep.timeRelative}</div>
                      <div className="time-absolute">{dep.timeAbsolute}</div>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        dep.status === 'Pending'
                          ? 'status-pending'
                          : dep.status === 'Approved'
                          ? 'status-approved'
                          : 'status-rejected'
                      }`}
                    >
                      {dep.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-table-action btn-view-receipt"
                      onClick={() => setActiveModalDeposit(dep)}
                    >
                      View
                    </button>
                  </td>
                  <td>
                    <div className="action-cell">
                      {dep.status === 'Pending' ? (
                        <button
                          className="btn-approve"
                          onClick={() => handleApprove(dep.investorId)}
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
              {filteredDeposits.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No deposits matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <footer className="table-footer">
          <span className="pagination-count">
            Showing 1 to {filteredDeposits.length} of {filteredDeposits.length} results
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

      {/* Deposit Detail Modal */}
      {activeModalDeposit && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveModalDeposit(null);
            }
          }}
          style={{ display: 'flex' }}
        >
          <div className="modal-card">
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Deposit Details</h3>
                <p className="modal-subtitle">Review transaction receipt and user details.</p>
              </div>
              <button
                className="btn-modal-close"
                onClick={() => setActiveModalDeposit(null)}
              >
                <svg viewBox="0 0 24 24" className="close-icon" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-info-grid">
                <div className="modal-info-col">
                  <h4 className="info-group-title">Investor Information</h4>
                  <div className="info-item">
                    <span className="info-label">Name</span>
                    <span className="info-value">{activeModalDeposit.investorName}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">User ID</span>
                    <span className="info-value">ID: {activeModalDeposit.investorId}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Sponsor</span>
                    <span className="info-value">{activeModalDeposit.sponsor}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Previous Deposits</span>
                    <span className="info-value">14 approved ($35,200.00 total)</span>
                  </div>
                </div>

                <div className="modal-info-col">
                  <h4 className="info-group-title">Transaction Details</h4>
                  <div className="info-item">
                    <span className="info-label">Deposit Amount</span>
                    <span className="info-value text-bold">
                      {activeModalDeposit.amount} {activeModalDeposit.currency}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Network</span>
                    <span className="info-value">{activeModalDeposit.network}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Submitted At</span>
                    <span className="info-value">{activeModalDeposit.timeAbsolute}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Tx Hash</span>
                    <span className="info-value code-value">{activeModalDeposit.txHash}</span>
                  </div>
                </div>
              </div>

              <div className="receipt-preview-section">
                <h4 className="info-group-title">Transaction Receipt</h4>
                <div className="receipt-placeholder">
                  <svg viewBox="0 0 24 24" className="doc-icon" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round"/>
                    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" strokeLinecap="round"/>
                  </svg>
                  <div className="doc-meta">
                    <div className="doc-name">receipt_{activeModalDeposit.investorId}_{activeModalDeposit.currency}.png</div>
                    <div className="doc-size">PNG Image • 1.2 MB</div>
                  </div>
                  <button className="btn-secondary btn-doc-download" onClick={() => alert('Download started.')}>
                    <svg viewBox="0 0 24 24" className="btn-icon" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Download</span>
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
                Reject Deposit
              </button>
              <button className="btn-modal-approve" onClick={handleModalApprove}>
                Approve Deposit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
