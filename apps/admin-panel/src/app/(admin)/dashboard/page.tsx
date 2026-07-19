'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();

  return (
    <div className="content-container">
      {/* Welcome Section */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">System Operations</h1>
          <p className="welcome-desc">Real-time overview of deposit approvals, withdrawal pipelines, and system metrics.</p>
        </div>
        <div className="date-picker">
          <svg viewBox="0 0 24 24" className="date-icon" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round"/>
          </svg>
          <span>May 24, 2025</span>
        </div>
      </section>

      {/* Top Metrics Cards Grid */}
      <section className="metrics-grid">
        {/* Metric 1: Total Users */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Total Users</span>
          </div>
          <div className="metric-value">12,482</div>
          <div className="metric-footer text-success">
            <svg viewBox="0 0 24 24" className="trend-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>18.6%</span>
            <span className="trend-meta">vs last 30d</span>
          </div>
        </div>

        {/* Metric 2: Total Deposits */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Total Deposits</span>
          </div>
          <div className="metric-value">$42.1M</div>
          <div className="metric-footer text-success">
            <svg viewBox="0 0 24 24" className="trend-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>22.5%</span>
            <span className="trend-meta">vs last 30d</span>
          </div>
        </div>

        {/* Metric 3: Total Withdrawals */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Total Withdrawals</span>
          </div>
          <div className="metric-value">$8.4M</div>
          <div className="metric-footer text-success">
            <svg viewBox="0 0 24 24" className="trend-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>9.7%</span>
            <span className="trend-meta">vs last 30d</span>
          </div>
        </div>

        {/* Metric 4: Company Profit */}
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Company Profit</span>
          </div>
          <div className="metric-value">$1.24M</div>
          <div className="metric-footer text-success">
            <svg viewBox="0 0 24 24" className="trend-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>16.3%</span>
            <span className="trend-meta">vs last 30d</span>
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
          <div className="metric-value">12</div>
          <div className="metric-footer text-warning">
            <span>Requires approval</span>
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
          <div className="metric-value">36</div>
          <div className="metric-footer text-warning">
            <span>Requires approval</span>
          </div>
        </div>
      </section>

      {/* Two Column Section: Today's Activity & Pending Actions */}
      <div className="dashboard-grid">
        {/* Today's Activity Dashboard Card */}
        <section className="card today-activity-card">
          <div className="card-header">
            <h2 className="card-title">Today&apos;s Activity</h2>
          </div>
          <div className="activity-metrics">
            <div className="activity-metric">
              <span className="activity-label">Deposit Today</span>
              <span className="activity-value">$124,500</span>
              <span className="activity-trend text-success">+12.5%</span>
            </div>
            <div className="activity-metric">
              <span className="activity-label">Withdrawal Today</span>
              <span className="activity-value">$32,000</span>
              <span className="activity-trend text-danger">-4.3%</span>
            </div>
            <div className="activity-metric">
              <span className="activity-label">New Users Today</span>
              <span className="activity-value">142</span>
              <span className="activity-trend text-success">+8.1%</span>
            </div>
            <div className="activity-metric">
              <span className="activity-label">Referral Bonus</span>
              <span className="activity-value">$4,250</span>
              <span className="status-pill status-stable">Stable</span>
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
                  <svg viewBox="0 0 24 24" className="action-icon" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 5v14M5 12h14" strokeLinecap="round"/>
                  </svg>
                </span>
                <div>
                  <div className="action-name">Pending Deposits</div>
                  <div className="action-desc">Requires compliance review</div>
                </div>
              </div>
              <div className="action-count-wrap">
                <span className="action-count">12</span>
                <svg viewBox="0 0 24 24" className="arrow-right-icon" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            <div className="action-item" onClick={() => router.push('/withdrawals')}>
              <div className="action-info">
                <span className="action-icon-wrap withdrawal-bg">
                  <svg viewBox="0 0 24 24" className="action-icon" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14" strokeLinecap="round"/>
                  </svg>
                </span>
                <div>
                  <div className="action-name">Pending Withdrawals</div>
                  <div className="action-desc">Awaiting payout authorization</div>
                </div>
              </div>
              <div className="action-count-wrap">
                <span className="action-count">36</span>
                <svg viewBox="0 0 24 24" className="arrow-right-icon" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Trend Sparkline Charts Section */}
      <section className="charts-row">
        {/* Chart 1: Deposits */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <span className="chart-label">Deposits (Last 7 Days)</span>
              <div className="chart-value">$5.72M</div>
            </div>
            <span className="chart-trend text-success">
              <svg viewBox="0 0 24 24" className="trend-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              18.2%
            </span>
          </div>
          <div className="chart-visual">
            <svg viewBox="0 0 300 100" className="sparkline-svg">
              <defs>
                <linearGradient id="gradient-blue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(67, 56, 202, 0.1)" />
                  <stop offset="100%" stopColor="rgba(67, 56, 202, 0)" />
                </linearGradient>
              </defs>
              <path d="M 0 80 Q 50 65 100 70 T 200 45 T 300 20 L 300 100 L 0 100 Z" fill="url(#gradient-blue)"/>
              <path d="M 0 80 Q 50 65 100 70 T 200 45 T 300 20" fill="none" stroke="#4338ca" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="chart-footer">
            <span>May 18</span>
            <span>May 21</span>
            <span>May 24</span>
          </div>
        </div>

        {/* Chart 2: Withdrawals */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <span className="chart-label">Withdrawals (Last 7 Days)</span>
              <div className="chart-value">$1.12M</div>
            </div>
            <span className="chart-trend text-danger">
              <svg viewBox="0 0 24 24" className="trend-icon-down" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              6.4%
            </span>
          </div>
          <div className="chart-visual">
            <svg viewBox="0 0 300 100" className="sparkline-svg">
              <defs>
                <linearGradient id="gradient-red" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(220, 38, 38, 0.1)" />
                  <stop offset="100%" stopColor="rgba(220, 38, 38, 0)" />
                </linearGradient>
              </defs>
              <path d="M 0 40 Q 50 35 100 75 T 200 55 T 300 70 L 300 100 L 0 100 Z" fill="url(#gradient-red)"/>
              <path d="M 0 40 Q 50 35 100 75 T 200 55 T 300 70" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="chart-footer">
            <span>May 18</span>
            <span>May 21</span>
            <span>May 24</span>
          </div>
        </div>

        {/* Chart 3: User Growth */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <span className="chart-label">New Users (Last 7 Days)</span>
              <div className="chart-value">980</div>
            </div>
            <span className="chart-trend text-success">
              <svg viewBox="0 0 24 24" className="trend-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              14.8%
            </span>
          </div>
          <div className="chart-visual">
            <svg viewBox="0 0 300 100" className="sparkline-svg">
              <defs>
                <linearGradient id="gradient-green" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(5, 150, 105, 0.1)" />
                  <stop offset="100%" stopColor="rgba(5, 150, 105, 0)" />
                </linearGradient>
              </defs>
              <path d="M 0 85 Q 50 70 100 80 T 200 50 T 300 30 L 300 100 L 0 100 Z" fill="url(#gradient-green)"/>
              <path d="M 0 85 Q 50 70 100 80 T 200 50 T 300 30" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="chart-footer">
            <span>May 18</span>
            <span>May 21</span>
            <span>May 24</span>
          </div>
        </div>
      </section>

      {/* Two Column Section: Recent Tables */}
      <div className="dashboard-grid tables-row">
        {/* Latest Deposits Table */}
        <section className="card table-card">
          <div className="card-header table-header-flex">
            <h2 className="card-title">Latest Deposits</h2>
            <span
              onClick={() => router.push('/deposits')}
              className="view-all-link"
              style={{ cursor: 'pointer' }}
            >
              View All
            </span>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="row-hoverable" onClick={() => router.push('/deposits')} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">JS</span>
                      <div>
                        <div className="user-name">John Smith</div>
                        <div className="user-id">ID: FN89234</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">$2,500.00</div>
                      <div className="amount-meta">
                        <span className="currency-dot dot-trc"></span>
                        TRC20
                      </div>
                    </div>
                  </td>
                  <td>TRC20</td>
                  <td className="text-muted">2 mins ago</td>
                  <td>
                    <span className="status-badge status-pending">Pending</span>
                  </td>
                </tr>

                <tr className="row-hoverable" onClick={() => router.push('/deposits')} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">MJ</span>
                      <div>
                        <div className="user-name">Mike Johnson</div>
                        <div className="user-id">ID: FN75321</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">$1,200.00</div>
                      <div className="amount-meta">
                        <span className="currency-dot dot-usdt"></span>
                        USDT
                      </div>
                    </div>
                  </td>
                  <td>USDT</td>
                  <td className="text-muted">15 mins ago</td>
                  <td>
                    <span className="status-badge status-pending">Pending</span>
                  </td>
                </tr>

                <tr className="row-hoverable" onClick={() => router.push('/deposits')} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">SW</span>
                      <div>
                        <div className="user-name">Sarah Williams</div>
                        <div className="user-id">ID: FN66211</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">$3,000.00</div>
                      <div className="amount-meta">
                        <span className="currency-dot dot-usdt"></span>
                        USDT
                      </div>
                    </div>
                  </td>
                  <td>USDT</td>
                  <td className="text-muted">30 mins ago</td>
                  <td>
                    <span className="status-badge status-approved">Approved</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Latest Withdrawals Table */}
        <section className="card table-card">
          <div className="card-header table-header-flex">
            <h2 className="card-title">Latest Withdrawals</h2>
            <span
              onClick={() => router.push('/withdrawals')}
              className="view-all-link"
              style={{ cursor: 'pointer' }}
            >
              View All
            </span>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="row-hoverable" onClick={() => router.push('/withdrawals')} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">DB</span>
                      <div>
                        <div className="user-name">David Brown</div>
                        <div className="user-id">ID: FN88221</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">$1,500.00</div>
                      <div className="amount-meta">
                        <span className="currency-dot dot-usdt"></span>
                        USDT
                      </div>
                    </div>
                  </td>
                  <td>USDT</td>
                  <td className="text-muted">5 mins ago</td>
                  <td>
                    <span className="status-badge status-pending">Pending</span>
                  </td>
                </tr>

                <tr className="row-hoverable" onClick={() => router.push('/withdrawals')} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">ED</span>
                      <div>
                        <div className="user-name">Emily Davis</div>
                        <div className="user-id">ID: FN77333</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">$800.00</div>
                      <div className="amount-meta">
                        <span className="currency-dot dot-usdt"></span>
                        USDT
                      </div>
                    </div>
                  </td>
                  <td>USDT</td>
                  <td className="text-muted">18 mins ago</td>
                  <td>
                    <span className="status-badge status-pending">Pending</span>
                  </td>
                </tr>

                <tr className="row-hoverable" onClick={() => router.push('/withdrawals')} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="table-user">
                      <span className="user-avatar">AT</span>
                      <div>
                        <div className="user-name">Alex Thompson</div>
                        <div className="user-id">ID: FN44122</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="table-amount">
                      <div className="amount-val">$2,200.00</div>
                      <div className="amount-meta">
                        <span className="currency-dot dot-usdt"></span>
                        USDT
                      </div>
                    </div>
                  </td>
                  <td>USDT</td>
                  <td className="text-muted">45 mins ago</td>
                  <td>
                    <span className="status-badge status-approved">Approved</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
