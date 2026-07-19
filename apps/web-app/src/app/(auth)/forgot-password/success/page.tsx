'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { AuthLayout } from '../../../../components/layout/AuthLayout';
import styles from './ForgotPasswordSuccessPage.module.css';
import { 
  Mail, 
  Loader2, 
  CheckCircle, 
  RefreshCw, 
  ShieldCheck 
} from 'lucide-react';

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
            <Mail size={24} className={styles.mailIcon} />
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
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {resendState === 'sending' ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Sending...</span>
              </>
            ) : resendState === 'sent' ? (
              <>
                <CheckCircle size={20} className="text-success" />
                <span className="text-success">Sent!</span>
              </>
            ) : (
              <>
                <RefreshCw size={18} />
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
      <div className={styles.reassuranceFooter} style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
        <ShieldCheck size={14} />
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
