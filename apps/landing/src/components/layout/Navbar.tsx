'use client';

import React from 'react';
import Image from 'next/image';
import { Button } from '@investment-platform/ui';
import styles from './Navbar.module.css';

export const Navbar: React.FC = () => {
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
            onClick={handleScrollToDownload}
          >
            Download App
          </Button>
        </div>
      </div>
    </nav>
  );
};
