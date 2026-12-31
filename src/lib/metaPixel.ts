/**
 * The Meta pixel, which tells us which ads bring sign-ups and purchases.
 *
 * - Nothing loads until the visitor allows it. The answer is a cookie shared with
 *   the landing site (prepyo-landing/src/components/MetaPixel.astro: keep in step).
 * - Learner pages send nothing: their addresses name institutions and score reports.
 *   So automatic events and page views on navigation are off, and only trackAd() sends.
 */
export const PIXEL_ID = '3100046703664317';
const LIVE_HOST = 'dashboard.prepyo.online';
const COOKIE = 'prepyo-ads';

interface Fbq {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
}

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

export type AdConsent = 'yes' | 'no';

export function adConsent(): AdConsent | null {
  return (/(?:^|;\s*)prepyo-ads=(yes|no)(?:;|$)/.exec(document.cookie)?.[1] as AdConsent) ?? null;
}

const live = () => window.location.hostname === LIVE_HOST;
const cookieScope = () => `; path=/; samesite=lax${live() ? '; domain=.prepyo.online; secure' : ''}`;

export function setAdConsent(choice: AdConsent) {
  document.cookie = `${COOKIE}=${choice}; max-age=15552000${cookieScope()}`;
  if (choice === 'no') {
    for (const name of ['_fbp', '_fbc']) document.cookie = `${name}=; max-age=0${cookieScope()}`;
  }
}

function pixel(): Fbq {
  if (window.fbq) return window.fbq;
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.disablePushState = true;
  window.fbq = window._fbq = fbq;
  fbq('set', 'autoConfig', false, PIXEL_ID);
  fbq('init', PIXEL_ID);
  // Elsewhere (localhost, staging) events only queue here, so tests never reach the ad account.
  if (live()) {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }
  return fbq;
}

/** Sends one event, if the visitor allowed it. Never pass a name, email, answer or score. */
export function trackAd(
  event: 'PageView' | 'CompleteRegistration' | 'Purchase',
  params: { value?: number; currency?: string } = {},
  eventID?: string,
) {
  if (adConsent() !== 'yes') return;
  pixel()('track', event, params, ...(eventID ? [{ eventID }] : []));
}

/** Whether a sign-in just created the account: Google sign-in and sign-up are one button. */
export function isNewAccount(createdAt: string, now = Date.now()): boolean {
  return Math.abs(now - Date.parse(createdAt)) < 2 * 60 * 1000;
}
