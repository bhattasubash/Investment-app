'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import styles from './ProfilePage.module.css';
import {
  Upload,
  CheckCircle,
  Settings,
  Mail,
  Phone,
  FileText,
  Shield,
  Key,
  AlertCircle,
  ChevronRight,
  Loader2,
  Lock,
  XCircle,
  Copy,
  Check
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../lib/api';
import { updateProfileSchema, changePasswordSchema } from '@investment-platform/shared-validators';

export default function ProfilePage() {
  const { user, refreshProfile, logout } = useAuth();

  // Personal Info Edit States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Password Change States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState({ error: '', success: '' });

  // 2FA TOTP States
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);
  const [isDisabling2FAModalOpen, setIsDisabling2FAModalOpen] = useState(false);
  const [totpSetupData, setTotpSetupData] = useState<{ tempSecret: string; otpauthUrl: string } | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [copiedRecovery, setCopiedRecovery] = useState(false);
  const [is2FASubmitting, setIs2FASubmitting] = useState(false);
  const [totpError, setTotpError] = useState('');

  // General Notification States
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  // Initialize fields once user profile is loaded
  useEffect(() => {
    if (user) {
      setEditName(user.fullName);
      setEditPhone(user.phone);
    }
  }, [user]);

  const showSuccessMessage = (msg: string) => {
    setFeedback({ error: '', success: msg });
    setTimeout(() => setFeedback({ error: '', success: '' }), 5000);
  };

  const showErrorMessage = (msg: string) => {
    setFeedback({ error: msg, success: '' });
    setTimeout(() => setFeedback({ error: '', success: '' }), 5000);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setFeedback({ error: '', success: '' });

    const payload = { fullName: editName, phone: editPhone };
    const parsed = updateProfileSchema.safeParse(payload);
    if (!parsed.success) {
      showErrorMessage(parsed.error.errors[0].message);
      setIsSaving(false);
      return;
    }

    try {
      await api.put('/user/profile', payload);
      await refreshProfile();
      setIsEditing(false);
      showSuccessMessage('Profile details updated successfully!');
    } catch (err: any) {
      showErrorMessage(err.message || 'Failed to update profile details.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (user) {
      setEditName(user.fullName);
      setEditPhone(user.phone);
    }
    setIsEditing(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsChangingPassword(true);
    setPasswordFeedback({ error: '', success: '' });

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ error: 'Passwords do not match', success: '' });
      setIsChangingPassword(false);
      return;
    }

    const payload = { currentPassword, newPassword, confirmPassword };
    const parsed = changePasswordSchema.safeParse(payload);
    if (!parsed.success) {
      setPasswordFeedback({ error: parsed.error.errors[0].message, success: '' });
      setIsChangingPassword(false);
      return;
    }

    try {
      await api.put('/user/password', payload);
      setPasswordFeedback({ error: '', success: 'Password changed successfully! Logging out...' });
      setTimeout(async () => {
        await logout();
      }, 2500);
    } catch (err: any) {
      setPasswordFeedback({ error: err.message || 'Failed to update password.', success: '' });
      setIsChangingPassword(false);
    }
  };

  // Google Authenticator Setup
  const handleInitiate2FA = async () => {
    setTotpError('');
    setVerificationCode('');
    setIs2FAModalOpen(true);
    try {
      const data = await api.post<{ tempSecret: string; otpauthUrl: string }>('/user/2fa/setup');
      setTotpSetupData(data);
    } catch (err: any) {
      setTotpError(err.message || 'Failed to initiate 2FA setup.');
    }
  };

  const handleVerify2FA = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setTotpError('Please enter a valid 6-digit code.');
      return;
    }
    setIs2FASubmitting(true);
    setTotpError('');
    try {
      const data = await api.post<{ recoveryCodes: string[] }>('/user/2fa/verify', {
        code: verificationCode,
      });
      setRecoveryCodes(data.recoveryCodes);
      await refreshProfile();
    } catch (err: any) {
      setTotpError(err.message || 'Verification failed. Please try again.');
    } finally {
      setIs2FASubmitting(false);
    }
  };

  const handleClose2FAModal = () => {
    setIs2FAModalOpen(false);
    setTotpSetupData(null);
    setRecoveryCodes([]);
    setVerificationCode('');
    setTotpError('');
  };

  const handleInitiateDisable2FA = () => {
    setTotpError('');
    setDisableCode('');
    setIsDisabling2FAModalOpen(true);
  };

  const handleDisable2FA = async () => {
    if (!disableCode || disableCode.length !== 6) {
      setTotpError('Please enter a valid 6-digit code.');
      return;
    }
    setIs2FASubmitting(true);
    setTotpError('');
    try {
      await api.post('/user/2fa/disable', { code: disableCode });
      setIsDisabling2FAModalOpen(false);
      showSuccessMessage('2FA deactivated successfully.');
      await refreshProfile();
    } catch (err: any) {
      setTotpError(err.message || 'Failed to deactivate 2FA.');
    } finally {
      setIs2FASubmitting(false);
    }
  };

  const handleCopyRecoveryCodes = () => {
    navigator.clipboard.writeText(recoveryCodes.join('\n'));
    setCopiedRecovery(true);
    setTimeout(() => setCopiedRecovery(false), 2000);
  };

  if (!user) {
    return (
      <DashboardLayout title="My Profile">
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
          <Loader2 size={36} className="animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Profile">
      <div className={styles.container}>
        {/* Global Feedback Banner */}
        {feedback.success && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            <span>{feedback.success}</span>
          </div>
        )}

        {feedback.error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{feedback.error}</span>
          </div>
        )}

        <div className={styles.grid}>
          {/* Left Column: Profile Card & MFA Banner */}
          <div className={styles.leftCol}>
            <div className={styles.profileCard}>
              <div className={styles.avatarWrapper}>
                <div className={styles.avatar}>
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXu04pgYQRk3BFp6NP75AXBbCA9x2crJq2VyDPG82MT_Ggt3NQOZnA53HzBtLYOe27FFy8LS8zScjlD-flleqYDfGjOKfxVgtlWnC5UEbzgt99U7BTi8FuS8Mz9o7Zyc_1HDIkjU_1a9VhoWywJDTu_Pb5J3ECbfNNILvYL1zwKyjqlPS7OmtcBZ5ShGVoGYPUbV_mShr6q-sTxx6msF9OsVfNM9MKfnC8Tb18to4yAgd-k6h71VEElxU4cKuXZOG622g"
                    alt="User Portrait"
                    fill
                    sizes="128px"
                    className={styles.avatarImg}
                  />
                </div>
                <div className={styles.activeBadge}></div>
              </div>

              <div className={styles.profileMeta}>
                <p className={styles.metaLabel}>Client Account Status</p>
                <p className={styles.metaValue} style={{ color: user.accountStatus === 'ACTIVE' ? 'var(--color-success)' : 'var(--color-error)', fontWeight: 700 }}>
                  {user.accountStatus}
                </p>
                <h3 className={styles.userName}>{user.fullName}</h3>
                <p className={styles.clientId}>Rank Level: {user.currentRank}</p>
              </div>

              <button className={styles.uploadBtn} disabled>
                <Upload size={16} className={styles.buttonIcon} style={{ marginRight: '8px' }} />
                Rank Tier Verified
              </button>
            </div>

            {/* MFA Notification Banner */}
            <div className={styles.securityBanner}>
              <div className={styles.bannerContent}>
                <p className={styles.bannerTitle}>Google Authenticator 2FA</p>
                <p className={styles.bannerDesc}>
                  Secure your withdrawals and configurations with real-time dynamic codes.
                </p>
                {user.totpEnabled ? (
                  <button className={styles.bannerBtn} style={{ background: '#ef4444', color: '#ffffff' }} onClick={handleInitiateDisable2FA}>
                    Deactivate 2FA
                  </button>
                ) : (
                  <button className={styles.bannerBtn} onClick={handleInitiate2FA}>Configure 2FA</button>
                )}
              </div>
              <div className={styles.bannerWatermark}>
                <Shield size={64} style={{ opacity: 0.1, color: '#ffffff' }} />
              </div>
            </div>
          </div>

          {/* Right Column: Edit Details Card & Security Settings */}
          <div className={styles.rightCol} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className={styles.detailsCard}>
              <div className={styles.detailsHeader}>
                <div>
                  <h3 className={styles.detailsTitle}>Profile Details</h3>
                  <p className={styles.detailsDesc}>
                    Manage your personal information and contact settings.
                  </p>
                </div>
                {!isEditing && (
                  <button className={styles.securitySettingsBtn} onClick={() => setIsEditing(true)}>
                    <Settings size={14} className={styles.buttonIcon} style={{ marginRight: '6px' }} />
                    Edit Details
                  </button>
                )}
              </div>

              {/* Rows List */}
              <div className={styles.rowsList}>
                {/* Email Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <Mail size={16} />
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Email Address</p>
                      <p className={styles.rowValue}>{user.email}</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <div className={styles.badgeSuccess}>
                      <CheckCircle size={12} className={styles.smallIcon} style={{ marginRight: '4px' }} />
                      <span>Verified</span>
                    </div>
                  </div>
                </div>

                {/* Name Row (Editable) */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <FileText size={16} />
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <p className={styles.rowLabel}>Full Legal Name</p>
                      {isEditing ? (
                        <input
                          type="text"
                          className={styles.rowInput}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          style={{ border: '1px solid var(--color-divider)', borderRadius: '12px', padding: '10px 16px', fontSize: '0.9rem', width: '100%', marginTop: '8px', outline: 'none', backgroundColor: 'var(--color-background-secondary)' }}
                        />
                      ) : (
                        <p className={styles.rowValue}>{user.fullName}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Phone Row (Editable) */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <Phone size={16} />
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <p className={styles.rowLabel}>Phone Number</p>
                      {isEditing ? (
                        <input
                          type="text"
                          className={styles.rowInput}
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          style={{ border: '1px solid var(--color-divider)', borderRadius: '12px', padding: '10px 16px', fontSize: '0.9rem', width: '100%', marginTop: '8px', outline: 'none', backgroundColor: 'var(--color-background-secondary)' }}
                        />
                      ) : (
                        <p className={styles.rowValue}>{user.phone}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Referral Code Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <ChevronRight size={16} />
                    </div>
                    <div>
                      <p className={styles.rowLabel}>My Referral Code</p>
                      <p className={styles.rowValue} style={{ letterSpacing: '0.05em', fontWeight: 700 }}>
                        {user.referralCode}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className={styles.detailsActions} style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                  <button className={styles.discardBtn} onClick={handleDiscard} disabled={isSaving} style={{ padding: '10px 20px', border: '1px solid var(--color-divider)', borderRadius: '12px', background: 'transparent', color: 'var(--color-text-secondary)', cursor: 'pointer', fontWeight: 600 }}>
                    Discard Changes
                  </button>
                  <button className={styles.saveBtn} onClick={handleSaveProfile} disabled={isSaving} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 20px', borderRadius: '12px', border: 'none', background: '#000000', color: '#ffffff', cursor: 'pointer', fontWeight: 600 }}>
                    {isSaving ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>Save Profile</span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Change Password Card */}
            <div className={styles.detailsCard}>
              <h3 className={styles.detailsTitle}>Change Password</h3>
              <p className={styles.detailsDesc} style={{ marginBottom: '20px' }}>
                Set a secure password. Changing your password invalidates all current device sessions.
              </p>

              {passwordFeedback.success && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
                  <CheckCircle size={18} style={{ flexShrink: 0 }} />
                  <span>{passwordFeedback.success}</span>
                </div>
              )}

              {passwordFeedback.error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <span>{passwordFeedback.error}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    placeholder="Current Password"
                    className={styles.input}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    disabled={isChangingPassword}
                    style={{ width: '100%', height: '52px', padding: '0 24px', background: 'var(--color-background-secondary)', borderRadius: '18px', border: '1.5px solid transparent', outline: 'none' }}
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    placeholder="New Password"
                    className={styles.input}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={isChangingPassword}
                    style={{ width: '100%', height: '52px', padding: '0 24px', background: 'var(--color-background-secondary)', borderRadius: '18px', border: '1.5px solid transparent', outline: 'none' }}
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    placeholder="Confirm New Password"
                    className={styles.input}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={isChangingPassword}
                    style={{ width: '100%', height: '52px', padding: '0 24px', background: 'var(--color-background-secondary)', borderRadius: '18px', border: '1.5px solid transparent', outline: 'none' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                  <button type="submit" className={styles.saveBtn} disabled={isChangingPassword} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '12px 24px', borderRadius: '12px', border: 'none', background: '#000000', color: '#ffffff', cursor: 'pointer', fontWeight: 600 }}>
                    {isChangingPassword ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <Key size={16} />
                        <span>Update Password</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* 2FA SETUP MODAL OVERLAY */}
      {is2FAModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: '20px' }}>
          <div style={{ backgroundColor: 'var(--color-background-primary)', width: '100%', maxWidth: '480px', borderRadius: '24px', padding: '32px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid var(--color-divider)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Configure 2FA</h3>
              <button onClick={handleClose2FAModal} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                <XCircle size={24} />
              </button>
            </div>

            {totpError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '8px', fontSize: '0.85rem' }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{totpError}</span>
              </div>
            )}

            {recoveryCodes.length > 0 ? (
              // STEP 2: Show Recovery Codes
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', backgroundColor: '#ecfdf5', color: '#059669', borderRadius: '8px', fontSize: '0.85rem' }}>
                  <CheckCircle size={16} />
                  <span>2FA Enabled Successfully!</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  Store these 10 recovery codes in a secure location. You can use these back-up codes to bypass 2FA if you lose access to your device. Each code can only be used once.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '16px', background: 'var(--color-background-secondary)', borderRadius: '12px', fontFamily: 'monospace', fontSize: '0.9rem', textAlign: 'center', letterSpacing: '0.05em' }}>
                  {recoveryCodes.map((code) => (
                    <div key={code} style={{ padding: '4px 0' }}>{code}</div>
                  ))}
                </div>
                <button onClick={handleCopyRecoveryCodes} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', height: '48px', borderRadius: '12px', border: '1px solid var(--color-divider)', background: 'transparent', cursor: 'pointer', fontWeight: 600 }}>
                  {copiedRecovery ? (
                    <>
                      <Check size={18} style={{ color: '#059669' }} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={18} />
                      <span>Copy Recovery Codes</span>
                    </>
                  )}
                </button>
                <button onClick={handleClose2FAModal} style={{ width: '100%', height: '48px', borderRadius: '12px', border: 'none', background: '#000000', color: '#ffffff', cursor: 'pointer', fontWeight: 700 }}>
                  Done & Close
                </button>
              </div>
            ) : totpSetupData ? (
              // STEP 1: Show QR and Setup Form
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-secondary)', textAlign: 'center', lineHeight: 1.5 }}>
                  Scan this QR code using Google Authenticator or another TOTP compatible app.
                </p>

                <div style={{ padding: '12px', backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid var(--color-divider)', width: '224px', height: '224px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Image
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(totpSetupData.otpauthUrl)}`}
                    alt="2FA Setup QR Code"
                    width={200}
                    height={200}
                  />
                </div>

                <div style={{ width: '100%' }}>
                  <p style={{ margin: '0 0 6px', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                    Setup Key (Manual entry)
                  </p>
                  <code style={{ display: 'block', padding: '10px 14px', background: 'var(--color-background-secondary)', borderRadius: '8px', fontSize: '0.85rem', textAlign: 'center', wordBreak: 'break-all' }}>
                    {totpSetupData.tempSecret}
                  </code>
                </div>

                <div style={{ width: '100%' }}>
                  <p style={{ margin: '0 0 6px', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                    6-Digit Verification Code
                  </p>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="000000"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/[^\d]/g, ''))}
                    style={{ width: '100%', height: '48px', borderRadius: '12px', border: '1.5px solid var(--color-divider)', outline: 'none', padding: '0 16px', textAlign: 'center', fontSize: '1.1rem', letterSpacing: '0.3em', fontWeight: 700 }}
                  />
                </div>

                <button onClick={handleVerify2FA} disabled={is2FASubmitting} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', height: '48px', borderRadius: '12px', border: 'none', background: '#000000', color: '#ffffff', cursor: 'pointer', fontWeight: 700 }}>
                  {is2FASubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify & Activate</span>
                  )}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '24px' }}>
                <Loader2 size={24} className="animate-spin" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2FA DISABLE MODAL OVERLAY */}
      {isDisabling2FAModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: '20px' }}>
          <div style={{ backgroundColor: 'var(--color-background-primary)', width: '100%', maxWidth: '440px', borderRadius: '24px', padding: '32px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid var(--color-divider)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#ef4444' }}>Deactivate 2FA</h3>
              <button onClick={() => setIsDisabling2FAModalOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                <XCircle size={24} />
              </button>
            </div>

            {totpError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: '8px', fontSize: '0.85rem' }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{totpError}</span>
              </div>
            )}

            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
              To deactivate Multi-Factor Authentication, please enter the current 6-digit verification code from your Google Authenticator app.
            </p>

            <div>
              <p style={{ margin: '0 0 6px', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                6-Digit Verification Code
              </p>
              <input
                type="text"
                maxLength={6}
                placeholder="000000"
                value={disableCode}
                onChange={(e) => setDisableCode(e.target.value.replace(/[^\d]/g, ''))}
                style={{ width: '100%', height: '48px', borderRadius: '12px', border: '1.5px solid var(--color-divider)', outline: 'none', padding: '0 16px', textAlign: 'center', fontSize: '1.1rem', letterSpacing: '0.3em', fontWeight: 700 }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button onClick={() => setIsDisabling2FAModalOpen(false)} disabled={is2FASubmitting} style={{ flex: 1, height: '48px', borderRadius: '12px', border: '1px solid var(--color-divider)', background: 'transparent', cursor: 'pointer', fontWeight: 600 }}>
                Cancel
              </button>
              <button onClick={handleDisable2FA} disabled={is2FASubmitting} style={{ flex: 1, height: '48px', borderRadius: '12px', border: 'none', background: '#ef4444', color: '#ffffff', cursor: 'pointer', fontWeight: 700 }}>
                {is2FASubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <span>Deactivate</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
