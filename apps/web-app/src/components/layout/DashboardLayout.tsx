'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, title }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleBrandClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === '/dashboard') {
      window.location.reload();
    } else {
      router.push('/dashboard');
    }
  };

  const handleLogout = () => {
    window.location.href = '/login';
  };

  const navItems = [
    { name: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
    { name: 'Deposit', icon: 'account_balance_wallet', href: '/deposit' },
    { name: 'Withdrawal', icon: 'payments', href: '/withdraw' },
    { name: 'My Profile', icon: 'person', href: '/profile' },
    { name: 'Referral', icon: 'group', href: '/referral' },
    { name: 'KYC', icon: 'verified_user', href: '/kyc' },
  ];

  return (
    <div className={styles.layout}>
      {/* SIDEBAR */}
      <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : ''}`}>
        {/* Brand & Close Button */}
        <div className={styles.brandContainer}>
          <div
            role="link"
            tabIndex={0}
            aria-label="Go to Dashboard"
            onClick={handleBrandClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleBrandClick(e as unknown as React.MouseEvent);
              }
            }}
            className={styles.brand}
          >
            <div className={styles.logoWrapper}>
              <Image
                src="/assets/images/logo.png"
                alt="FUNDNEST Logo"
                width={24}
                height={24}
                className={styles.logoImage}
              />
            </div>
            <span className={styles.brandName}>FUNDNEST</span>
          </div>
          <button
            className={styles.closeBtn}
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close Sidebar"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span className={styles.navText}>{item.name}</span>
              </a>
            );
          })}
        </nav>

        {/* Footer / Logout */}
        <div className={styles.sidebarFooter}>
          <div className={styles.divider}></div>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <span className="material-symbols-outlined">logout</span>
            <span className={styles.logoutText}>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className={styles.mainArea}>
        {/* TOP BAR */}
        <header className={styles.header}>
          <div className={styles.headerLeftContainer}>
            <button
              className={styles.menuBtn}
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open Sidebar"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h1 className={styles.headerTitle}>{title}</h1>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.notificationWrapper}>
              <span className={`material-symbols-outlined ${styles.notificationIcon}`}>
                notifications
              </span>
              <span className={styles.notificationBadge}></span>
            </div>
            <div className={styles.avatarWrapper}>
              {/* User Avatar */}
              <div className={styles.avatar}>
                <Image
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxQyuoJy24OtlcuuE18Xhpit8IXf_xDRQpX3dx01dzTehxnyuDF4lumwB99P2DOy7zXYdexkWrZAGWRfzEEj1-6N8EdltEfk4MOd5pss7-gX9n0EuWACL6TOerF9NMb1Q-F7M3samfBQg8_Ox2jGw_Xu33jluGouYC019tLzjlrhHI0eMSh8b0BbHpvvFgH2tzO2x9pu9TzI8ksonuLFUHlb-cIT-PHUR91JWJcz5bx_Y8CwJQcQeY"
                  alt="User Avatar"
                  fill
                  sizes="40px"
                  className={styles.avatarImage}
                />
              </div>
            </div>
          </div>
        </header>

        {/* CANVAS (Page Content) */}
        <div className={styles.canvas}>
          {children}

          {/* PAGE FOOTER */}
          <footer className={styles.footer}>
            <div className={styles.footerContainer}>
              <div className={styles.footerBrand}>
                <div
                  role="link"
                  tabIndex={0}
                  aria-label="Go to Dashboard"
                  onClick={handleBrandClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleBrandClick(e as unknown as React.MouseEvent);
                    }
                  }}
                  className={styles.footerLogoRow}
                >
                  <Image
                    src="/assets/images/logo.png"
                    alt="FUNDNEST Logo"
                    width={20}
                    height={20}
                    className={styles.footerLogo}
                  />
                  <span className={styles.footerBrandName}>FUNDNEST</span>
                </div>
                <p className={styles.footerDesc}>
                  The next generation of expert-managed wealth growth. Secure and built for everyone.
                </p>
              </div>
              <div className={styles.footerRight}>
                <div className={styles.footerLinks}>
                  <a href="#" className={styles.footerLink}>Terms of Service</a>
                  <a href="#" className={styles.footerLink}>Disclosures</a>
                </div>
                <p className={styles.footerCopyright}>
                  © 2026 FUNDNEST Inc. All Rights Reserved.
                </p>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div className={styles.overlay} onClick={() => setIsSidebarOpen(false)} />
      )}
    </div>
  );
};
