'use client';

import React, { useState } from 'react';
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
  RefreshCw
} from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    fullName: 'Ram Kumar',
    email: 'clipsyndicate01@gmail.com',
    phone: '00976 78945461214',
    clientId: 'CU441045',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile.fullName);
  const [editPhone, setEditPhone] = useState(profile.phone);

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [photoMessage, setPhotoMessage] = useState('');

  const handleUploadPhoto = () => {
    setPhotoMessage('Profile photo updated successfully!');
    setTimeout(() => setPhotoMessage(''), 3000);
  };

  const handleSave = () => {
    setIsSaving(true);
    setFeedback('');
    setTimeout(() => {
      setProfile((prev) => ({
        ...prev,
        fullName: editName,
        phone: editPhone,
      }));
      setIsSaving(false);
      setIsEditing(false);
      setFeedback('Profile details saved successfully!');
      setTimeout(() => setFeedback(''), 3000);
    }, 1200);
  };

  const handleDiscard = () => {
    setEditName(profile.fullName);
    setEditPhone(profile.phone);
    setIsEditing(false);
    setFeedback('Changes discarded.');
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <DashboardLayout title="My Profile">
      <div className={styles.container}>
        {/* Global Feedback Banner */}
        {feedback && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            <span>{feedback}</span>
          </div>
        )}

        {photoMessage && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            <span>{photoMessage}</span>
          </div>
        )}

        <div className={styles.grid}>
          {/* Left Column: Profile Card */}
          <div className={styles.leftCol}>
            {/* User Profile Card */}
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
                <p className={styles.metaLabel}>Logged in as</p>
                <p className={styles.metaValue}>{profile.email}</p>
                <h3 className={styles.userName}>{profile.fullName}</h3>
                <p className={styles.clientId}>{profile.clientId}</p>
              </div>

              <button className={styles.uploadBtn} onClick={handleUploadPhoto} disabled={isSaving}>
                <Upload size={16} className={styles.buttonIcon} style={{ marginRight: '8px' }} />
                Upload your Photo
              </button>
            </div>

            {/* MFA Notification Banner */}
            <div className={styles.securityBanner}>
              <div className={styles.bannerContent}>
                <p className={styles.bannerTitle}>Secure Your Account</p>
                <p className={styles.bannerDesc}>
                  Enhance your protection with Advanced Multi-Factor Authentication.
                </p>
                <button className={styles.bannerBtn} onClick={() => window.location.href = '/withdraw'}>Get Started</button>
              </div>
              <div className={styles.bannerWatermark}>
                <Shield size={64} style={{ opacity: 0.1, color: '#ffffff' }} />
              </div>
            </div>
          </div>

          {/* Right Column: Edit Details Card */}
          <div className={styles.rightCol}>
            <div className={styles.detailsCard}>
              <div className={styles.detailsHeader}>
                <div>
                  <h3 className={styles.detailsTitle}>Profile Details</h3>
                  <p className={styles.detailsDesc}>
                    Manage your personal information and security preferences.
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
                      <p className={styles.rowValue}>{profile.email}</p>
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
                          style={{ border: '1px solid var(--color-divider)', borderRadius: '4px', padding: '4px 8px', fontSize: '0.9rem', width: '100%', marginTop: '4px', outline: 'none' }}
                        />
                      ) : (
                        <p className={styles.rowValue}>{profile.fullName}</p>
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
                          style={{ border: '1px solid var(--color-divider)', borderRadius: '4px', padding: '4px 8px', fontSize: '0.9rem', width: '100%', marginTop: '4px', outline: 'none' }}
                        />
                      ) : (
                        <p className={styles.rowValue}>{profile.phone}</p>
                      )}
                    </div>
                  </div>
                </div>


                {/* Terms Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <Shield size={16} />
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Terms and Conditions</p>
                      <p className={styles.rowValue}>Latest Version Signed</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <div className={styles.badgeSuccess}>
                      <CheckCircle size={12} className={styles.smallIcon} style={{ marginRight: '4px' }} />
                      <span>Verified</span>
                    </div>
                    <ChevronRight size={16} className={styles.outlineIcon} />
                  </div>
                </div>

                {/* MFA Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <Key size={16} />
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Multi-Factor Authentication</p>
                      <p className={styles.rowValue}>Google Authenticator / SMS</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <div className={styles.badgeWarning} style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#fffbeb', color: '#d97706', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>
                      <RefreshCw size={12} className="animate-spin" />
                      <span>Pending</span>
                    </div>
                    <ChevronRight size={16} className={styles.outlineIcon} />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className={styles.detailsActions}>
                  <button className={styles.discardBtn} onClick={handleDiscard} disabled={isSaving}>
                    Discard Changes
                  </button>
                  <button className={styles.saveBtn} onClick={handleSave} disabled={isSaving} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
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
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
