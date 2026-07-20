'use client';

import React, { useState } from 'react';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import styles from './LoginPage.module.css';
import { 
  Lock, 
  Mail, 
  KeyRound, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { loginSchema } from '@investment-platform/shared-validators';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    // Input validation
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.errors[0].message);
      setIsLoading(false);
      return;
    }
    
    try {
      await login(email, password);
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please verify credentials.');
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    window.location.href = '/forgot-password';
  };

  const handleRegister = () => {
    window.location.href = '/register';
  };

  return (
    <AuthLayout split={true}>
      {/* Form Header */}
      <div className={styles.header}>
        <div className={styles.iconBox}>
          <Lock size={24} className={styles.lockIcon} style={{ color: 'var(--color-primary)' }} />
        </div>
        <h2 className={styles.title}>Log in to your account</h2>
        <p className={styles.subtitle}>Access your portfolio anytime, anywhere.</p>
      </div>

      {errorMsg && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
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
            <Mail size={18} className="text-text-muted mr-3" style={{ flexShrink: 0 }} />
            <input
              className={styles.input}
              id="email"
              type="email"
              placeholder="name@company.com"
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
            <KeyRound size={18} className="text-text-muted mr-3" style={{ flexShrink: 0 }} />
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
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className={styles.forgotPasswordContainer}>
            <button
              type="button"
              className={styles.forgotPasswordLink}
              onClick={handleForgotPassword}
              disabled={isLoading}
            >
              Forgot password?
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button type="submit" className={styles.submitBtn} disabled={isLoading} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {isLoading ? (
            <>
              <span>Logging in...</span>
              <Loader2 size={18} className="animate-spin" />
            </>
          ) : (
            <>
              <span>Log In</span>
              <ArrowRight size={18} className={styles.arrowIcon} />
            </>
          )}
        </button>
      </form>

      {/* Under-card Footer Link */}
      <div className={styles.registerPrompt}>
        Don&apos;t have an account?{' '}
        <button onClick={handleRegister} className={styles.registerLink} disabled={isLoading}>
          Sign up
        </button>
      </div>
    </AuthLayout>
  );
}
