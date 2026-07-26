'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@investment-platform/ui';
import styles from './Navbar.module.css';

export const Navbar: React.FC = () => {
  const handleDownloadAndroid = () => {
    window.location.href = 'https://expo.dev/artifacts/eas/C63cE-VQmhTzZ-yx3NIOg3x4oEv0w3g7gC-PMyJDsEI.apk';
  };

  const handleLaunchWebApp = () => {
    window.location.href = process.env.NEXT_PUBLIC_WEB_APP_URL || 'http://localhost:3001/login';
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
          <Button
            variant="text"
            size="sm"
            className={styles.loginButton}
            onClick={handleLaunchWebApp}
          >
            Login
          </Button>
          <Button
            variant="gradient"
            size="sm"
            onClick={handleDownloadAndroid}
          >
            Download App
          </Button>
        </div>
      </div>
    </nav>
  );
};
