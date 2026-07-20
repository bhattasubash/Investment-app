'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Minus,
  ChevronRight,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatUSDT } from '@investment-platform/shared-utils';

interface DepositRow {
  id: string;
  amount: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  transactionReference: string | null;
  user: { fullName: string; email: string };
}

interface WithdrawalRow {
  id: string;
  requestedAmount: string;
  netAmount: string;
  walletAddress: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  user: { fullName: string; email: string };
}

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  accountStatus: string;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [deposits, setDeposits] = useState<DepositRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [deps, withs, usrs] = await Promise.all([
        api.get<DepositRow[]>('/deposits'),
        api.get<WithdrawalRow[]>('/withdrawals'),
        api.get<UserRow[]>('/users'),
      ]);
      setDeposits(deps);
      setWithdrawals(withs);
      setUsers(usrs);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Computed KPI metrics
  const pendingDeposits = deposits.filter(d => d.status === 'PENDING');
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'PENDING');
  
  const totalDepositedApproved = deposits
    .filter(d => d.status === 'APPROVED')
    .reduce((sum, d) => sum + parseFloat(d.amount), 0);

  const totalWithdrawn = withdrawals
    .filter(w => w.status === 'APPROVED')
    .reduce((sum, w) => sum + parseFloat(w.requestedAmount), 0);

  // Last 5 items for quick preview tables
  const recentDeposits = deposits.slice(0, 5);
  const recentWithdrawals = withdrawals.slice(0, 5);

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="content-container">
      {/* Welcome Section */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">System Operations</h1>
          <p className="welcome-desc">Real-time overview of deposit approvals, withdrawal pipelines, and system metrics.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="date-picker">
            <Calendar size={15} className="date-icon" />
            <span>{lastRefreshed.toLocaleDateString()}</span>
          </div>
          <button
            onClick={fetchData}
            disabled={isLoading}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'white', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </section>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
          <Loader2 size={24} className="animate-spin" />
          <span>Loading operational metrics...</span>
        </div>
      ) : (
        <>
          {/* Top Metrics Cards Grid */}
          <section className="metrics-grid">
            {/* Metric 1: Total Users */}
            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-label">Total Users</span>
              </div>
              <div className="metric-value">{users.length.toLocaleString()}</div>
              <div className="metric-footer text-success">
                <ArrowUpRight size={14} className="trend-icon" />
                <span>{users.filter(u => u.accountStatus === 'ACTIVE').length} active</span>
              </div>
            </div>

            {/* Metric 2: Total Deposits Approved */}
            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-label">Total Deposits (Approved)</span>
              </div>
              <div className="metric-value">${totalDepositedApproved.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <div className="metric-footer text-success">
                <ArrowUpRight size={14} className="trend-icon" />
                <span>{deposits.filter(d => d.status === 'APPROVED').length} verified deposits</span>
              </div>
            </div>

            {/* Metric 3: Total Withdrawals Approved */}
            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-label">Total Withdrawals (Approved)</span>
              </div>
              <div className="metric-value">${totalWithdrawn.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <div className="metric-footer text-success">
                <ArrowUpRight size={14} className="trend-icon" />
                <span>{withdrawals.filter(w => w.status === 'APPROVED').length} processed</span>
              </div>
            </div>

            {/* Metric 4: Net Platform AUM */}
            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-label">Net Platform AUM</span>
              </div>
              <div className="metric-value">${(totalDepositedApproved - totalWithdrawn).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <div className="metric-footer text-success">
                <ArrowUpRight size={14} className="trend-icon" />
                <span>Assets Under Management</span>
              </div>
            </div>

            {/* Metric 5: Pending Deposits */}
            <div
              className="metric-card pending-action-card"
              onClick={() => router.push('/deposits')}
              style={{ cursor: 'pointer' }}
            >
              <div className="metric-header">
                <span className="metric-label">Pending Deposits</span>
              </div>
              <div className="metric-value">{pendingDeposits.length}</div>
              <div className="metric-footer text-warning">
                <span>{pendingDeposits.length > 0 ? 'Requires approval' : 'All clear'}</span>
              </div>
            </div>

            {/* Metric 6: Pending Withdrawals */}
            <div
              className="metric-card pending-action-card"
              onClick={() => router.push('/withdrawals')}
              style={{ cursor: 'pointer' }}
            >
              <div className="metric-header">
                <span className="metric-label">Pending Withdrawals</span>
              </div>
              <div className="metric-value">{pendingWithdrawals.length}</div>
              <div className="metric-footer text-warning">
                <span>{pendingWithdrawals.length > 0 ? 'Requires approval' : 'All clear'}</span>
              </div>
            </div>
          </section>

          {/* Two Column Section: Today's Activity & Pending Actions */}
          <div className="dashboard-grid">
            {/* Today's Activity Dashboard Card */}
            <section className="card today-activity-card">
              <div className="card-header">
                <h2 className="card-title">Platform Snapshot</h2>
              </div>
              <div className="activity-metrics">
                <div className="activity-metric">
                  <span className="activity-label">Total Registered Users</span>
                  <span className="activity-value">{users.length}</span>
                  <span className="activity-trend text-success">{users.filter(u => u.accountStatus === 'ACTIVE').length} active</span>
                </div>
                <div className="activity-metric">
                  <span className="activity-label">All-Time Deposit Requests</span>
                  <span className="activity-value">{deposits.length}</span>
                  <span className="activity-trend text-success">{deposits.filter(d => d.status === 'APPROVED').length} approved</span>
                </div>
                <div className="activity-metric">
                  <span className="activity-label">All-Time Withdrawal Requests</span>
                  <span className="activity-value">{withdrawals.length}</span>
                  <span className="activity-trend text-danger">{withdrawals.filter(w => w.status === 'REJECTED').length} rejected</span>
                </div>
                <div className="activity-metric">
                  <span className="activity-label">Suspended Accounts</span>
                  <span className="activity-value">{users.filter(u => u.accountStatus === 'SUSPENDED').length}</span>
                  <span className="status-pill status-stable">Review</span>
                </div>
              </div>
            </section>

            {/* Pending Actions Quick List */}
            <section className="card pending-actions-card">
              <div className="card-header">
                <h2 className="card-title">Pending Actions</h2>
              </div>
              <div className="actions-list">
                <div className="action-item" onClick={() => router.push('/deposits')}>
                  <div className="action-info">
                    <span className="action-icon-wrap deposit-bg">
                      <Plus size={16} className="action-icon" style={{ color: 'var(--primary-accent)' }} />
                    </span>
                    <div>
                      <div className="action-name">Pending Deposits</div>
                      <div className="action-desc">Requires compliance review</div>
                    </div>
                  </div>
                  <div className="action-count-wrap">
                    <span className="action-count">{pendingDeposits.length}</span>
                    <ChevronRight size={16} className="arrow-right-icon" />
                  </div>
                </div>

                <div className="action-item" onClick={() => router.push('/withdrawals')}>
                  <div className="action-info">
                    <span className="action-icon-wrap withdrawal-bg">
                      <Minus size={16} className="action-icon" style={{ color: 'var(--danger)' }} />
                    </span>
                    <div>
                      <div className="action-name">Pending Withdrawals</div>
                      <div className="action-desc">Awaiting payout authorization</div>
                    </div>
                  </div>
                  <div className="action-count-wrap">
                    <span className="action-count">{pendingWithdrawals.length}</span>
                    <ChevronRight size={16} className="arrow-right-icon" />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Two Column Section: Recent Tables */}
          <div className="dashboard-grid tables-row">
            {/* Latest Deposits Table */}
            <section className="card table-card">
              <div className="card-header table-header-flex">
                <h2 className="card-title">Latest Deposit Requests</h2>
                <span onClick={() => router.push('/deposits')} className="view-all-link" style={{ cursor: 'pointer' }}>
                  View All
                </span>
              </div>
              <div className="table-responsive">
                {recentDeposits.length === 0 ? (
                  <p style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No deposit requests found.</p>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentDeposits.map(dep => (
                        <tr key={dep.id} className="row-hoverable" onClick={() => router.push('/deposits')} style={{ cursor: 'pointer' }}>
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
                            <span className={`status-badge status-${dep.status.toLowerCase()}`}>{dep.status}</span>
                          </td>
                          <td className="text-muted">{new Date(dep.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>

            {/* Latest Withdrawals Table */}
            <section className="card table-card">
              <div className="card-header table-header-flex">
                <h2 className="card-title">Latest Withdrawal Requests</h2>
                <span onClick={() => router.push('/withdrawals')} className="view-all-link" style={{ cursor: 'pointer' }}>
                  View All
                </span>
              </div>
              <div className="table-responsive">
                {recentWithdrawals.length === 0 ? (
                  <p style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No withdrawal requests found.</p>
                ) : (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentWithdrawals.map(wit => (
                        <tr key={wit.id} className="row-hoverable" onClick={() => router.push('/withdrawals')} style={{ cursor: 'pointer' }}>
                          <td>
                            <div className="table-user">
                              <span className="user-avatar">{initials(wit.user.fullName)}</span>
                              <div>
                                <div className="user-name">{wit.user.fullName}</div>
                                <div className="user-id">{wit.user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="table-amount">
                              <div className="amount-val">{formatUSDT(wit.requestedAmount)}</div>
                              <div className="amount-meta"><span className="currency-dot dot-usdt"></span>USDT</div>
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge status-${wit.status.toLowerCase()}`}>{wit.status}</span>
                          </td>
                          <td className="text-muted">{new Date(wit.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
