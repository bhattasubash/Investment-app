'use client';

import React from 'react';
import styles from './CTA.module.css';

export const CTA: React.FC = () => {
  const handleDownloadAndroid = () => {
    // APK private private download endpoint
    window.location.href = '/assets/downloads/fundnest.apk';
  };

  const handleLaunchWebApp = () => {
    window.location.href = '/login';
  };

  return (
    <section className={styles.section} id="download-section">
      <div className={styles.container}>
        <h2 className={styles.title}>Ready to Start Growing Your Wealth?</h2>
        <div className={styles.actions}>
          <button
            onClick={handleDownloadAndroid}
            className={styles.downloadBtn}
          >
            Download for Android
          </button>
          <button
            onClick={handleLaunchWebApp}
            className={styles.launchBtn}
          >
            Launch Web App
          </button>
        </div>
      </div>
    </section>
  );
};
