import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { inAppBrowser } from '@/lib/signupSource';

/** Google often refuses to sign people in inside another app's browser, so this shows the way out. */
export default function OpenInBrowser() {
  const app = inAppBrowser();
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  if (!app) return null;

  const link = window.location.href;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <section aria-label="Open in your browser" className="mb-6 space-y-3 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm text-foreground">
      <h2 className="flex items-center gap-2 text-base font-bold">
        <ExternalLink className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        Open this page in your browser
      </h2>
      <p>Google sign-in may not work inside {app}.</p>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Tap the menu (three dots) or share button.</li>
        <li>Choose “Open in browser”.</li>
      </ol>
      <Button type="button" variant="outline" onClick={copy} className="h-11 w-full rounded-full font-bold">
        {copied === 'yes' ? 'Link copied' : 'Or copy the link'}
      </Button>
      <p role="status" className={copied ? 'break-all text-xs' : 'sr-only'}>
        {copied === 'yes' && 'Paste it in Chrome or Safari.'}
        {copied === 'failed' && `Press and hold to copy: ${link}`}
      </p>
    </section>
  );
}
