'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import styles from './KycPage.module.css';

export default function KycPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
  });

  const [documentType, setDocumentType] = useState<'ID' | 'PASSPORT' | 'LICENSE'>('ID');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleFileUploadClick = () => {
    alert('Document file upload trigger');
  };

  const handleSelfieCapture = () => {
    alert('Biometric selfie camera trigger');
  };

  const handleSelfieUpload = () => {
    alert('Selfie image upload trigger');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('KYC verification submitted successfully.');
  };

  return (
    <DashboardLayout title="Identity Verification">
      <div className={styles.container}>
        <p className={styles.introText}>
          Complete your KYC to unlock full institutional features
        </p>

        {/* STEP INDICATOR */}
        <div className={styles.stepIndicator}>
          <div className={styles.stepsRow}>
            <div className={styles.stepCircleActive}>1</div>
            <div className={styles.stepLineActive}></div>
            <div className={styles.stepCircle}>2</div>
            <div className={styles.stepLine}></div>
            <div className={styles.stepCircle}>3</div>
          </div>
          <span className={styles.stepText}>Personal Details</span>
        </div>

        {/* FORM BOX */}
        <div className={styles.card}>
          <form onSubmit={handleSubmit}>
            {/* Account Holder Information */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span className="material-symbols-outlined text-primary">person</span>
                Account Holder Information
              </h3>
              <div className={styles.grid2}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Full Legal Name</label>
                  <input
                    className={`${styles.input} ${
                      formData.fullName ? styles.inputFilled : ''
                    }`}
                    id="fullName"
                    placeholder="As it appears on ID"
                    type="text"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.label}>Phone Number</label>
                  <input
                    className={`${styles.input} ${
                      formData.phone ? styles.inputFilled : ''
                    }`}
                    id="phone"
                    placeholder="+1 (555) 000-0000"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className={`${styles.fieldGroup} ${styles.colSpan2}`}>
                  <label className={styles.label}>Email Address</label>
                  <input
                    className={`${styles.input} ${
                      formData.email ? styles.inputFilled : ''
                    }`}
                    id="email"
                    placeholder="alexander@institutional.com"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className={styles.divider}></div>

            {/* ID Verification */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span className={`material-symbols-outlined ${styles.primaryIcon}`}>badge</span>
                ID Verification
              </h3>
              <p className={styles.sectionDesc}>
                Please upload a clear scan of your National ID, Passport, or Driving License.
              </p>

              {/* Doc Selection Buttons */}
              <div className={styles.docTypeGrid}>
                <button
                  type="button"
                  onClick={() => setDocumentType('ID')}
                  className={
                    documentType === 'ID' ? styles.docBtnActive : styles.docBtn
                  }
                >
                  <span className={`material-symbols-outlined ${styles.docIcon}`}>contact_page</span>
                  <span className={styles.docBtnLabel}>National ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDocumentType('PASSPORT')}
                  className={
                    documentType === 'PASSPORT' ? styles.docBtnActive : styles.docBtn
                  }
                >
                  <span className={`material-symbols-outlined ${styles.docIcon}`}>public</span>
                  <span className={styles.docBtnLabel}>Passport</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDocumentType('LICENSE')}
                  className={
                    documentType === 'LICENSE' ? styles.docBtnActive : styles.docBtn
                  }
                >
                  <span className={`material-symbols-outlined ${styles.docIcon}`}>directions_car</span>
                  <span className={styles.docBtnLabel}>Driving License</span>
                </button>
              </div>

              {/* Drag and Drop Zone */}
              <div className={styles.uploadZone} onClick={handleFileUploadClick}>
                <span className={`material-symbols-outlined ${styles.uploadIcon}`}>
                  upload_file
                </span>
                <p className={styles.uploadMainText}>Click to upload or drag and drop</p>
                <p className={styles.uploadSubText}>
                  High-resolution PNG, JPG or PDF (Max 10MB)
                </p>
              </div>
            </div>

            <div className={styles.divider}></div>

            {/* Biometric Selfie */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span className={`material-symbols-outlined ${styles.primaryIcon}`}>face</span>
                Biometric Selfie
              </h3>
              <div className={styles.selfieLayout}>
                <div className={styles.selfieCircleWrapper}>
                  <div className={styles.selfiePlaceholder}>
                    <span className={`material-symbols-outlined ${styles.largeIcon}`}>account_circle</span>
                  </div>
                </div>
                <div className={styles.selfieTextCol}>
                  <p className={styles.selfieTitle}>Self-portrait verification</p>
                  <p className={styles.selfieDesc}>
                    Ensure your face is clearly visible without glasses or headwear. Use a neutral
                    background with good lighting.
                  </p>
                  <div className={styles.selfieBtns}>
                    <button
                      className={styles.btnCamera}
                      type="button"
                      onClick={handleSelfieCapture}
                    >
                      <span className={`material-symbols-outlined ${styles.cameraIcon}`}>photo_camera</span>
                      Take Photo
                    </button>
                    <button
                      className={styles.btnUploadImage}
                      type="button"
                      onClick={handleSelfieUpload}
                    >
                      Upload Image
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Submit Container */}
            <div className={styles.submitContainer}>
              <button type="submit" className={styles.submitBtn}>
                Submit Verification
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
