'use client';

import React, { useState } from 'react';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import styles from './ForgotPasswordPage.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    // Simulate API call
    setTimeout(() => {
      window.location.href = `/forgot-password/success?email=${encodeURIComponent(email)}`;
    }, 1200);
  };

  const handleBackToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <AuthLayout split={false}>
      <main className={styles.container}>
        <div className={styles.card}>
          {/* Branding & Back Action */}
          <div className={styles.headerRow}>
            <div className={styles.iconBox}>
              <span className={`material-symbols-outlined ${styles.shieldIcon}`}>shield_lock</span>
            </div>
            <button className={styles.backBtn} onClick={handleBackToLogin} type="button">
              <span className={`material-symbols-outlined ${styles.backArrowIcon}`}>arrow_back</span>
              Back to log in
            </button>
          </div>

          {/* Header */}
          <div className={styles.headerText}>
            <h1 className={styles.title}>Reset your password</h1>
            <p className={styles.subtitle}>
              Enter the email linked to your account and we&apos;ll send you a reset link.
            </p>
          </div>

          {/* Form */}
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputWrapper}>
              <input
                className={styles.input}
                placeholder="Email Address"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className={styles.submitBtn} type="submit" disabled={isSending}>
              {isSending ? (
                <>
                  <span>Sending...</span>
                  <span className="material-symbols-outlined text-[20px] animate-spin">
                    progress_activity
                  </span>
                </>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <span className="material-symbols-outlined text-[20px]">send</span>
                </>
              )}
            </button>
          </form>

          {/* Secondary Actions */}
          <div className={styles.dividerActions}>
            <p className={styles.rememberPrompt}>
              Remembered your password?{' '}
              <button onClick={handleBackToLogin} className={styles.loginLink}>
                Log in
              </button>
            </p>
          </div>
        </div>

        {/* Decorative Security Badges */}
        <div className={styles.badgeRow}>
          <div className={styles.badge}>
            <span className="material-symbols-outlined text-[16px]">lock</span>
            <span className={styles.badgeText}>End-to-End Encrypted</span>
          </div>
          <div className={styles.bullet}></div>
          <div className={styles.badge}>
            <span className="material-symbols-outlined text-[16px]">verified_user</span>
            <span className={styles.badgeText}>SEC Registered</span>
          </div>
        </div>
      </main>
    </AuthLayout>
  );
}
