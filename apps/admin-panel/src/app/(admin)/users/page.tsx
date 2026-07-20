'use client';

import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Search,
  X,
  CheckCircle,
  XCircle,
  Loader2,
  UserCheck,
  UserX,
  KeyRound,
  LogOut,
} from 'lucide-react';
import { api } from '@/lib/api';

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  referralCode: string;
  referredBy: string | null;
  accountStatus: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  currentRank: number;
  createdAt: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED'>('ALL');

  // Action state
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Modal states
  const [resettingUser, setResettingUser] = useState<UserRow | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResetSubmitting, setIsResetSubmitting] = useState(false);

  const handleForceLogout = async (userId: string) => {
    setActioningId(userId);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.post(`/users/${userId}/force-logout`);
      setSuccessMsg('User session successfully terminated.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to terminate user session.');
    } finally {
      setActioningId(null);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingUser) return;
    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setIsResetSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.put(`/users/${resettingUser.id}/reset-password`, { password: newPassword });
      setSuccessMsg(`Password for ${resettingUser.fullName} reset successfully.`);
      setResettingUser(null);
      setNewPassword('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Password reset failed.');
    } finally {
      setIsResetSubmitting(false);
    }
  };

  const generateTempPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let pass = '';
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(pass);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const data = await api.get<UserRow[]>('/users');
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filtered = users.filter(user => {
    const matchesSearch = searchQuery === '' ||
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.referralCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || user.accountStatus === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleSuspend = async (userId: string) => {
    setActioningId(userId);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.put(`/users/${userId}/suspend`);
      setSuccessMsg('User account suspended and session revoked.');
      await fetchUsers();
    } catch (err: any) {
      setErrorMsg(err.message || 'User suspension failed.');
    } finally {
      setActioningId(null);
    }
  };

  const handleActivate = async (userId: string) => {
    setActioningId(userId);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      await api.put(`/users/${userId}/activate`);
      setSuccessMsg('User account re-activated successfully.');
      await fetchUsers();
    } catch (err: any) {
      setErrorMsg(err.message || 'User activation failed.');
    } finally {
      setActioningId(null);
    }
  };

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const rankLabel = (rank: number) => {
    const labels: Record<number, string> = { 1: 'Starter', 2: 'Bronze', 3: 'Silver', 4: 'Gold', 5: 'Platinum' };
    return labels[rank] || `Rank ${rank}`;
  };

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">User Management</h1>
          <p className="welcome-desc">Manage investor accounts, review account statuses, and enforce platform compliance controls.</p>
        </div>
        <button
          onClick={fetchUsers}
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

      {/* Filters */}
      <div className="card" style={{ padding: '16px 24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '220px', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 14px', background: 'var(--bg-secondary)' }}>
            <Search size={16} style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search by name, email, phone, or referral code..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.875rem', width: '100%' }}
            />
          </div>
          {(['ALL', 'ACTIVE', 'SUSPENDED'] as const).map(status => (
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
          <span style={{ marginLeft: 'auto', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {filtered.length} user{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
            <Loader2 size={22} className="animate-spin" />
            <span>Loading users...</span>
          </div>
        ) : filtered.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No users match current filter.</p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Investor</th>
                  <th>Phone</th>
                  <th>Referral Code</th>
                  <th>Rank</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(user => {
                  const isActioning = actioningId === user.id;
                  const isActive = user.accountStatus === 'ACTIVE';
                  const isSuspended = user.accountStatus === 'SUSPENDED';

                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="table-user">
                          <span className="user-avatar">{initials(user.fullName)}</span>
                          <div>
                            <div className="user-name">{user.fullName}</div>
                            <div className="user-id">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{user.phone}</td>
                      <td>
                        <code style={{ fontSize: '0.8rem', background: 'var(--bg-secondary)', padding: '3px 6px', borderRadius: '4px' }}>
                          {user.referralCode}
                        </code>
                      </td>
                      <td style={{ fontSize: '0.875rem' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: '9999px', fontWeight: 600, fontSize: '0.75rem',
                          background: user.currentRank >= 4 ? 'rgba(217, 119, 6, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                          color: user.currentRank >= 4 ? '#d97706' : '#6366f1',
                        }}>
                          {rankLabel(user.currentRank)}
                        </span>
                      </td>
                      <td className="text-muted">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-badge ${isActive ? 'status-approved' : isSuspended ? 'status-rejected' : 'status-pending'}`}>
                          {user.accountStatus}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          {isActive && (
                            <button
                              onClick={() => handleSuspend(user.id)}
                              disabled={isActioning}
                              style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#dc2626', color: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                              title="Suspend Account"
                            >
                              {isActioning ? <Loader2 size={12} className="animate-spin" /> : <UserX size={12} />}
                              Suspend
                            </button>
                          )}
                          {isSuspended && (
                            <button
                              onClick={() => handleActivate(user.id)}
                              disabled={isActioning}
                              style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#059669', color: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                              title="Activate Account"
                            >
                              {isActioning ? <Loader2 size={12} className="animate-spin" /> : <UserCheck size={12} />}
                              Activate
                            </button>
                          )}
                          <button
                            onClick={() => setResettingUser(user)}
                            disabled={isActioning}
                            style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'white', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                            title="Reset Password"
                          >
                            <KeyRound size={12} />
                            Reset PW
                          </button>
                          <button
                            onClick={() => handleForceLogout(user.id)}
                            disabled={isActioning}
                            style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #fee2e2', background: '#fef2f2', color: '#dc2626', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                            title="Force Session Logout"
                          >
                            <LogOut size={12} />
                            Logout
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RESET PASSWORD MODAL OVERLAY */}
      {resettingUser && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border-color)', width: '100%', maxWidth: '440px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Reset Password</h3>
              <button onClick={() => { setResettingUser(null); setNewPassword(''); }} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}><X size={18} /></button>
            </div>
            
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0 0 20px 0', lineHeight: 1.5 }}>
              Enter a new temporary password for <strong>{resettingUser.fullName}</strong> ({resettingUser.email}). The user's active login sessions will be immediately terminated.
            </p>

            <form onSubmit={handleResetPasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '8px' }}>New Password</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    required
                    placeholder="Min 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.9rem', outline: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={generateTempPassword}
                    style={{ padding: '0 16px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                  >
                    Generate
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => { setResettingUser(null); setNewPassword(''); }}
                  style={{ flex: 1, height: '44px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'transparent', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResetSubmitting || newPassword.length < 8}
                  style={{ flex: 1, height: '44px', borderRadius: '8px', border: 'none', background: 'var(--primary-accent)', color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  {isResetSubmitting && <Loader2 size={16} className="animate-spin" />}
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
