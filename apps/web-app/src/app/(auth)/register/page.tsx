'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import styles from './RegisterPage.module.css';
import {
  Eye,
  EyeOff,
  ChevronDown,
  HelpCircle,
  CheckCircle,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { registerSchema } from '@investment-platform/shared-validators';

const countriesList = [
  { name: 'India', code: 'IN', dialCode: '+91' },
  { name: 'United States', code: 'US', dialCode: '+1' },
  { name: 'United Kingdom', code: 'GB', dialCode: '+44' },
  { name: 'Nepal', code: 'NP', dialCode: '+977' },
  { name: 'United Arab Emirates', code: 'AE', dialCode: '+971' },
  { name: 'Singapore', code: 'SG', dialCode: '+65' },
  { name: 'Australia', code: 'AU', dialCode: '+61' },
  { name: 'Canada', code: 'CA', dialCode: '+1' },
  { name: 'Germany', code: 'DE', dialCode: '+49' },
  { name: 'France', code: 'FR', dialCode: '+33' }
].sort((a, b) => a.name.localeCompare(b.name));

const dialCodes = Array.from(new Set(countriesList.map((c) => c.dialCode))).sort((a, b) => {
  const numA = parseInt(a.replace(/[^\d]/g, ''), 10) || 0;
  const numB = parseInt(b.replace(/[^\d]/g, ''), 10) || 0;
  return numA - numB;
});

function RegisterForm() {
  const { register } = useAuth();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: 'IN',
    dialCode: '+91',
    phone: '',
    referralCode: '',
    agreeTerms: false,
    agreeRisk: false,
    agreeDisclaimer: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-fill referral code from URL search param if present (e.g. ?ref=CODE)
  useEffect(() => {
    const refCode = searchParams.get('ref') || '';
    if (refCode) {
      setFormData((prev) => ({ ...prev, referralCode: refCode }));
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [id]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [id]: value }));
    }
  };

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleToggleConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    const payload = {
      fullName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
      email: formData.email.trim(),
      phone: `${formData.dialCode}${formData.phone.trim()}`,
      password: formData.password,
      referralCode: formData.referralCode.trim() || undefined,
    };

    // Client-side schema validation
    const parsed = registerSchema.safeParse(payload);
    if (!parsed.success) {
      setErrorMsg(parsed.error.errors[0].message);
      return;
    }

    setIsSubmitting(true);
    try {
      await register(payload);
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleReturnToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <main className={styles.mainCard}>
      {/* Brand Header */}
      <div className={styles.header}>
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
        <div className={styles.headerText}>
          <h1 className={styles.title}>Create your account</h1>
          <p className={styles.subtitle}>Start investing in a few minutes.</p>
        </div>
      </div>

      <div className={styles.divider}></div>

      {errorMsg && (
        <div className={styles.errorBanner}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Registration Form */}
      <form className={styles.form} onSubmit={handleSubmit}>
        {/* First Name & Last Name */}
        <div className={styles.grid2}>
          <div className={styles.inputWrapper}>
            <input
              className={styles.input}
              id="firstName"
              type="text"
              placeholder="First Name"
              value={formData.firstName}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className={styles.inputWrapper}>
            <input
              className={styles.input}
              id="lastName"
              type="text"
              placeholder="Last Name"
              value={formData.lastName}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>

        {/* Email */}
        <div className={styles.inputWrapper}>
          <input
            className={styles.input}
            id="email"
            type="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
        </div>

        {/* Passwords */}
        <div className={styles.passwordStack}>
          <div className={styles.passwordWrapper}>
            <input
              className={styles.input}
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
            <button
              className={styles.toggleBtn}
              onClick={handleTogglePassword}
              type="button"
              disabled={isSubmitting}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <div className={styles.passwordWrapper}>
            <input
              className={styles.input}
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              required
            />
            <button
              className={styles.toggleBtn}
              onClick={handleToggleConfirmPassword}
              type="button"
              disabled={isSubmitting}
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Country Selection */}
        <div className={styles.countryRow}>
          <div className={styles.selectWrapper}>
            <select
              className={styles.select}
              id="country"
              value={formData.country}
              onChange={handleInputChange}
              required
            >
              <option disabled value="">
                Select Country
              </option>
              {countriesList.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown size={18} className={styles.selectArrow} />
          </div>
          <button className={styles.helpBtn} type="button" title="Help">
            <HelpCircle size={20} />
          </button>
        </div>

        {/* Phone Number */}
        <div className={styles.phoneRow}>
          <div className={styles.dialCodeWrapper}>
            <select
              className={styles.select}
              id="dialCode"
              value={formData.dialCode}
              onChange={handleInputChange}
            >
              {dialCodes.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown size={18} className={styles.selectArrowDial} />
          </div>
          <div className={styles.phoneInputWrapper}>
            <input
              className={styles.input}
              id="phone"
              type="tel"
              placeholder="Telephone number"
              value={formData.phone}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>

        {/* Referral Code (Optional) */}
        <div className={styles.inputWrapper}>
          <input
            className={styles.input}
            id="referralCode"
            type="text"
            placeholder="Referral Code (Optional)"
            value={formData.referralCode}
            onChange={handleInputChange}
          />
        </div>

        {/* Compliance Section */}
        <div className={styles.complianceStack}>
          {/* Checkbox 1: Terms */}
          <div className={styles.checkboxRow}>
            <input
              className={styles.checkbox}
              id="agreeTerms"
              type="checkbox"
              checked={formData.agreeTerms}
              onChange={handleInputChange}
              required
            />
            <p className={styles.complianceText}>
              I have read and agree to the{' '}
              <a className={styles.link} href="#">
                Client Agreement
              </a>
              ,{' '}
              <a className={styles.link} href="#">
                Complaint Handling Policy
              </a>
              ,{' '}
              <a className={styles.link} href="#">
                Conflict of Interest
              </a>
              ,{' '}
              <a className={styles.link} href="#">
                Risk Acknowledgement
              </a>
              , and{' '}
              <a className={styles.link} href="#">
                Privacy Policy
              </a>
              .
            </p>
          </div>
          {/* Checkbox 2: Risk */}
          <div className={styles.checkboxRow}>
            <input
              className={styles.checkbox}
              id="agreeRisk"
              type="checkbox"
              checked={formData.agreeRisk}
              onChange={handleInputChange}
              required
            />
            <p className={styles.complianceText}>
              I acknowledge that trading in stocks, gold, and forex carries high risk and may
              not be suitable for all investors.
            </p>
          </div>
          {/* Checkbox 3: Investment Disclaimer */}
          <div className={styles.checkboxRow}>
            <input
              className={styles.checkbox}
              id="agreeDisclaimer"
              type="checkbox"
              checked={formData.agreeDisclaimer}
              onChange={handleInputChange}
              required
            />
            <p className={styles.complianceText}>
              I acknowledge the investment goal assessment.{' '}
              <span className={styles.boldText}>78.4%</span> of retail investor accounts lose
              money when trading CFDs with this provider.
            </p>
          </div>
        </div>

        {/* Primary Action */}
        <button type="submit" className={styles.submitBtn} disabled={isSubmitting} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <span>Register Now</span>
          )}
        </button>
      </form>

      {/* Footer */}
      <footer className={styles.footer}>
        <a className={styles.footerLink} href="#">
          Investing involves risk
        </a>
      </footer>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <AuthLayout split={false}>
      <Suspense fallback={
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
          <Loader2 size={32} className="animate-spin" />
        </div>
      }>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
