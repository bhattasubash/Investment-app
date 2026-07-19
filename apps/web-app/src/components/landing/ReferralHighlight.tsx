'use client';

import React from 'react';
import Image from 'next/image';
import { SYSTEM_CONFIG } from '../../config/system.config';
import styles from './ReferralHighlight.module.css';
import { Users } from 'lucide-react';

export const ReferralHighlight: React.FC = () => {
  const handleScrollToDownload = () => {
    const element = document.getElementById('download-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className={styles.section} data-purpose="referral">
      <div className={styles.container}>
        <div className={styles.banner}>
          <div className={styles.content}>
            <div className={styles.iconWrapper}>
              <Users size={24} />
            </div>
            <h2 className={styles.title}>Grow Your Network. Earn Together.</h2>
            <p className={styles.desc}>
              Invite friends with your referral code and earn a {SYSTEM_CONFIG.referralCommissionPercent}% reward when they invest. Full referral details are available in the app dashboard.
            </p>
            <div className={styles.btnWrapper}>
              <button
                onClick={handleScrollToDownload}
                className={styles.referBtn}
              >
                Refer a Friend
              </button>
            </div>
          </div>

          <div className={styles.visualWrapper}>
            <div className={styles.phoneMockup}>
              <div className={styles.phoneScreen}>
                <Image
                  src="/assets/images/referral_screenshot.png"
                  alt="Referral Screen Mockup"
                  fill
                  sizes="280px"
                  className={styles.phoneImage}
                />
                <div className={styles.phoneNotch}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
