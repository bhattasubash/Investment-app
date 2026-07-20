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
  Loader2
} from 'lucide-react';
import { getCookie, setCookie } from '@investment-platform/shared-utils';
import { api } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Check if admin is locally flagged as active
    const session = getCookie('admin_session');
    if (session === 'active') {
      router.replace('/dashboard');
    }
  }, [router]);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });
      
      // Set a local non-httpOnly cookie for frontend routing reference
      setCookie('admin_session', 'active', 7);
      router.replace('/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid administrative credentials.');
      setIsLoading(false);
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
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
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
              placeholder="admin@investment-platform.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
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
              disabled={isLoading}
              required
            />
            <button
              className={styles.toggleBtn}
              onClick={handleTogglePassword}
              type="button"
              disabled={isLoading}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button type="submit" className={styles.submitBtn} disabled={isLoading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {isLoading ? (
            <>
              <span>Verifying Session...</span>
              <Loader2 size={18} className="animate-spin" />
            </>
          ) : (
            <>
              <span>Access Control</span>
              <ArrowRight size={18} className={styles.arrowIcon} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
