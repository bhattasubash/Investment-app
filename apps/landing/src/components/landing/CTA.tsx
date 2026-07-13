'use client';

import React from 'react';
import { Button } from '@investment-platform/ui';
import styles from './CTA.module.css';

export const CTA: React.FC = () => {
  const handleDownloadAndroid = () => {
    // APK private private download endpoint
    window.location.href = '/assets/downloads/fundnest.apk';
  };

  const handleLaunchWebApp = () => {
    window.location.href = 'http://localhost:3001/login';
  };

  return (
    <section className={styles.section} id="download-section">
      <div className={styles.container}>
        <h2 className={styles.title}>Ready to Start Growing Your Wealth?</h2>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="lg"
            icon="android"
            onClick={handleDownloadAndroid}
            className={styles.downloadBtn}
          >
            Download for Android
          </Button>
          <Button
            variant="gradient"
            size="lg"
            onClick={handleLaunchWebApp}
            className={styles.launchBtn}
          >
            Launch Web App
          </Button>
        </div>
      </div>
    </section>
  );
};
