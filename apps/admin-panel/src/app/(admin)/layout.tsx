'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ArrowDownCircle,
  ArrowUpCircle,
  Users,
  Share2,
  Trophy,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Megaphone,
  ShieldCheck
} from 'lucide-react';
import { getCookie, eraseCookie } from '@investment-platform/shared-utils';
import { api } from '@/lib/api';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const session = getCookie('admin_session');
    if (session !== 'active') {
      router.replace('/login');
    } else {
      setTimeout(() => {
        setIsAuthenticated(true);
      }, 0);
    }
  }, [router]);

  // Intercept 401 Unauthorized API failures to log user out instantly
  useEffect(() => {
    const handleUnauthorized = (e: Event) => {
      eraseCookie('admin_session');
      router.replace('/login');
    };
    window.addEventListener('unauthorized-api-call', handleUnauthorized);
    return () => window.removeEventListener('unauthorized-api-call', handleUnauthorized);
  }, [router]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setTimeout(() => {
      setIsMobileSidebarOpen(false);
    }, 0);
  }, [pathname]);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.warn('Backend administrative logout ignored or failed', err);
    } finally {
      eraseCookie('admin_session');
      router.replace('/login');
    }
  };

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: <LayoutDashboard className="nav-icon" />,
    },
    {
      name: 'Deposits',
      href: '/deposits',
      icon: <ArrowDownCircle className="nav-icon" />,
    },
    {
      name: 'Withdrawals',
      href: '/withdrawals',
      icon: <ArrowUpCircle className="nav-icon" />,
    },
    {
      name: 'Users',
      href: '/users',
      icon: <Users className="nav-icon" />,
    },
    {
      name: 'Referral',
      href: '/referrals',
      icon: <Share2 className="nav-icon" />,
    },
    {
      name: 'Ranks',
      href: '/ranks',
      icon: <Trophy className="nav-icon" />,
    },
    {
      name: 'Audit Logs',
      href: '/audit',
      icon: <ShieldCheck className="nav-icon" />,
    },
    {
      name: 'Announcements & Bulk',
      href: '/announcements',
      icon: <Megaphone className="nav-icon" />,
    },
  ];

  if (isAuthenticated === null) {
    return (
      <div style={{ display: 'flex', width: '100vw', height: '100vh', backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', color: '#64748b' }}>
        <span>Verifying administrative session...</span>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Mobile Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${isMobileSidebarOpen ? 'show' : ''}`}
        onClick={() => setIsMobileSidebarOpen(false)}
      />

      {/* Sidebar (Left Navigation) */}
      <aside className={`sidebar ${isMobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo-container">
            <svg viewBox="0 0 24 24" className="logo-icon" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="logo-text">FUNDNEST</span>
          </div>
          <button
            className="sidebar-close-btn"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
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
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <a href="#" onClick={handleLogout} className="nav-item logout-btn">
            <LogOut className="nav-icon" />
            Logout
          </a>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Top Header Navigation */}
        <header className="top-header">
          <button
            className="hamburger-btn"
            onClick={() => setIsMobileSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <div className="search-bar">
            <Search className="search-icon" size={16} />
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
              <Bell className="header-icon" size={18} />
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
