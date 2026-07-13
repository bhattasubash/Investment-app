'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@investment-platform/ui';
import styles from './Hero.module.css';

export const Hero: React.FC = () => {
  const handleScrollToDownload = () => {
    const element = document.getElementById('download-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLaunchWebApp = () => {
    window.location.href = 'http://localhost:3001/login';
  };

  return (
    <main className={styles.hero}>
      <div className={styles.container}>
        {/* Left text column */}
        <div className={styles.textContent} data-purpose="hero-text-content">
          <h1 className={styles.title}>
            Grow Your Money with Expert-Managed Investing
          </h1>
          <p className={styles.subtitle}>
            Invest from just $100. Our expert traders manage your money across stocks, gold, and forex while you track your growth anytime.
          </p>
          <div className={styles.actions}>
            <Button
              variant="gradient"
              size="lg"
              icon="android"
              onClick={handleScrollToDownload}
              className={styles.downloadBtn}
            >
              Download for Android
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleLaunchWebApp}
              className={styles.launchBtn}
            >
              Launch Web App
            </Button>
          </div>
        </div>

        {/* Right visual column */}
        <div className={styles.visualContent} data-purpose="hero-visual">
          <div className={styles.vibrantShape}></div>
          <div className={styles.phoneMockup}>
            <div className={styles.phoneScreen}>
              <Image
                src="/assets/images/app_screenshot.png"
                alt="FUNDNEST App Screenshot"
                fill
                sizes="(max-width: 768px) 300px, 340px"
                className={styles.phoneImage}
                priority
              />
              <div className={styles.phoneNotch}></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
