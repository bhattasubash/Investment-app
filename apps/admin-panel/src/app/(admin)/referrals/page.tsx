'use client';

import React, { useState } from 'react';

interface ReferralRow {
  referrerName: string;
  referralId: string;
  level: 'Level 1' | 'Level 2' | 'Level 3';
  directReferrals: string;
  totalCommission: string;
  pendingCommission: string;
  joinedRelative: string;
  joinedAbsolute: string;
  status: 'Active' | 'Inactive';
}

export default function ReferralsPage() {
  const initialReferrals: ReferralRow[] = [
    {
      referrerName: 'John Smith',
      referralId: 'REF98234',
      level: 'Level 3',
      directReferrals: '48 Active',
      totalCommission: '$1,245.00',
      pendingCommission: '$180.00',
      joinedRelative: 'May 24, 2025',
      joinedAbsolute: '10:24 AM',
      status: 'Active',
    },
    {
      referrerName: 'Sarah Williams',
      referralId: 'REF75321',
      level: 'Level 2',
      directReferrals: '32 Active',
      totalCommission: '$820.00',
      pendingCommission: '$120.00',
      joinedRelative: 'May 24, 2025',
      joinedAbsolute: '09:11 AM',
      status: 'Active',
    },
    {
      referrerName: 'Mike Johnson',
      referralId: 'REF66211',
      level: 'Level 2',
      directReferrals: '21 Active',
      totalCommission: '$560.00',
      pendingCommission: '$75.00',
      joinedRelative: 'May 23, 2025',
      joinedAbsolute: '08:45 PM',
      status: 'Active',
    },
    {
      referrerName: 'Emily Davis',
      referralId: 'REF73333',
      level: 'Level 1',
      directReferrals: '15 Active',
      totalCommission: '$350.00',
      pendingCommission: '$50.00',
      joinedRelative: 'May 23, 2025',
      joinedAbsolute: '05:33 PM',
      status: 'Active',
    },
    {
      referrerName: 'David Brown',
      referralId: 'REF88221',
      level: 'Level 1',
      directReferrals: '9 Active',
      totalCommission: '$210.00',
      pendingCommission: '$30.00',
      joinedRelative: 'May 23, 2025',
      joinedAbsolute: '03:21 PM',
      status: 'Active',
    },
    {
      referrerName: 'Jessica Taylor',
      referralId: 'REF41223',
      level: 'Level 1',
      directReferrals: '7 Active',
      totalCommission: '$160.00',
      pendingCommission: '$20.00',
      joinedRelative: 'May 22, 2025',
      joinedAbsolute: '11:09 AM',
      status: 'Active',
    },
  ];

  const [referrals, setReferrals] = useState<ReferralRow[]>(initialReferrals);
  const [selectedFilter, setSelectedFilter] = useState<string>('All Referrers');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // Modal State
  const [activeModalReferral, setActiveModalReferral] = useState<ReferralRow | null>(null);

  // Filters calculation
  const filteredReferrals = referrals.filter((ref) => {
    let matchesFilter = true;
    if (selectedFilter === 'Level 3') {
      matchesFilter = ref.level === 'Level 3';
    } else if (selectedFilter === 'Level 2') {
      matchesFilter = ref.level === 'Level 2';
    } else if (selectedFilter === 'Level 1') {
      matchesFilter = ref.level === 'Level 1';
    } else if (selectedFilter === 'Pending Payout') {
      matchesFilter = parseFloat(ref.pendingCommission.replace('$', '')) > 0;
    }

    const matchesSearch =
      ref.referrerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ref.referralId.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allIds = filteredReferrals.map((r) => r.referralId);
      setSelectedRows(new Set(allIds));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (referralId: string, checked: boolean) => {
    const updated = new Set(selectedRows);
    if (checked) {
      updated.add(referralId);
    } else {
      updated.delete(referralId);
    }
    setSelectedRows(updated);
  };

  const isAllSelected =
    filteredReferrals.length > 0 && filteredReferrals.every((r) => selectedRows.has(r.referralId));

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">Referral Network Directory</h1>
          <p className="welcome-desc">Track referral performance and manage referral networks.</p>
        </div>
        <div className="header-buttons">
          <button className="btn-secondary">
            <svg viewBox="0 0 24 24" className="btn-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Export CSV</span>
          </button>
          <button className="btn-secondary" onClick={() => setReferrals(initialReferrals)}>
            <svg viewBox="0 0 24 24" className="btn-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 4v6h-6M1 20v-6h6M21.94 8.75a10 10 0 0 0-14.86-3.85L1 10m22 4l-6.08 5.1A10 10 0 0 1 1.06 15.25" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* Operational Summary */}
      <section className="operational-summary-grid">
        {/* Card 1: Total Referrers */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Total Referrers</span>
          </div>
          <div className="summary-value">2,350</div>
          <div className="summary-footer">
            <span className="footer-count">Active referral nodes</span>
          </div>
        </div>

        {/* Card 2: Total Referral Commission */}
        <div className="summary-card">
          <div className="summary-header">
            <span className="summary-label">Total Commission</span>
          </div>
          <div className="summary-value">$24,850.00</div>
          <div className="summary-footer">
            <span className="footer-count">Paid to referrers</span>
          </div>
        </div>

        {/* Card 3: Pending Referral Commission */}
        <div className="summary-card pending-summary-card">
          <div className="summary-header">
            <span className="summary-label">Pending Commission</span>
          </div>
          <div className="summary-value">$3,420.00</div>
          <div className="summary-footer text-warning">
            <span>$3,420.00</span>
            <span className="summary-meta">awaiting distribution</span>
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
            placeholder="Search by Referrer Name, User ID or Referral ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          {['All Referrers', 'Level 3', 'Level 2', 'Level 1', 'Pending Payout'].map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`filter-pill ${selectedFilter === filter ? 'active' : ''}`}
            >
              {filter === 'Pending Payout' && <span className="dot dot-warning"></span>}
              {filter}
            </button>
          ))}
        </div>

        <div className="filter-dropdown-group">
          <div className="dropdown-trigger">
            <svg viewBox="0 0 24 24" className="filter-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 4h18M6 9h12M9 14h6M12 19h0" strokeLinecap="round"/>
            </svg>
            <span>Highest Commission</span>
            <svg viewBox="0 0 24 24" className="chevron-down-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </section>

      {/* Referral Directory Table */}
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
                <th>Referrer</th>
                <th>Referral ID</th>
                <th>Direct Referrals</th>
                <th>Total Commission</th>
                <th>Pending Commission</th>
                <th>Joined</th>
                <th>Status</th>
                <th style={{ width: '140px' }} className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredReferrals.map((ref) => (
                <tr
                  key={ref.referralId}
                  className="row-hoverable"
                  onClick={() => setActiveModalReferral(ref)}
                  style={{ cursor: 'pointer' }}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="custom-checkbox"
                      checked={selectedRows.has(ref.referralId)}
                      onChange={(e) => handleSelectRow(ref.referralId, e.target.checked)}
                    />
                  </td>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">
                        {ref.referrerName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                      <div>
                        <div className="user-name">{ref.referrerName}</div>
                        <div className="user-id" style={{ fontSize: '0.72rem', color: 'var(--text-light)' }}>
                          {ref.level}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{ref.referralId}</td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">{ref.directReferrals.split(' ')[0]}</div>
                      <div className="amount-meta">Active nodes</div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">{ref.totalCommission}</div>
                      <div className="amount-meta">USDT</div>
                    </div>
                  </td>
                  <td className="text-warning">{ref.pendingCommission}</td>
                  <td>
                    <div className="table-time">
                      <div className="time-relative">{ref.joinedRelative}</div>
                      <div className="time-absolute">{ref.joinedAbsolute}</div>
                    </div>
                  </td>
                  <td>
                    <span className="status-badge status-approved">{ref.status}</span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="action-cell">
                      <button
                        className="btn-approve"
                        onClick={() => setActiveModalReferral(ref)}
                      >
                        View Details
                      </button>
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
              {filteredReferrals.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No referrers matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <footer className="table-footer">
          <span className="pagination-count">
            Showing 1 to {filteredReferrals.length} of {filteredReferrals.length} results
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
            <button className="btn-page" disabled>235</button>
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

      {/* Referral Detail Modal */}
      {activeModalReferral && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveModalReferral(null);
            }
          }}
          style={{ display: 'flex' }}
        >
          <div className="modal-card" style={{ width: '640px' }}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Referrer Network Details</h3>
                <p className="modal-subtitle">Review referral commissions, tree levels, and active nodes.</p>
              </div>
              <button
                className="btn-modal-close"
                onClick={() => setActiveModalReferral(null)}
              >
                <svg viewBox="0 0 24 24" className="close-icon" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-info-grid">
                {/* Column 1 */}
                <div className="modal-info-col">
                  <h4 className="info-group-title">Referrer Profile</h4>
                  <div className="info-item">
                    <span className="info-label">Name</span>
                    <span className="info-value">{activeModalReferral.referrerName}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Referral ID</span>
                    <span className="info-value code-value">{activeModalReferral.referralId}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Referral Level</span>
                    <span className="info-value">{activeModalReferral.level}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Joined On</span>
                    <span className="info-value">
                      {activeModalReferral.joinedRelative} {activeModalReferral.joinedAbsolute}
                    </span>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="modal-info-col">
                  <h4 className="info-group-title">Commission Status</h4>
                  <div className="info-item">
                    <span className="info-label">Total Commission</span>
                    <span className="info-value text-bold">{activeModalReferral.totalCommission} USDT</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Pending Commission</span>
                    <span className="info-value text-warning text-bold">{activeModalReferral.pendingCommission} USDT</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Direct Referrals</span>
                    <span className="info-value">{activeModalReferral.directReferrals}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Team Nodes Size</span>
                    <span className="info-value">142 accounts</span>
                  </div>
                </div>
              </div>

              {/* Referral Tree visualization explorer */}
              <div className="receipt-preview-section">
                <h4 className="info-group-title">Referral Network Explorer</h4>
                <div style={{ backgroundColor: '#fafafa', border: '1px solid #e2e8f0', padding: '16px', borderRadius: '6px', maxHeight: '200px', overflowY: 'auto' }}>
                  <div className="referral-tree">
                    {/* Root */}
                    <div className="tree-node parent">
                      <span className="node-avatar">
                        {activeModalReferral.referrerName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                      <span className="node-name">
                        {activeModalReferral.referrerName} ({activeModalReferral.level} - Root)
                      </span>
                    </div>

                    {/* Level 2 Children */}
                    <div className="tree-children">
                      <div className="tree-node child">
                        <span className="node-avatar">SW</span>
                        <span className="node-name">Sarah Williams (Level 2)</span>
                      </div>

                      {/* Level 1 Grandchildren */}
                      <div className="tree-children">
                        <div className="tree-node grandchild">
                          <span className="node-avatar">ED</span>
                          <span className="node-name">Emily Davis (Level 1)</span>
                        </div>
                        <div className="tree-node grandchild">
                          <span className="node-avatar">DB</span>
                          <span className="node-name">David Brown (Level 1)</span>
                        </div>
                      </div>

                      <div className="tree-node child">
                        <span className="node-avatar">MJ</span>
                        <span className="node-name">Mike Johnson (Level 2)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Admin notes */}
              <div className="notes-section">
                <h4 className="info-group-title">Internal Network Note</h4>
                <textarea className="notes-textarea" placeholder="Add custom review note (optional)..."></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-modal-reject"
                onClick={() => {
                  setReferrals((prev) =>
                    prev.map((r) =>
                      r.referralId === activeModalReferral.referralId ? { ...r, status: 'Inactive' } : r
                    )
                  );
                  setActiveModalReferral(null);
                  alert('Referrals suspended successfully.');
                }}
              >
                Suspend Referrals
              </button>
              <button
                className="btn-modal-approve"
                onClick={() => {
                  setActiveModalReferral(null);
                  alert('Network map exported successfully.');
                }}
              >
                Export Network Map
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
