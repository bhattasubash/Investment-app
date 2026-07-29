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
  const [activeModal, setActiveModal] = useState<null | 'agreement' | 'complaint' | 'conflict' | 'risk' | 'privacy'>(null);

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

  const openModal = (type: 'agreement' | 'complaint' | 'conflict' | 'risk' | 'privacy') => {
    setActiveModal(type);
  };

  const closeModal = () => {
    setActiveModal(null);
  };

  const modalContent = {
    agreement: {
      title: 'Client Agreement',
      body: 'By creating an account, you agree to comply with our platform terms, use the services responsibly, and provide accurate registration information. You also acknowledge that any investment activity is subject to our internal approval and risk controls.',
    },
    complaint: {
      title: 'Complaint Handling Policy',
      body: 'Clients may raise concerns through the support channel. We review complaints promptly, document the outcome, and communicate any resolution in line with our customer support policy.',
    },
    conflict: {
      title: 'Conflict of Interest',
      body: 'The platform may receive compensation linked to certain products or partner promotions. These conflicts are disclosed to users where applicable and are managed through internal governance controls.',
    },
    risk: {
      title: 'Risk Acknowledgement',
      body: 'Investing in financial products carries material risk, including the potential loss of capital. You confirm that you understand these risks and that you are making an informed decision.',
    },
    privacy: {
      title: 'Privacy Policy',
      body: 'We use your provided information to create and maintain your account, process transactions, communicate service updates, and meet legal and security obligations. Your data is protected according to our privacy practices and applicable regulations.',
    },
  };

  const selectedModal = activeModal ? modalContent[activeModal] : null;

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

      {selectedModal && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" onClick={closeModal}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{selectedModal.title}</h3>
              <button type="button" className={styles.modalCloseBtn} onClick={closeModal} aria-label="Close document" >
                ×
              </button>
            </div>
            <p className={styles.modalBody}>{selectedModal.body}</p>
          </div>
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
              <button type="button" className={styles.link} onClick={() => openModal('agreement')}>
                Client Agreement
              </button>
              ,{' '}
              <button type="button" className={styles.link} onClick={() => openModal('complaint')}>
                Complaint Handling Policy
              </button>
              ,{' '}
              <button type="button" className={styles.link} onClick={() => openModal('conflict')}>
                Conflict of Interest
              </button>
              ,{' '}
              <button type="button" className={styles.link} onClick={() => openModal('risk')}>
                Risk Acknowledgement
              </button>
              , and{' '}
              <button type="button" className={styles.link} onClick={() => openModal('privacy')}>
                Privacy Policy
              </button>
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
        <button type="button" className={styles.footerLink} onClick={() => openModal('risk')}>
          Investing involves risk
        </button>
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
