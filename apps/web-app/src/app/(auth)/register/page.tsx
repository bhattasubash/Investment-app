'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AuthLayout } from '../../../components/layout/AuthLayout';
import styles from './RegisterPage.module.css';
import {
  Eye,
  EyeOff,
  ChevronDown,
  HelpCircle,
  CheckCircle,
  Loader2
} from 'lucide-react';

const countriesList = [
  { name: 'India', code: 'IN', dialCode: '+91' },
  { name: 'United States', code: 'US', dialCode: '+1' },
  { name: 'United Kingdom', code: 'GB', dialCode: '+44' },
  { name: 'Nepal', code: 'NP', dialCode: '+977' },
  { name: 'United Arab Emirates', code: 'AE', dialCode: '+971' },
  { name: 'Singapore', code: 'SG', dialCode: '+65' },
  { name: 'Afghanistan', code: 'AF', dialCode: '+93' },
  { name: 'Albania', code: 'AL', dialCode: '+355' },
  { name: 'Algeria', code: 'DZ', dialCode: '+213' },
  { name: 'Andorra', code: 'AD', dialCode: '+376' },
  { name: 'Angola', code: 'AO', dialCode: '+244' },
  { name: 'Argentina', code: 'AR', dialCode: '+54' },
  { name: 'Armenia', code: 'AM', dialCode: '+374' },
  { name: 'Australia', code: 'AU', dialCode: '+61' },
  { name: 'Austria', code: 'AT', dialCode: '+43' },
  { name: 'Azerbaijan', code: 'AZ', dialCode: '+994' },
  { name: 'Bahamas', code: 'BS', dialCode: '+1-242' },
  { name: 'Bahrain', code: 'BH', dialCode: '+973' },
  { name: 'Bangladesh', code: 'BD', dialCode: '+880' },
  { name: 'Barbados', code: 'BB', dialCode: '+1-246' },
  { name: 'Belarus', code: 'BY', dialCode: '+375' },
  { name: 'Belgium', code: 'BE', dialCode: '+32' },
  { name: 'Belize', code: 'BZ', dialCode: '+501' },
  { name: 'Benin', code: 'BJ', dialCode: '+229' },
  { name: 'Bhutan', code: 'BT', dialCode: '+975' },
  { name: 'Bolivia', code: 'BO', dialCode: '+591' },
  { name: 'Bosnia and Herzegovina', code: 'BA', dialCode: '+387' },
  { name: 'Botswana', code: 'BW', dialCode: '+267' },
  { name: 'Brazil', code: 'BR', dialCode: '+55' },
  { name: 'Brunei', code: 'BN', dialCode: '+673' },
  { name: 'Bulgaria', code: 'BG', dialCode: '+359' },
  { name: 'Burkina Faso', code: 'BF', dialCode: '+226' },
  { name: 'Burundi', code: 'BI', dialCode: '+257' },
  { name: 'Cambodia', code: 'KH', dialCode: '+855' },
  { name: 'Cameroon', code: 'CM', dialCode: '+237' },
  { name: 'Canada', code: 'CA', dialCode: '+1' },
  { name: 'Cape Verde', code: 'CV', dialCode: '+238' },
  { name: 'Chile', code: 'CL', dialCode: '+56' },
  { name: 'China', code: 'CN', dialCode: '+86' },
  { name: 'Colombia', code: 'CO', dialCode: '+57' },
  { name: 'Comoros', code: 'KM', dialCode: '+269' },
  { name: 'Congo', code: 'CG', dialCode: '+242' },
  { name: 'Costa Rica', code: 'CR', dialCode: '+506' },
  { name: 'Croatia', code: 'HR', dialCode: '+385' },
  { name: 'Cuba', code: 'CU', dialCode: '+53' },
  { name: 'Cyprus', code: 'CY', dialCode: '+357' },
  { name: 'Czech Republic', code: 'CZ', dialCode: '+420' },
  { name: 'Denmark', code: 'DK', dialCode: '+45' },
  { name: 'Djibouti', code: 'DJ', dialCode: '+253' },
  { name: 'Dominica', code: 'DM', dialCode: '+1-767' },
  { name: 'Dominican Republic', code: 'DO', dialCode: '+1-809' },
  { name: 'Ecuador', code: 'EC', dialCode: '+593' },
  { name: 'Egypt', code: 'EG', dialCode: '+20' },
  { name: 'El Salvador', code: 'SV', dialCode: '+503' },
  { name: 'Estonia', code: 'EE', dialCode: '+372' },
  { name: 'Eswatini', code: 'SZ', dialCode: '+268' },
  { name: 'Ethiopia', code: 'ET', dialCode: '+251' },
  { name: 'Fiji', code: 'FJ', dialCode: '+679' },
  { name: 'Finland', code: 'FI', dialCode: '+358' },
  { name: 'France', code: 'FR', dialCode: '+33' },
  { name: 'Gabon', code: 'GA', dialCode: '+241' },
  { name: 'Gambia', code: 'GM', dialCode: '+220' },
  { name: 'Georgia', code: 'GE', dialCode: '+995' },
  { name: 'Germany', code: 'DE', dialCode: '+49' },
  { name: 'Ghana', code: 'GH', dialCode: '+233' },
  { name: 'Greece', code: 'GR', dialCode: '+30' },
  { name: 'Guatemala', code: 'GT', dialCode: '+502' },
  { name: 'Guinea', code: 'GN', dialCode: '+224' },
  { name: 'Guyana', code: 'GY', dialCode: '+592' },
  { name: 'Haiti', code: 'HT', dialCode: '+509' },
  { name: 'Honduras', code: 'HN', dialCode: '+504' },
  { name: 'Hungary', code: 'HU', dialCode: '+36' },
  { name: 'Iceland', code: 'IS', dialCode: '+354' },
  { name: 'Indonesia', code: 'ID', dialCode: '+62' },
  { name: 'Iran', code: 'IR', dialCode: '+98' },
  { name: 'Iraq', code: 'IQ', dialCode: '+964' },
  { name: 'Ireland', code: 'IE', dialCode: '+353' },
  { name: 'Israel', code: 'IL', dialCode: '+972' },
  { name: 'Italy', code: 'IT', dialCode: '+39' },
  { name: 'Jamaica', code: 'JM', dialCode: '+1-876' },
  { name: 'Japan', code: 'JP', dialCode: '+81' },
  { name: 'Jordan', code: 'JO', dialCode: '+962' },
  { name: 'Kazakhstan', code: 'KZ', dialCode: '+7' },
  { name: 'Kenya', code: 'KE', dialCode: '+254' },
  { name: 'Kuwait', code: 'KW', dialCode: '+965' },
  { name: 'Latvia', code: 'LV', dialCode: '+371' },
  { name: 'Lebanon', code: 'LB', dialCode: '+961' },
  { name: 'Lithuania', code: 'LT', dialCode: '+370' },
  { name: 'Luxembourg', code: 'LU', dialCode: '+352' },
  { name: 'Madagascar', code: 'MG', dialCode: '+261' },
  { name: 'Malaysia', code: 'MY', dialCode: '+60' },
  { name: 'Maldives', code: 'MV', dialCode: '+960' },
  { name: 'Mali', code: 'ML', dialCode: '+223' },
  { name: 'Malta', code: 'MT', dialCode: '+356' },
  { name: 'Mauritania', code: 'MR', dialCode: '+222' },
  { name: 'Mauritius', code: 'MU', dialCode: '+230' },
  { name: 'Mexico', code: 'MX', dialCode: '+52' },
  { name: 'Moldova', code: 'MD', dialCode: '+373' },
  { name: 'Monaco', code: 'MC', dialCode: '+377' },
  { name: 'Mongolia', code: 'MN', dialCode: '+976' },
  { name: 'Morocco', code: 'MA', dialCode: '+212' },
  { name: 'Mozambique', code: 'MZ', dialCode: '+258' },
  { name: 'Myanmar', code: 'MM', dialCode: '+95' },
  { name: 'Netherlands', code: 'NL', dialCode: '+31' },
  { name: 'New Zealand', code: 'NZ', dialCode: '+64' },
  { name: 'Nicaragua', code: 'NI', dialCode: '+505' },
  { name: 'Niger', code: 'NE', dialCode: '+227' },
  { name: 'Nigeria', code: 'NG', dialCode: '+234' },
  { name: 'Norway', code: 'NO', dialCode: '+47' },
  { name: 'Oman', code: 'OM', dialCode: '+968' },
  { name: 'Pakistan', code: 'PK', dialCode: '+92' },
  { name: 'Panama', code: 'PA', dialCode: '+507' },
  { name: 'Paraguay', code: 'PY', dialCode: '+595' },
  { name: 'Peru', code: 'PE', dialCode: '+51' },
  { name: 'Philippines', code: 'PH', dialCode: '+63' },
  { name: 'Poland', code: 'PL', dialCode: '+48' },
  { name: 'Portugal', code: 'PT', dialCode: '+351' },
  { name: 'Qatar', code: 'QA', dialCode: '+974' },
  { name: 'Romania', code: 'RO', dialCode: '+40' },
  { name: 'Russia', code: 'RU', dialCode: '+7' },
  { name: 'Rwanda', code: 'RW', dialCode: '+250' },
  { name: 'Saudi Arabia', code: 'SA', dialCode: '+966' },
  { name: 'Senegal', code: 'SN', dialCode: '+221' },
  { name: 'Serbia', code: 'RS', dialCode: '+381' },
  { name: 'Seychelles', code: 'SC', dialCode: '+248' },
  { name: 'Sierra Leone', code: 'SL', dialCode: '+232' },
  { name: 'Slovakia', code: 'SK', dialCode: '+421' },
  { name: 'Slovenia', code: 'SI', dialCode: '+386' },
  { name: 'South Africa', code: 'ZA', dialCode: '+27' },
  { name: 'Spain', code: 'ES', dialCode: '+34' },
  { name: 'Sri Lanka', code: 'LK', dialCode: '+94' },
  { name: 'Sweden', code: 'SE', dialCode: '+46' },
  { name: 'Switzerland', code: 'CH', dialCode: '+41' },
  { name: 'Taiwan', code: 'TW', dialCode: '+886' },
  { name: 'Tanzania', code: 'TZ', dialCode: '+255' },
  { name: 'Thailand', code: 'TH', dialCode: '+66' },
  { name: 'Turkey', code: 'TR', dialCode: '+90' },
  { name: 'Uganda', code: 'UG', dialCode: '+256' },
  { name: 'Ukraine', code: 'UA', dialCode: '+380' },
  { name: 'Uruguay', code: 'UY', dialCode: '+598' },
  { name: 'Uzbekistan', code: 'UZ', dialCode: '+998' },
  { name: 'Venezuela', code: 'VE', dialCode: '+58' },
  { name: 'Vietnam', code: 'VN', dialCode: '+84' },
  { name: 'Yemen', code: 'YE', dialCode: '+967' },
  { name: 'Zambia', code: 'ZM', dialCode: '+260' },
  { name: 'Zimbabwe', code: 'ZW', dialCode: '+263' }
].sort((a, b) => a.name.localeCompare(b.name));

const dialCodes = Array.from(new Set(countriesList.map((c) => c.dialCode))).sort((a, b) => {
  const numA = parseInt(a.replace(/[^\d]/g, ''), 10) || 0;
  const numB = parseInt(b.replace(/[^\d]/g, ''), 10) || 0;
  return numA - numB;
});

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    country: 'IN',
    dialCode: '+91',
    phone: '',
    agreeTerms: false,
    agreeRisk: false,
    agreeDisclaimer: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    // Simulate network registration (1.5s)
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccess(true);
    }, 1500);
  };

  const handleReturnToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <AuthLayout split={false}>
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

      {/* Success Feedback Overlay */}
      <div
        className={`${styles.overlay} ${showSuccess ? styles.overlayShow : ''}`}
        id="successOverlay"
      >
        <div className={styles.overlayContent}>
          <CheckCircle size={48} className={styles.successIcon} />
          <h2 className={styles.overlayTitle}>Verification Sent</h2>
          <p className={styles.overlayDesc}>
            Please check your inbox to confirm your email and complete your profile setup.
          </p>
          <button className={styles.overlayBtn} onClick={handleReturnToLogin}>
            Return to login
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
