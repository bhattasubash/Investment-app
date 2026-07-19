'use client';

import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  Search,
  Calendar,
  ChevronDown,
  SlidersHorizontal,
  MoreVertical,
  X,
  FileText,
} from 'lucide-react';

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
      timeAbsolute: 'May 24, 2025 09:45 AM',
      status: 'Approved',
      txHash: '0x94f...64d21',
      sponsor: 'Sarah Connor',
    },
    {
      investorName: 'Emily Davis',
      investorId: 'FN73333',
      amount: '$4,500.00',
      currency: 'USDT',
      network: 'TRC20',
      timeRelative: '1 hour ago',
      timeAbsolute: 'May 24, 2025 09:12 AM',
      status: 'Rejected',
      txHash: '0x53d...22a45',
      sponsor: 'Sarah Connor',
    },
    {
      investorName: 'David Brown',
      investorId: 'FN88221',
      amount: '$1,500.00',
      currency: 'USDT',
      network: 'TRC20',
      timeRelative: '2 hours ago',
      timeAbsolute: 'May 24, 2025 08:21 AM',
      status: 'Pending',
      txHash: '0x12a...74f32',
      sponsor: 'None',
    },
  ];

  const [deposits, setDeposits] = useState<DepositRow[]>(initialDeposits);
  const [selectedStatus, setSelectedStatus] = useState<string>('All Status');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Modal State
  const [activeModalDeposit, setActiveModalDeposit] = useState<DepositRow | null>(null);

  // Filter calculations
  const filteredDeposits = deposits.filter((d) => {
    let matchesStatus = true;
    if (selectedStatus === 'Pending') {
      matchesStatus = d.status === 'Pending';
    } else if (selectedStatus === 'Approved') {
      matchesStatus = d.status === 'Approved';
    } else if (selectedStatus === 'Rejected') {
      matchesStatus = d.status === 'Rejected';
    }

    const matchesSearch =
      d.investorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.investorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.txHash.toLowerCase().includes(searchQuery.toLowerCase());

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

  const handleModalApprove = () => {
    if (activeModalDeposit) {
      setDeposits((prev) =>
        prev.map((d) =>
          d.investorId === activeModalDeposit.investorId ? { ...d, status: 'Approved' } : d
        )
      );
      setActiveModalDeposit(null);
      alert('Deposit approved successfully.');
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
            <Download size={14} className="btn-icon" />
            <span>Export CSV</span>
          </button>
          <button className="btn-secondary" onClick={() => setDeposits(initialDeposits)}>
            <RefreshCw size={14} className="btn-icon" />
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
          <Search size={15} className="search-icon-small" />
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
              {filteredDeposits.map((d) => (
                <tr
                  key={d.investorId}
                  className="row-hoverable"
                  onClick={() => setActiveModalDeposit(d)}
                  style={{ cursor: 'pointer' }}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedRows.has(d.investorId)}
                      onChange={(e) => handleSelectRow(d.investorId, e.target.checked)}
                    />
                  </td>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">
                        {d.investorName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                      <div>
                        <div className="user-name">{d.investorName}</div>
                        <div className="user-id">ID: {d.investorId}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">{d.amount}</div>
                      <div className="amount-meta">{d.currency}</div>
                    </div>
                  </td>
                  <td>{d.network}</td>
                  <td>
                    <div className="table-time">
                      <div className="time-relative">{d.timeRelative}</div>
                      <div className="time-absolute">{d.timeAbsolute}</div>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        d.status === 'Pending'
                          ? 'status-pending'
                          : d.status === 'Approved'
                          ? 'status-approved'
                          : 'status-rejected'
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                  <td>
                    <span className="receipt-link">receipt.png</span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="action-cell">
                      <button
                        className="btn-approve"
                        onClick={() => setActiveModalDeposit(d)}
                      >
                        Review
                      </button>
                      <button className="btn-more-options">
                        <MoreVertical size={16} className="dots-icon" />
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

      {/* Deposit Details Modal */}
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
                <X size={18} className="close-icon" />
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
                  <FileText size={20} className="doc-icon" style={{ color: 'var(--primary-accent)' }} />
                  <div className="doc-meta">
                    <div className="doc-name">receipt_{activeModalDeposit.investorId}_{activeModalDeposit.currency}.png</div>
                    <div className="doc-size">PNG Image • 1.2 MB</div>
                  </div>
                  <button className="btn-secondary btn-doc-download" onClick={() => alert('Download started.')}>
                    <Download size={14} className="btn-icon" />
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
