'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const [profile] = useState({
    fullName: 'Ram Kumar',
    email: 'clipsyndicate01@gmail.com',
    phone: '00976 78945461214',
    clientId: 'CU441045',
  });

  const handleUploadPhoto = () => {
    alert('Photo upload trigger');
  };

  const handleSave = () => {
    alert('Profile saved successfully.');
  };

  const handleDiscard = () => {
    alert('Changes discarded.');
  };

  return (
    <DashboardLayout title="My Profile">
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Left Column: Profile Card */}
          <div className={styles.leftCol}>
            {/* User Profile Card */}
            <div className={styles.profileCard}>
              <div className={styles.avatarWrapper}>
                <div className={styles.avatar}>
                  <Image
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCQ04pgYQRk3BFp6NP75AXBbCA9x2crJq2VyDPG82MT_Ggt3NQOZnA53HzBtLYOe27FFy8LS8zScjlD-flleqYDfGjOKfxVgtlWnC5UEbzgt99U7BTi8FuS8Mz9o7Zyc_1HDIkjU_1a9VhoWywJDTu_Pb5J3ECbfNNILvYL1zwKyjqlPS7OmtcBZ5ShGVoGYPUbV_mShr6q-sTxx6msF9OsVfNM9MKfnC8Tb18to4yAgd-k6h71VEElxU4cKuXZOG622g"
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

              <button className={styles.uploadBtn} onClick={handleUploadPhoto}>
                <span className={`material-symbols-outlined ${styles.buttonIcon}`}>upload_file</span>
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
                <button className={styles.bannerBtn}>Get Started</button>
              </div>
              <div className={styles.bannerWatermark}>
                <span className="material-symbols-outlined">verified</span>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Details Card */}
          <div className={styles.rightCol}>
            <div className={styles.detailsCard}>
              <div className={styles.detailsHeader}>
                <div>
                  <h3 className={styles.detailsTitle}>Edit Details</h3>
                  <p className={styles.detailsDesc}>
                    Manage your personal information and security preferences.
                  </p>
                </div>
                <button className={styles.securitySettingsBtn}>
                  <span className={`material-symbols-outlined ${styles.buttonIcon}`}>settings</span>
                  Security Settings
                </button>
              </div>

              {/* Rows List */}
              <div className={styles.rowsList}>
                {/* Email Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <span className="material-symbols-outlined">mail</span>
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Email Address</p>
                      <p className={styles.rowValue}>{profile.email}</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <div className={styles.badgeSuccess}>
                      <span className={`material-symbols-outlined ${styles.smallIcon}`}>check_circle</span>
                      <span>Verified</span>
                    </div>
                    <span className={`material-symbols-outlined ${styles.outlineIcon}`}>chevron_right</span>
                  </div>
                </div>

                {/* Phone Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <span className="material-symbols-outlined">call</span>
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Phone Number</p>
                      <p className={styles.rowValue}>{profile.phone}</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <span className={`material-symbols-outlined ${styles.outlineIcon}`}>chevron_right</span>
                  </div>
                </div>

                {/* Documents Row */}
                <div className={styles.rowItem} onClick={() => (window.location.href = '/kyc')}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <span className="material-symbols-outlined">article</span>
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Upload Documents</p>
                      <p className={styles.rowValue}>Government ID &amp; Address Proof</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <div className={styles.badgeDanger}>
                      <span className={`material-symbols-outlined ${styles.smallIcon}`}>priority_high</span>
                      <span>Validate</span>
                    </div>
                    <span className={`material-symbols-outlined ${styles.outlineIcon}`}>chevron_right</span>
                  </div>
                </div>

                {/* Terms Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <span className="material-symbols-outlined">shield</span>
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Terms and Conditions</p>
                      <p className={styles.rowValue}>Latest Version Signed</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <div className={styles.badgeSuccess}>
                      <span className={`material-symbols-outlined ${styles.smallIcon}`}>check_circle</span>
                      <span>Verified</span>
                    </div>
                    <span className={`material-symbols-outlined ${styles.outlineIcon}`}>chevron_right</span>
                  </div>
                </div>

                {/* MFA Row */}
                <div className={styles.rowItem}>
                  <div className={styles.rowLeft}>
                    <div className={styles.rowIconBox}>
                      <span className="material-symbols-outlined">vpn_key</span>
                    </div>
                    <div>
                      <p className={styles.rowLabel}>Multi-Factor Authentication</p>
                      <p className={styles.rowValue}>Google Authenticator / SMS</p>
                    </div>
                  </div>
                  <div className={styles.rowRight}>
                    <div className={styles.badgeWarning}>
                      <span className={`material-symbols-outlined ${styles.smallIcon}`}>sync</span>
                      <span>Pending</span>
                    </div>
                    <span className={`material-symbols-outlined ${styles.outlineIcon}`}>chevron_right</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className={styles.detailsActions}>
                <button className={styles.discardBtn} onClick={handleDiscard}>
                  Discard Changes
                </button>
                <button className={styles.saveBtn} onClick={handleSave}>
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
