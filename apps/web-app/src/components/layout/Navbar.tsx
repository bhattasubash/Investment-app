'use client';

import React from 'react';
import Image from 'next/image';
import styles from './Navbar.module.css';

export const Navbar: React.FC = () => {
  const handleScrollToDownload = () => {
    const element = document.getElementById('download-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDownloadAndroid = () => {
    window.location.href = 'https://expo.dev/artifacts/eas/_JU-G2MYoxAXysdkoSGM1Ws7tLAcrWA_HWn5FW_3o5M.apk';
  };

  const handleLaunchWebApp = () => {
    window.location.href = '/login';
  };

  return (
    <nav className={styles.navbar} data-purpose="main-navigation">
      <div className={styles.container}>
        {/* Logo Container */}
        <div className={styles.logoContainer} data-purpose="logo-container">
          <Image
            src="/assets/images/logo.png"
            alt="FUNDNEST Logo"
            width={32}
            height={32}
            className={styles.logoImage}
            priority
          />
          <span className={styles.brandName}>FUNDNEST</span>
        </div>

        {/* Right Actions */}
        <div className={styles.actions}>
          <button
            className={styles.loginButton}
            onClick={handleLaunchWebApp}
          >
            Login
          </button>
          <button
            className={styles.downloadButton}
            onClick={handleScrollToDownload}
          >
            Download App
          </button>
        </div>
      </div>
    </nav>
  );
};
