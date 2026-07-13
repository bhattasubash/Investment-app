'use client';

import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import styles from './LandingLayout.module.css';

interface LandingLayoutProps {
  children: React.ReactNode;
}

export const LandingLayout: React.FC<LandingLayoutProps> = ({ children }) => {
  return (
    <div className={styles.layout}>
      <Navbar />
      <div className={styles.content}>{children}</div>
      <Footer />
    </div>
  );
};
