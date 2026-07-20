'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import styles from './DashboardLayout.module.css';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Wallet,
  ArrowDownToLine,
  User,
  Users,
  ShieldCheck,
  LogOut,
  X,
  Menu,
  Bell
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
}

const iconMap: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard size={20} />,
  deposit: <Wallet size={20} />,
  withdraw: <ArrowDownToLine size={20} />,
  profile: <User size={20} />,
  referral: <Users size={20} />,
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, title }) => {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const getInitials = () => {
    if (!user || !user.fullName) return 'U';
    return user.fullName
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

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
    { name: 'Dashboard', key: 'dashboard', href: '/dashboard' },
    { name: 'Deposit', key: 'deposit', href: '/deposit' },
    { name: 'Withdrawal', key: 'withdraw', href: '/withdraw' },
    { name: 'My Profile', key: 'profile', href: '/profile' },
    { name: 'Referral', key: 'referral', href: '/referral' },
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
            <X size={20} />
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
                {iconMap[item.key]}
                <span className={styles.navText}>{item.name}</span>
              </a>
            );
          })}
        </nav>

        {/* Footer / Logout */}
        <div className={styles.sidebarFooter}>
          <div className={styles.divider}></div>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <LogOut size={20} />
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
              <Menu size={20} />
            </button>
            <h1 className={styles.headerTitle}>{title}</h1>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.notificationWrapper}>
              <Bell size={20} className={styles.notificationIcon} />
              <span className={styles.notificationBadge}></span>
            </div>
            <div className={styles.avatarWrapper}>
              <div 
                className={styles.avatar} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  background: 'var(--color-primary-container, #e0e7ff)', 
                  color: 'var(--color-primary, #6366f1)', 
                  fontWeight: 700, 
                  fontSize: '0.9rem',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px'
                }}
              >
                {getInitials()}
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
