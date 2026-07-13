'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { AuthLayout } from '../../../../components/layout/AuthLayout';
import styles from './ForgotPasswordSuccessPage.module.css';

function SuccessContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || 'oliver@example.com';
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleResend = () => {
    setResendState('sending');
    setTimeout(() => {
      setResendState('sent');
      setTimeout(() => {
        setResendState('idle');
      }, 2000);
    }, 1200);
  };

  const handleBackToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <main className={styles.container}>
      {/* Brand Logo Anchor */}
      <div className={styles.brandRow}>
        <div className={styles.logoContainer}>
          <Image
            src="/assets/images/logo.png"
            alt="FUNDNEST Logo"
            width={40}
            height={40}
            className={styles.logoImage}
          />
          <span className={styles.brandName}>FUNDNEST</span>
        </div>
      </div>

      {/* Success Card Shell */}
      <div className={styles.card}>
        {/* Mail Icon */}
        <div className={styles.iconWrapperOuter}>
          <div className={styles.iconWrapperInner}>
            <span className={`material-symbols-outlined ${styles.mailIcon}`}>mail</span>
          </div>
        </div>

        {/* Heading */}
        <h1 className={styles.title}>Check your email</h1>

        {/* Subtext */}
        <p className={styles.subtitle}>
          We&apos;ve sent a password reset link to{' '}
          <span className={styles.emailHighlight}>{email}</span>. It may take a few minutes to
          arrive.
        </p>

        {/* Actions Container */}
        <div className={styles.actions}>
          <button
            className={`${styles.resendBtn} ${
              resendState === 'sent' ? styles.resendBtnSuccess : ''
            }`}
            onClick={handleResend}
            disabled={resendState === 'sending'}
          >
            {resendState === 'sending' ? (
              <>
                <span className="material-symbols-outlined text-[20px] animate-spin">
                  progress_activity
                </span>
                <span>Sending...</span>
              </>
            ) : resendState === 'sent' ? (
              <>
                <span className="material-symbols-outlined text-[20px] text-success">
                  check_circle
                </span>
                <span className="text-success">Sent!</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[20px]">refresh</span>
                <span>Resend Email</span>
              </>
            )}
          </button>

          {/* Login Link */}
          <div className={styles.loginPrompt}>
            Remembered your password?{' '}
            <button onClick={handleBackToLogin} className={styles.loginLink}>
              Log in
            </button>
          </div>
        </div>
      </div>

      {/* Reassurance Footer */}
      <div className={styles.reassuranceFooter}>
        <span className="material-symbols-outlined text-[14px]">verified_user</span>
        <span>Secure end-to-end encryption for all wealth communications</span>
      </div>
    </main>
  );
}

export default function ForgotPasswordSuccessPage() {
  return (
    <AuthLayout split={false}>
      <Suspense fallback={<div>Loading...</div>}>
        <SuccessContent />
      </Suspense>
    </AuthLayout>
  );
}
