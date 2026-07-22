'use client';

import React, { useState } from 'react';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import styles from './ForgotPasswordPage.module.css';
import { 
  ShieldAlert, 
  ArrowLeft, 
  Loader2, 
  Send, 
  Lock, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { api } from '../../../lib/api';
import { forgotPasswordSchema } from '@investment-platform/shared-validators';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setErrorMsg('');

    // Input validation
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.errors[0].message);
      setIsSending(false);
      return;
    }

    try {
      const normalizedEmail = email.trim().toLowerCase();
      await api.post('/auth/forgot-password', { email: normalizedEmail });
      window.location.href = `/forgot-password/success?email=${encodeURIComponent(normalizedEmail)}`;
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send reset link. Try again.');
      setIsSending(false);
    }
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
              <ShieldAlert size={24} className={styles.shieldIcon} style={{ color: 'var(--color-primary)' }} />
            </div>
            <button className={styles.backBtn} onClick={handleBackToLogin} type="button" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ArrowLeft size={16} className={styles.backArrowIcon} />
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

          {errorMsg && (
            <div className={styles.errorBanner}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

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
                disabled={isSending}
              />
            </div>
            <button className={styles.submitBtn} type="submit" disabled={isSending} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {isSending ? (
                <>
                  <span>Sending...</span>
                  <Loader2 size={20} className="animate-spin" />
                </>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <Send size={18} />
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
          <div className={styles.badge} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={14} />
            <span className={styles.badgeText}>End-to-End Encrypted</span>
          </div>
          <div className={styles.bullet}></div>
          <div className={styles.badge} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} />
            <span className={styles.badgeText}>SEC Registered</span>
          </div>
        </div>
      </main>
    </AuthLayout>
  );
}
