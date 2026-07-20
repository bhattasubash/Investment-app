'use client';

import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Search,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { api } from '@/lib/api';

interface AuditLogEntry {
  id: string;
  eventType: string;
  userId: string | null;
  adminId: string | null;
  description: string;
  ipAddress: string | null;
  device: string | null;
  result: 'SUCCESS' | 'FAILURE';
  remarks: string | null;
  createdAt: string;
  admin: { name: string; email: string };
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLogs = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await api.get<AuditLogEntry[]>('/audit');
      setLogs(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load audit logs. Ensure you have SUPER_ADMIN privileges.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  const filtered = logs.filter(log => {
    const eventTypeStr = log.eventType || '';
    const adminName = log.admin?.name || '';
    const description = log.description || '';
    const ipAddressStr = log.ipAddress || '';
    const resultStr = log.result || '';
    return (
      searchQuery === '' ||
      eventTypeStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      adminName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ipAddressStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resultStr.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const actionColor = (action: string | undefined | null) => {
    const act = action || '';
    if (act.toLowerCase().includes('approve') || act.toLowerCase().includes('activate')) return '#059669';
    if (act.toLowerCase().includes('reject') || act.toLowerCase().includes('suspend')) return '#dc2626';
    if (act.toLowerCase().includes('login') || act.toLowerCase().includes('logout')) return '#6366f1';
    return '#d97706';
  };

  return (
    <div className="content-container">
      {/* Page Header */}
      <section className="welcome-header">
        <div>
          <h1 className="welcome-title">Security Audit Log</h1>
          <p className="welcome-desc">Immutable, append-only record of all administrative actions performed on the platform. Read-only access — SUPER_ADMIN only.</p>
        </div>
        <button
          onClick={fetchLogs}
          disabled={isLoading}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'white', cursor: 'pointer', fontSize: '0.875rem' }}
        >
          <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </section>

      {/* Access Denied / Error */}
      {errorMsg && (
        <div style={{ padding: '20px 24px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '12px', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck size={20} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search Bar */}
      {!errorMsg && (
        <div className="card" style={{ padding: '16px 24px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px 14px', background: 'var(--bg-secondary)', maxWidth: '460px' }}>
            <Search size={16} style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search by action, admin, entity, or description..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '0.875rem', width: '100%' }}
            />
          </div>
        </div>
      )}

      {/* Audit Log Table */}
      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
            <Loader2 size={22} className="animate-spin" />
            <span>Loading audit records...</span>
          </div>
        ) : !errorMsg && filtered.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {searchQuery ? 'No audit entries match your search.' : 'No audit log entries recorded yet.'}
          </p>
        ) : !errorMsg ? (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Administrator</th>
                  <th>Action</th>
                  <th>Result</th>
                  <th>IP Address</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(log => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                      <div>{new Date(log.createdAt).toLocaleDateString()}</div>
                      <div>{new Date(log.createdAt).toLocaleTimeString()}</div>
                    </td>
                    <td>
                      <div className="table-user">
                        <span className="user-avatar" style={{ width: '28px', height: '28px', fontSize: '0.7rem' }}>
                          {log.admin.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                        </span>
                        <div>
                          <div className="user-name" style={{ fontSize: '0.85rem' }}>{log.admin.name}</div>
                          <div className="user-id" style={{ fontSize: '0.75rem' }}>{log.admin.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        background: `${actionColor(log.eventType)}20`,
                        color: actionColor(log.eventType),
                        fontFamily: 'monospace',
                      }}>
                        {log.eventType}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem',
                        fontWeight: 600,
                        background: log.result === 'SUCCESS' ? 'rgba(5, 150, 105, 0.1)' : 'rgba(220, 38, 38, 0.1)',
                        color: log.result === 'SUCCESS' ? '#059669' : '#dc2626',
                      }}>
                        {log.result}
                      </span>
                    </td>
                    <td>
                      <code style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {log.ipAddress || 'N/A'}
                      </code>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      title={log.description}>
                      {log.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}
