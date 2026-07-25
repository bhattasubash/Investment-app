'use client';

import React, { useState } from 'react';
import { Megaphone, Send, CheckCircle2, AlertCircle, Loader2, Upload, DollarSign, Eye, XCircle, ShieldCheck } from 'lucide-react';
import { api } from '../../../lib/api';

export default function AnnouncementsPage() {
  // Announcement Broadcast State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState('');
  const [broadcastError, setBroadcastError] = useState('');

  // Bulk Wallet Update State
  const [bulkInput, setBulkInput] = useState('');
  const [previewData, setPreviewData] = useState<any>(null);
  const [previewing, setPreviewing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [bulkSuccess, setBulkSuccess] = useState('');
  const [bulkError, setBulkError] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setBulkInput(content);
        setPreviewData(null);
        setBulkSuccess('');
        setBulkError('');
      }
    };
    reader.readAsText(file);
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setBroadcastError('Please enter both title and announcement body text.');
      return;
    }

    setBroadcasting(true);
    setBroadcastSuccess('');
    setBroadcastError('');

    try {
      const res = await api.post<any>('/admin/announcements/broadcast', {
        title: title.trim(),
        message: message.trim(),
      });

      setBroadcastSuccess(res.message || 'Announcement broadcasted successfully to all active users!');
      setTitle('');
      setMessage('');
    } catch (err: any) {
      setBroadcastError(err.message || 'Failed to broadcast announcement.');
    } finally {
      setBroadcasting(false);
    }
  };

  const handlePreviewBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError('');
    setBulkSuccess('');
    setPreviewData(null);

    if (!bulkInput.trim()) {
      setBulkError('Please select a CSV file or enter CSV data lines.');
      return;
    }

    setPreviewing(true);
    try {
      const res = await api.post<any>('/admin/investments/bulk-preview', {
        rawCsv: bulkInput.trim(),
      });
      setPreviewData(res.data);
    } catch (err: any) {
      setBulkError(err.message || 'Failed to generate batch preview.');
    } finally {
      setPreviewing(false);
    }
  };

  const handleConfirmBatch = async () => {
    if (!previewData?.previewToken) {
      setBulkError('No active preview token found. Please re-preview the batch.');
      return;
    }

    setConfirming(true);
    setBulkError('');
    setBulkSuccess('');

    try {
      const res = await api.post<any>('/admin/investments/bulk-confirm', {
        previewToken: previewData.previewToken,
      });

      setBulkSuccess(res.message || `Batch update executed successfully! ${res.data?.successCount} user wallets credited.`);
      setPreviewData(null);
      setBulkInput('');
    } catch (err: any) {
      setBulkError(err.message || 'Failed to confirm bulk wallet updates.');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div style={{ padding: '32px', maxWidth: '1300px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#f8fafc', marginBottom: '8px' }}>
          Announcements & Bulk Wallet Tools
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Broadcast push notifications & emails to investors, or upload CSV files for safe 2-step batch wallet updates.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(550px, 1fr))', gap: '32px' }}>
        {/* Announcement Broadcast Card */}
        <div style={{ background: '#1e293b', borderRadius: '16px', border: '1px solid #334155', padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Megaphone size={22} color="#6366f1" />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                Broadcast System Announcement
              </h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
                Sends Expo Push Notifications to mobile devices & email alerts to active users.
              </p>
            </div>
          </div>

          {broadcastSuccess && (
            <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} />
              <span>{broadcastSuccess}</span>
            </div>
          )}

          {broadcastError && (
            <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} />
              <span>{broadcastError}</span>
            </div>
          )}

          <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                Announcement Subject / Title
              </label>
              <input
                type="text"
                placeholder="e.g. Scheduled System Maintenance Notice"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', fontSize: '14px', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                Message Body (Delivered via Push Notification & Email)
              </label>
              <textarea
                rows={5}
                placeholder="Write announcement details..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', fontSize: '14px', outline: 'none', resize: 'vertical' }}
              />
            </div>

            <button
              type="submit"
              disabled={broadcasting}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '12px', borderRadius: '8px', background: '#6366f1', color: '#ffffff', fontWeight: 600, border: 'none', cursor: 'pointer' }}
            >
              {broadcasting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Sending Broadcast...</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>Broadcast to All Users</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Bulk Wallet Update Card (2-Step Safety Workflow) */}
        <div style={{ background: '#1e293b', borderRadius: '16px', border: '1px solid #334155', padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={22} color="#10b981" />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                Bulk Wallet Adjustment (2-Step Preview & Safety Confirm)
              </h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
                Upload a CSV/Excel file or paste data. Changes are previewed before applying (FR-INV-ADM-004).
              </p>
            </div>
          </div>

          {bulkSuccess && (
            <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#34d399', fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} />
              <span>{bulkSuccess}</span>
            </div>
          )}

          {bulkError && (
            <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={18} />
              <span>{bulkError}</span>
            </div>
          )}

          {!previewData ? (
            <form onSubmit={handlePreviewBatch} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                  Upload CSV File or Paste Data (Format: email, amount, description)
                </label>
                <div style={{ marginBottom: '12px' }}>
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileUpload}
                    style={{ fontSize: '13px', color: '#cbd5e1' }}
                  />
                </div>
                <textarea
                  rows={6}
                  placeholder="user1@example.com, 500, Bonus credit&#10;user2@example.com, 250, Correction credit"
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', background: '#0f172a', border: '1px solid #334155', color: '#f8fafc', fontFamily: 'monospace', fontSize: '13px', outline: 'none', resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                disabled={previewing}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '12px', borderRadius: '8px', background: '#3b82f6', color: '#ffffff', fontWeight: 600, border: 'none', cursor: 'pointer' }}
              >
                {previewing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Parsing & Generating Safety Preview...</span>
                  </>
                ) : (
                  <>
                    <Eye size={18} />
                    <span>Preview File Batch (Step 1 of 2)</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Safety Preview Panel */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ background: '#0f172a', borderRadius: '12px', padding: '16px', border: '1px solid #334155' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#60a5fa', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={18} /> Batch Safety Preview Summary
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', textAlign: 'center' }}>
                  <div style={{ background: '#1e293b', padding: '10px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>TOTAL ROWS</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>{previewData.summary.totalRows}</div>
                  </div>
                  <div style={{ background: '#1e293b', padding: '10px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>VALID ROWS</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#34d399' }}>{previewData.summary.validCount}</div>
                  </div>
                  <div style={{ background: '#1e293b', padding: '10px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>INVALID ROWS</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#f87171' }}>{previewData.summary.invalidCount}</div>
                  </div>
                  <div style={{ background: '#1e293b', padding: '10px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>TOTAL CREDIT</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#fbbf24' }}>${previewData.summary.totalAmountToCredit}</div>
                  </div>
                </div>
              </div>

              {/* Valid Rows Table */}
              {previewData.validRows.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 600, color: '#34d399', marginBottom: '8px' }}>
                    Valid Rows Ready for Confirmation ({previewData.validRows.length})
                  </h4>
                  <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #334155', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left', color: '#cbd5e1' }}>
                      <thead style={{ background: '#0f172a', color: '#94a3b8' }}>
                        <tr>
                          <th style={{ padding: '8px 12px' }}>#</th>
                          <th style={{ padding: '8px 12px' }}>User Email</th>
                          <th style={{ padding: '8px 12px' }}>Current Bal</th>
                          <th style={{ padding: '8px 12px' }}>Credit</th>
                          <th style={{ padding: '8px 12px' }}>New Bal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewData.validRows.map((row: any) => (
                          <tr key={row.rowNumber} style={{ borderTop: '1px solid #334155' }}>
                            <td style={{ padding: '8px 12px' }}>{row.rowNumber}</td>
                            <td style={{ padding: '8px 12px' }}>{row.email}</td>
                            <td style={{ padding: '8px 12px' }}>${row.currentBalance}</td>
                            <td style={{ padding: '8px 12px', color: '#34d399', fontWeight: 600 }}>+${row.amount}</td>
                            <td style={{ padding: '8px 12px', fontWeight: 600 }}>${row.newBalance}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Invalid Rows Table */}
              {previewData.invalidRows.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 600, color: '#f87171', marginBottom: '8px' }}>
                    Invalid Rows Excluded from Processing ({previewData.invalidRows.length})
                  </h4>
                  <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.05)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left', color: '#cbd5e1' }}>
                      <thead style={{ background: '#0f172a', color: '#f87171' }}>
                        <tr>
                          <th style={{ padding: '8px 12px' }}>#</th>
                          <th style={{ padding: '8px 12px' }}>Identifier</th>
                          <th style={{ padding: '8px 12px' }}>Reason</th>
                        </tr>
                      </thead>
                      <tbody>
                        {previewData.invalidRows.map((row: any) => (
                          <tr key={row.rowNumber} style={{ borderTop: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            <td style={{ padding: '8px 12px' }}>{row.rowNumber}</td>
                            <td style={{ padding: '8px 12px' }}>{row.identifier}</td>
                            <td style={{ padding: '8px 12px', color: '#f87171' }}>{row.reason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  type="button"
                  onClick={() => setPreviewData(null)}
                  style={{ flex: 1, padding: '12px', borderRadius: '8px', background: '#334155', color: '#cbd5e1', fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <XCircle size={18} />
                  <span>Cancel Batch</span>
                </button>

                <button
                  type="button"
                  disabled={confirming || previewData.summary.validCount === 0}
                  onClick={handleConfirmBatch}
                  style={{ flex: 2, padding: '12px', borderRadius: '8px', background: '#10b981', color: '#ffffff', fontWeight: 600, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  {confirming ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Executing Transactional Balance Credits...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} />
                      <span>Confirm & Credit {previewData.summary.validCount} Valid Wallets (Step 2 of 2)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
