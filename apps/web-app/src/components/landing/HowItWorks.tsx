'use client';

import React from 'react';
import { SYSTEM_CONFIG } from '../../config/system.config';
import styles from './HowItWorks.module.css';

interface Step {
  num: string;
  title: string;
  description: string;
}

export const HowItWorks: React.FC = () => {
  const steps: Step[] = [
    {
      num: '01',
      title: 'Create Your Account',
      description: 'Sign up in minutes with our intuitive, secure onboarding process.',
    },
    {
      num: '02',
      title: 'Secure Account',
      description: 'Configure multi-factor authentication (MFA) to safeguard your investments.',
    },
    {
      num: '03',
      title: `Invest ($${SYSTEM_CONFIG.minInvestment} min)`,
      description: `Fund your account with as little as $${SYSTEM_CONFIG.minInvestment} using your preferred payment method.`,
    },
    {
      num: '04',
      title: 'We Manage It For You',
      description: 'Sit back as our experts optimize your portfolio for sustainable growth.',
    },
  ];

  return (
    <section className={styles.section} data-purpose="how-it-works" id="how-it-works">
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>Simple to Start. Powered by Experts.</h2>
          <div className={styles.underline}></div>
        </div>

        <div className={styles.grid}>
          {steps.map((step) => (
            <div key={step.num} className={styles.stepCard}>
              <div className={styles.stepNum}>{step.num}</div>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepDesc}>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
