'use client';

import React from 'react';
import Image from 'next/image';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  return (
    <footer className={styles.footer} data-purpose="main-footer">
      <div className={styles.container}>
        <div className={styles.topSection}>
          <div>
            <div className={styles.logoContainer}>
              <Image
                src="/assets/images/logo.png"
                alt="FUNDNEST Logo"
                width={32}
                height={32}
                className={styles.logoImage}
              />
              <span className={styles.brandName}>FUNDNEST</span>
            </div>
            <p className={styles.description}>
              The next generation of expert-managed wealth growth. Secure and built for everyone.
            </p>
          </div>
        </div>

        <div className={styles.bottomSection}>
          <p className={styles.copyright}>
            © 2026 FUNDNEST Inc. All rights reserved.
          </p>
          <div className={styles.links}>
            <a href="#" className={styles.link}>Privacy Policy</a>
            <a href="#" className={styles.link}>Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
