'use client';

import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  Search,
  ChevronDown,
  MoreVertical,
  X,
  Wallet,
} from 'lucide-react';

interface UserRow {
  userName: string;
  userId: string;
  email: string;
  joinedRelative: string;
  joinedAbsolute: string;
  status: 'Active' | 'Inactive';
  kycStatus: 'Verified' | 'Pending' | 'Not Started';
  sponsor: string;
  wallet: string;
  invested: string;
  currency: string;
}

export default function UsersPage() {
  const initialUsers: UserRow[] = [
    {
      userName: 'John Smith',
      userId: 'FN89234',
      email: 'johnsmith@email.com',
      joinedRelative: 'May 24, 2025',
      joinedAbsolute: '10:24 AM',
      status: 'Active',
      kycStatus: 'Verified',
      sponsor: 'Sarah Connor',
      wallet: '0x74a...83f12',
      invested: '$24,500.00',
      currency: 'USDT',
    },
    {
      userName: 'Sarah Williams',
      userId: 'FN75321',
      email: 'sarahw@email.com',
      joinedRelative: 'May 24, 2025',
      joinedAbsolute: '09:11 AM',
      status: 'Active',
      kycStatus: 'Verified',
      sponsor: 'Sarah Connor',
      wallet: '0x94f...64d21',
      invested: '$38,200.00',
      currency: 'USDT',
    },
    {
      userName: 'Mike Johnson',
      userId: 'FN66211',
      email: 'mikej@email.com',
      joinedRelative: 'May 23, 2025',
      joinedAbsolute: '08:45 PM',
      status: 'Active',
      kycStatus: 'Pending',
      sponsor: 'None',
      wallet: '0x18e...29c42',
      invested: '$5,200.00',
      currency: 'USDT',
    },
    {
      userName: 'Emily Davis',
      userId: 'FN73333',
      email: 'emilyd@email.com',
      joinedRelative: 'May 23, 2025',
      joinedAbsolute: '05:33 PM',
      status: 'Active',
      kycStatus: 'Verified',
      sponsor: 'Sarah Connor',
      wallet: '0x53d...22a45',
      invested: '$25,680.00',
      currency: 'USDT',
    },
    {
      userName: 'David Brown',
      userId: 'FN88221',
      email: 'davidb@email.com',
      joinedRelative: 'May 23, 2025',
      joinedAbsolute: '03:21 PM',
      status: 'Inactive',
      kycStatus: 'Not Started',
      sponsor: 'None',
      wallet: '0x12a...74f32',
      invested: '$2,150.00',
      currency: 'USDT',
    },
    {
      userName: 'Jessica Taylor',
      userId: 'FN41223',
      email: 'jessicat@email.com',
      joinedRelative: 'May 22, 2025',
      joinedAbsolute: '11:09 AM',
      status: 'Active',
      kycStatus: 'Verified',
      sponsor: 'Sarah Connor',
      wallet: '0x84d...29a10',
      invested: '$18,600.00',
      currency: 'USDT',
    },
  ];

  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [selectedFilter, setSelectedFilter] = useState<string>('All Users');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Modal State
  const [activeModalUser, setActiveModalUser] = useState<UserRow | null>(null);

  // Filter calculation
  const filteredUsers = users.filter((u) => {
    let matchesFilter = true;
    if (selectedFilter === 'Active') {
      matchesFilter = u.status === 'Active';
    } else if (selectedFilter === 'Inactive') {
      matchesFilter = u.status === 'Inactive';
    } else if (selectedFilter === 'KYC Pending') {
      matchesFilter = u.kycStatus === 'Pending';
    } else if (selectedFilter === 'KYC Verified') {
      matchesFilter = u.kycStatus === 'Verified';
    }

    const matchesSearch =
      u.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.userId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.wallet.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allIds = filteredUsers.map((u) => u.userId);
      setSelectedRows(new Set(allIds));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (userId: string, checked: boolean) => {
    const updated = new Set(selectedRows);
    if (checked) {
      updated.add(userId);
    } else {
      updated.delete(userId);
    }
    setSelectedRows(updated);
  };

  const handleSuspend = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.userId === userId ? { ...u, status: 'Inactive' } : u))
    );
    alert('User suspended successfully.');
  };

  const handleModalSuspend = () => {
    if (activeModalUser) {
      handleSuspend(activeModalUser.userId);
      setActiveModalUser(null);
    }
  };

  const isAllSelected =
    filteredUsers.length > 0 && filteredUsers.every((u) => selectedRows.has(u.userId));

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">User Directory</h1>
          <p className="welcome-desc">Lookup platform accounts, verify sponsor relationships, and manage account statuses.</p>
        </div>
        <div className="header-buttons">
          <button className="btn-secondary">
            <Download size={14} className="btn-icon" />
            <span>Export CSV</span>
          </button>
          <button className="btn-secondary" onClick={() => setUsers(initialUsers)}>
            <RefreshCw size={14} className="btn-icon" />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Operational Summary */}
      <section className="operational-summary-grid">
        {/* Card 1: Total Users */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Total Users</span>
          </div>
          <div className="summary-value">24,850</div>
          <div className="summary-footer">
            <span className="footer-count">Registered accounts</span>
          </div>
        </div>

        {/* Card 2: Active Investors */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Active Investors</span>
          </div>
          <div className="summary-value">21,642</div>
          <div className="summary-footer">
            <span className="footer-count">Active this month</span>
          </div>
        </div>

        {/* Card 3: New Users Today */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">New Users Today</span>
          </div>
          <div className="summary-value">142</div>
          <div className="summary-footer">
            <span className="footer-count">Joined today</span>
          </div>
        </div>
      </section>

      {/* Search & Filters Container */}
      <section className="filters-container">
        <div className="filter-search-box">
          <Search size={15} className="search-icon-small" />
          <input
            type="text"
            placeholder="Search by User ID, Name, Email or Wallet Address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {['All Users', 'Active', 'Inactive', 'KYC Pending', 'KYC Verified'].map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`filter-pill ${selectedFilter === filter ? 'active' : ''}`}
            >
              {filter !== 'All Users' && (
                <span
                  className={`dot ${
                    filter === 'Active' || filter === 'KYC Verified'
                      ? 'dot-success'
                      : filter === 'Inactive'
                      ? 'dot-danger'
                      : 'dot-warning'
                  }`}
                ></span>
              )}
              {filter}
            </button>
          ))}
        </div>

        <div className="filter-dropdown-group">
          <div className="dropdown-trigger">
            <Search size={14} className="filter-icon" />
            <span>Newest</span>
            <ChevronDown size={14} className="chevron-down-icon" />
          </div>
        </div>
      </section>

      {/* User Directory Table */}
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
                <th>User</th>
                <th>User ID</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Status</th>
                <th style={{ width: '140px' }} className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr
                  key={u.userId}
                  className="row-hoverable"
                  onClick={() => setActiveModalUser(u)}
                  style={{ cursor: 'pointer' }}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedRows.has(u.userId)}
                      onChange={(e) => handleSelectRow(u.userId, e.target.checked)}
                    />
                  </td>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">
                        {u.userName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                      <div>
                        <div className="user-name">{u.userName}</div>
                        <div className="user-id" style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>
                          ID: {u.userId}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{u.userId}</td>
                  <td className="text-muted">{u.email}</td>
                  <td>
                    <div className="table-time">
                      <div className="time-relative">{u.joinedRelative}</div>
                      <div className="time-absolute">{u.joinedAbsolute}</div>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        u.status === 'Active' ? 'status-approved' : 'status-rejected'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="action-cell">
                      <button
                        className="btn-approve"
                        onClick={() => setActiveModalUser(u)}
                      >
                        View Profile
                      </button>
                      <button className="btn-more-options">
                        <MoreVertical size={16} className="dots-icon" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No users matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <footer className="table-footer">
          <span className="pagination-count">
            Showing 1 to {filteredUsers.length} of {filteredUsers.length} results
          </span>
          <div className="pagination-controls">
            <button className="btn-page-nav" disabled>
              <ChevronDown size={14} className="page-nav-icon" style={{ transform: 'rotate(90deg)' }} />
            </button>
            <button className="btn-page active">1</button>
            <button className="btn-page" disabled>2</button>
            <button className="btn-page" disabled>3</button>
            <span className="pagination-ellipsis">...</span>
            <button className="btn-page" disabled>2485</button>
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

      {/* User Profile Detail Modal */}
      {activeModalUser && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveModalUser(null);
            }
          }}
          style={{ display: 'flex' }}
        >
          <div className="modal-card" style={{ width: '640px' }}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">User Profile</h3>
                <p className="modal-subtitle">Review investor accounts, deposits, and referral activity.</p>
              </div>
              <button
                className="btn-modal-close"
                onClick={() => setActiveModalUser(null)}
              >
                <X size={18} className="close-icon" />
              </button>
            </div>

            <div className="modal-body">
              {/* Grid: Personal info & Financial summary */}
              <div className="modal-info-grid">
                {/* Personal Info */}
                <div className="modal-info-col">
                  <h4 className="info-group-title">Personal Information</h4>
                  <div className="info-item">
                    <span className="info-label">Name</span>
                    <span className="info-value">{activeModalUser.userName}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">User ID</span>
                    <span className="info-value">{activeModalUser.userId}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Email</span>
                    <span className="info-value">{activeModalUser.email}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Sponsor</span>
                    <span className="info-value">{activeModalUser.sponsor}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Joined On</span>
                    <span className="info-value">{activeModalUser.joinedRelative}</span>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="modal-info-col">
                  <h4 className="info-group-title">Investment Summary</h4>
                  <div className="info-item">
                    <span className="info-label">Total Deposited</span>
                    <span className="info-value text-bold">
                      {activeModalUser.invested} {activeModalUser.currency}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Total Withdrawn</span>
                    <span className="info-value">3,200.00 {activeModalUser.currency}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Wallet Balance</span>
                    <span className="info-value">21,300.00 {activeModalUser.currency}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Referral Tree</span>
                    <span className="info-value">8 active nodes</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Referral Earnings</span>
                    <span className="info-value">1,850.00 {activeModalUser.currency}</span>
                  </div>
                </div>
              </div>

              {/* Wallet address copy box */}
              <div className="receipt-preview-section">
                <h4 className="info-group-title">Registered Wallet Address</h4>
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
                      {activeModalUser.wallet}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '1px' }}>
                      Tether USD (TRC20 Network)
                    </div>
                  </div>
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      navigator.clipboard.writeText(activeModalUser.wallet);
                      alert('Wallet address copied!');
                    }}
                  >
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              {/* Admin notes */}
              <div className="notes-section">
                <h4 className="info-group-title">Admin Operations Note</h4>
                <textarea className="notes-textarea" placeholder="Add custom review note (optional)..."></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-modal-reject" onClick={handleModalSuspend}>
                Suspend User
              </button>
              <button
                className="btn-modal-approve"
                onClick={() => {
                  setActiveModalUser(null);
                  alert('Notes saved successfully.');
                }}
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
