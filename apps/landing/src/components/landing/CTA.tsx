'use client';

import React from 'react';
import { Button } from '@investment-platform/ui';
import styles from './CTA.module.css';

export const CTA: React.FC = () => {
  const handleDownloadAndroid = () => {
    window.location.href = 'https://expo.dev/artifacts/eas/C63cE-VQmhTzZ-yx3NIOg3x4oEv0w3g7gC-PMyJDsEI.apk';
  };

  const handleLaunchWebApp = () => {
    window.location.href = process.env.NEXT_PUBLIC_WEB_APP_URL || 'http://localhost:3001/login';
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
