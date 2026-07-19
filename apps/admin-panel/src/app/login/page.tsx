'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '../../components/layout/AuthLayout';
import styles from './LoginPage.module.css';
import {
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { getCookie, setCookie } from '@investment-platform/shared-utils';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Security & Rate Limiting States
  // NOTE: Client-side rate-limiting and lockout is purely for UX convenience.
  // In production, rate-limiting must be enforced server-side (e.g. NestJS throttler/Redis).
  const [errorMessage, setErrorMessage] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);

  useEffect(() => {
    // Check if user is already authenticated
    const session = getCookie('admin_session');
    if (session === 'active') {
      router.replace('/dashboard');
    }
  }, [router]);

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutTimeLeft <= 0) return;

    const interval = setInterval(() => {
      setLockoutTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setFailedAttempts(0); // Reset attempts after lockout expires
          setErrorMessage('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [lockoutTimeLeft]);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (lockoutTimeLeft > 0) {
      setErrorMessage(`Too many failed attempts. Try again in ${lockoutTimeLeft}s.`);
      return;
    }

    // Sanitize input
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // Secure validation against admin credentials
    // Admin Credential: admin@fundnest.com / adminPassword123
    // NOTE: Production authentication must be performed on the backend using hashed passwords
    // and session tokens issued in secure, httpOnly, SameSite=Strict cookies.
    if (cleanEmail === 'admin@fundnest.com' && cleanPassword === 'adminPassword123') {
      setErrorMessage('');
      setFailedAttempts(0);
      setCookie('admin_session', 'active');
      router.replace('/dashboard');
    } else {
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);

      if (newAttempts >= 5) {
        setLockoutTimeLeft(60); // 60-second lockout
        setErrorMessage('Account locked out for 60 seconds due to too many failed attempts.');
      } else {
        setErrorMessage(`Invalid email or password. Attempt ${newAttempts} of 5.`);
      }
    }
  };

  return (
    <AuthLayout split={true}>
      {/* Form Header */}
      <div className={styles.header}>
        <div className={styles.iconBox}>
          <Lock size={24} className={styles.lockIcon} />
        </div>
        <h2 className={styles.title}>Admin Portal Access</h2>
        <p className={styles.subtitle}>Enter secure admin credentials to access control dashboard.</p>
      </div>

      {/* Error Alert Box */}
      {errorMessage && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Login Form */}
      <form className={styles.form} onSubmit={handleSubmit}>
        {/* Email Field */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="email">
            EMAIL ADDRESS
          </label>
          <div className={styles.inputWrapper}>
            <Mail size={20} style={{ color: 'var(--text-light)', marginRight: '12px', flexShrink: 0 }} />
            <input
              className={styles.input}
              id="email"
              type="email"
              placeholder="admin@fundnest.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={lockoutTimeLeft > 0}
              required
            />
          </div>
        </div>

        {/* Password Field */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="password">
            PASSWORD
          </label>
          <div className={styles.inputWrapper}>
            <KeyRound size={20} style={{ color: 'var(--text-light)', marginRight: '12px', flexShrink: 0 }} />
            <input
              className={styles.input}
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={lockoutTimeLeft > 0}
              required
            />
            <button
              className={styles.toggleBtn}
              onClick={handleTogglePassword}
              type="button"
              disabled={lockoutTimeLeft > 0}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className={styles.submitBtn}
          disabled={lockoutTimeLeft > 0}
        >
          <span>{lockoutTimeLeft > 0 ? `Locked (${lockoutTimeLeft}s)` : 'Log In'}</span>
          <ArrowRight size={18} className={styles.arrowIcon} />
        </button>
      </form>
    </AuthLayout>
  );
}
