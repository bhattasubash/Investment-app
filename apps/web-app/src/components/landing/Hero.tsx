'use client';

import React from 'react';
import Image from 'next/image';
import { SYSTEM_CONFIG } from '../../config/system.config';
import styles from './Hero.module.css';

export const Hero: React.FC = () => {
  const handleScrollToDownload = () => {
    const element = document.getElementById('download-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLaunchWebApp = () => {
    window.location.href = '/login';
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
            Invest from just ${SYSTEM_CONFIG.minInvestment}. Our expert traders manage your money across stocks, gold, and forex while you track your growth anytime.
          </p>
          <div className={styles.actions}>
            <button
              onClick={handleScrollToDownload}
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
