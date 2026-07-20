'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import styles from './ResetPasswordPage.module.css';
import { 
  ShieldAlert, 
  ArrowLeft, 
  Loader2, 
  Send, 
  Lock, 
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../../lib/api';
import { resetPasswordSchema } from '@investment-platform/shared-validators';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const t = searchParams.get('token') || '';
    setToken(t);
    if (!t) {
      setErrorMsg('Invalid or missing reset token.');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg('Cannot reset password: token is missing.');
      return;
    }
    
    setIsSubmitting(true);
    setErrorMsg('');

    // Input validation
    const parsed = resetPasswordSchema.safeParse({ token, newPassword, confirmPassword });
    if (!parsed.success) {
      setErrorMsg(parsed.error.errors[0].message);
      setIsSubmitting(false);
      return;
    }

    try {
      await api.post('/auth/reset-password', {
        token,
        newPassword,
        confirmPassword,
      });
      setIsSuccess(true);
      setTimeout(() => {
        window.location.href = '/login';
      }, 2500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Reset password link has expired or is invalid.');
      setIsSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    window.location.href = '/login';
  };

  if (isSuccess) {
    return (
      <main className={styles.container}>
        <div className={styles.card} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '20px' }}>
          <CheckCircle2 size={48} style={{ color: 'var(--color-success)' }} />
          <h1 className={styles.title}>Password Reset Successfully</h1>
          <p className={styles.subtitle}>
            Your password has been changed. You will be redirected to the login page shortly...
          </p>
          <button className={styles.submitBtn} onClick={handleBackToLogin}>
            Go to Login
          </button>
        </div>
      </main>
    );
  }

  return (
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
          <h1 className={styles.title}>Choose new password</h1>
          <p className={styles.subtitle}>
            Set your new login credentials below. Make sure it is at least 8 characters.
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
              placeholder="New Password"
              required
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isSubmitting || !token}
            />
          </div>
          <div className={styles.inputWrapper}>
            <input
              className={styles.input}
              placeholder="Confirm New Password"
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isSubmitting || !token}
            />
          </div>
          <button className={styles.submitBtn} type="submit" disabled={isSubmitting || !token} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            {isSubmitting ? (
              <>
                <span>Saving...</span>
                <Loader2 size={20} className="animate-spin" />
              </>
            ) : (
              <>
                <span>Reset Password</span>
                <Lock size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout split={false}>
      <Suspense fallback={
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
          <Loader2 size={32} className="animate-spin" />
        </div>
      }>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
