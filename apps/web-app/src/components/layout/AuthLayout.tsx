'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import styles from './AuthLayout.module.css';

interface AuthLayoutProps {
  children: React.ReactNode;
  split?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, split = false }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!split) return;
    const handleMouseMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      setMousePos({ x: x * 20, y: y * 20 });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [split]);

  if (split) {
    return (
      <div className={styles.wrapper}>
        <main className={styles.main}>
          <div className={styles.authCard}>
            {/* LEFT PANEL: Brand Narrative */}
            <section className={styles.leftPanel}>
              <div
                className={styles.gradientBlur}
                style={{
                  transform: `translate(${mousePos.x}px, ${mousePos.y}px)`,
                }}
              />
              <div className={styles.brandHeader}>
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
              </div>
              <div className={styles.narrativeText}>
                <h1 className={styles.title}>Your money, managed by experts</h1>
                <p className={styles.description}>
                  Grow your wealth with confidence through our institutional-grade investment platform.
                </p>
              </div>
            </section>

            {/* RIGHT PANEL: Authentication Form */}
            <section className={styles.rightPanel}>
              <div className={styles.formContainer}>{children}</div>
            </section>
          </div>
        </main>

        {/* Global Footer */}
        <footer className={styles.footer}>
          <span className={styles.footerText}>
            © 2026 FUNDNEST. Professional grade security.
          </span>
          <div className={styles.footerLinks}>
            <span className={styles.bullet}>•</span>
            <a href="#" className={styles.footerLink}>Terms of Service</a>
            <span className={styles.bullet}>•</span>
            <a href="#" className={styles.footerLink}>Privacy Policy</a>
          </div>
        </footer>
      </div>
    );
  }

  // Centered single card layout (Register, Forgot Password)
  return (
    <div className={styles.centeredWrapper}>
      {children}
    </div>
  );
};
