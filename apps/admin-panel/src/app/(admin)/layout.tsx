'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const session = localStorage.getItem('admin_session');
    if (session !== 'active') {
      router.replace('/login');
    } else {
      // Defer state update to next frame to satisfy set-state-in-effect ESLint rules
      setTimeout(() => {
        setIsAuthenticated(true);
      }, 0);
    }
  }, [router]);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.removeItem('admin_session');
    router.replace('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      svg: (
        <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      )
    },
    {
      name: 'Deposits',
      href: '/deposits',
      svg: (
        <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    },
    {
      name: 'Withdrawals',
      href: '/withdrawals',
      svg: (
        <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    },
    {
      name: 'Users',
      href: '/users',
      svg: (
        <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm14 14v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    },
    {
      name: 'Referral',
      href: '/referrals',
      svg: (
        <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 8a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" strokeLinecap="round"/>
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M12 18h10" strokeLinecap="round"/>
        </svg>
      )
    }
  ];

  if (isAuthenticated === null) {
    return (
      <div style={{ display: 'flex', width: '100vw', height: '100vh', backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', color: '#64748b' }}>
        <span>Verifying credentials...</span>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar (Left Navigation) */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-container">
            <svg viewBox="0 0 24 24" className="logo-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="logo-text">FUNDNEST</span>
          </div>
          <span className="logo-subtitle">Admin Panel</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                {item.svg}
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <a href="#" onClick={handleLogout} className="nav-item logout-btn">
            <svg viewBox="0 0 24 24" className="nav-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Logout
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Top Header Navigation */}
        <header className="top-header">
          <div className="search-bar">
            <svg viewBox="0 0 24 24" className="search-icon" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <input
              type="text"
              placeholder={
                pathname === '/deposits'
                  ? 'Search by User ID, Name, Wallet or Transaction Hash...'
                  : pathname === '/withdrawals'
                  ? 'Search by User ID, Name, Destination Wallet or Reference...'
                  : 'Search by user, wallet address or transaction hash...'
              }
              readOnly
            />
            <span className="search-shortcut">⌘ K</span>
          </div>
          <div className="header-actions">
            <button className="notification-trigger">
              <svg viewBox="0 0 24 24" className="header-icon" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round"/>
              </svg>
              <span className="notification-badge"></span>
            </button>
            <div className="user-profile">
              <span className="avatar">AS</span>
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
