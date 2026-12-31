import React from 'react';
import UnifiedAuth from '@/components/auth/UnifiedAuth';
import { AdConsentBanner } from '@/components/AdConsent';

export default function AuthScreen() {
  return (
    <>
      <UnifiedAuth />
      <AdConsentBanner />
    </>
  );
}
