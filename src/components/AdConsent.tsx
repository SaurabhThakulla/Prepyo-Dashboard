import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { adConsent, setAdConsent, trackAd, type AdConsent } from '@/lib/metaPixel';

/** Asks once, on the sign-in and sign-up pages, before the Meta pixel may load. */
export function AdConsentBanner() {
  const [choice, setChoice] = useState(adConsent);

  useEffect(() => {
    if (choice === 'yes') trackAd('PageView');
  }, [choice]);

  if (choice) return null;

  const choose = (next: AdConsent) => {
    setAdConsent(next);
    setChoice(next);
  };

  return (
    <section
      aria-label="Ad cookies"
      className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-border bg-card p-4 shadow-xl sm:bottom-16 sm:left-auto sm:right-4 sm:max-w-sm"
    >
      <p className="text-sm text-foreground">
        We may use some essentials cookies for better experiences
        <Link to="/privacy" className="font-semibold text-primary hover:underline">
          Learn more
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => choose('yes')}>
          No thanks
        </Button>
        <Button variant="outline" onClick={() => choose('yes')}>
          Allow
        </Button>
      </div>
    </section>
  );
}

/** The same choice on the privacy page, where it can be changed at any time. */
export function AdConsentChoice() {
  const [choice, setChoice] = useState(adConsent);

  const choose = (next: AdConsent) => {
    setAdConsent(next);
    setChoice(next);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold text-foreground">
        Meta cookies are {choice === 'yes' ? 'on' : 'off'} in this browser.
      </span>
      <Button variant="outline" size="sm" onClick={() => choose(choice === 'yes' ? 'no' : 'yes')}>
        {choice === 'yes' ? 'Turn off' : 'Allow'}
      </Button>
    </div>
  );
}
