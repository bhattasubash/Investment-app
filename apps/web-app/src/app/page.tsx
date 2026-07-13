import React from 'react';
import { LandingLayout } from '../components/layout/LandingLayout';
import { Hero } from '../components/landing/Hero';
import { HowItWorks } from '../components/landing/HowItWorks';
import { ReferralHighlight } from '../components/landing/ReferralHighlight';
import { CTA } from '../components/landing/CTA';

export default function Home() {
  return (
    <LandingLayout>
      <Hero />
      <HowItWorks />
      <ReferralHighlight />
      <CTA />
    </LandingLayout>
  );
}
