'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function KycPageRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <p style={{ color: '#6b7280' }}>Redirecting to dashboard...</p>
    </div>
  );
}
