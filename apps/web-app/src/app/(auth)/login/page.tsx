'use client';

import React, { useState } from 'react';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate dashboard login
    window.location.href = '/dashboard';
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
          <span className={`material-symbols-outlined ${styles.lockIcon}`}>lock</span>
        </div>
        <h2 className={styles.title}>Log in to your account</h2>
        <p className={styles.subtitle}>Access your portfolio anytime, anywhere.</p>
      </div>

      {/* Login Form */}
      <form className={styles.form} onSubmit={handleSubmit}>
        {/* Email Field */}
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="email">
            EMAIL ADDRESS
          </label>
          <div className={styles.inputWrapper}>
            <span className="material-symbols-outlined text-text-muted mr-3">mail</span>
            <input
              className={styles.input}
              id="email"
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            <span className="material-symbols-outlined text-text-muted mr-3">key</span>
            <input
              className={styles.input}
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              className={styles.toggleBtn}
              onClick={handleTogglePassword}
              type="button"
            >
              <span className="material-symbols-outlined">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
          <div className={styles.forgotPasswordContainer}>
            <button
              type="button"
              className={styles.forgotPasswordLink}
              onClick={handleForgotPassword}
            >
              Forgot password?
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button type="submit" className={styles.submitBtn}>
          <span>Log In</span>
          <span className={`material-symbols-outlined ${styles.arrowIcon}`}>arrow_forward</span>
        </button>
      </form>

      {/* Under-card Footer Link */}
      <div className={styles.registerPrompt}>
        Don&apos;t have an account?{' '}
        <button onClick={handleRegister} className={styles.registerLink}>
          Sign up
        </button>
      </div>
    </AuthLayout>
  );
}
