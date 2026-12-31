import { planCurrency } from '@/lib/subscriptions';

/** GET /subscriptions/checkout-options (billing/paddle.go). */
export interface CheckoutOptions {
  /** ISO country of the learner's IP, or '' when the server could not tell. */
  country: string;
  /** Null until Paddle is configured on the server. */
  paddle: PaddleConfig | null;
}

export interface PaddleConfig {
  environment: 'sandbox' | 'production';
  clientToken: string;
  /** plan id -> Paddle price id */
  prices: Record<string, string>;
  /** Plans whose price renews until cancelled; the others are paid once. */
  renewing?: string[];
}

/** What a card buyer must know before paying for a plan that renews, or null for a one-time price. */
export function renewalNote(planId: string, options?: CheckoutOptions | null): string | null {
  if (!options?.paddle?.renewing?.includes(planId)) return null;
  return `Renews automatically every ${planId.endsWith('_annual') ? 'year' : 'month'}. Cancel anytime.`;
}

/** The learner's country: the IP's, else the browser's timezone for the two local-payment countries. */
export function learnerCountry(country: string, timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone): string {
  if (country) return country;
  if (timeZone === 'Asia/Kathmandu' || timeZone === 'Asia/Katmandu') return 'NP';
  if (timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') return 'IN';
  return '';
}

/**
 * The Paddle price this learner pays planId with, or null for the local QR checkout:
 * eSewa/Khalti for an NPR plan in Nepal, UPI for an INR plan in India. Every other
 * country, and a plan not in the country's own currency, goes to Paddle, which
 * charges the plan's priceUSD. An unknown country keeps the local checkout.
 */
export function paddlePriceFor(planId: string, options?: CheckoutOptions | null, timeZone?: string): string | null {
  const priceId = options?.paddle?.prices[planId];
  if (!priceId) return null;
  const currency = planCurrency(planId);
  if (currency === 'CAD') return priceId; // no local method takes dollars
  const country = learnerCountry(options!.country, timeZone);
  const local = country === '' || (country === 'NP' && currency === 'NPR') || (country === 'IN' && currency === 'INR');
  return local ? null : priceId;
}

// Paddle.js v2, loaded on first use. Only what we call is typed.
interface PaddleEvent {
  name?: string;
  data?: PaddleSale;
}

/** The paid checkout, as Paddle reports it. `total` is in dollars, not cents. */
export interface PaddleSale {
  transaction_id?: string;
  currency_code?: string;
  totals?: { total?: number };
}

interface PaddleJS {
  Environment: { set: (env: string) => void };
  Initialize: (opts: { token: string; eventCallback: (e: PaddleEvent) => void }) => void;
  Checkout: { open: (opts: unknown) => void };
}

declare global {
  interface Window {
    Paddle?: PaddleJS;
  }
}

let loading: Promise<PaddleJS> | null = null;
let onCompleted: ((sale?: PaddleSale) => void) | null = null;

function loadPaddle(config: PaddleConfig): Promise<PaddleJS> {
  loading ??= new Promise<PaddleJS>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.async = true;
    script.onload = () => {
      const paddle = window.Paddle;
      if (!paddle) return reject(new Error('Card checkout did not load.'));
      if (config.environment === 'sandbox') paddle.Environment.set('sandbox');
      paddle.Initialize({
        token: config.clientToken,
        eventCallback: e => {
          if (e.name === 'checkout.completed') onCompleted?.(e.data);
        },
      });
      resolve(paddle);
    };
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('Card checkout could not load. Check your connection and try again.'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Opens Paddle's overlay. The webhook grants the plan from customData (billing/paddle.go). */
export async function openPaddleCheckout(
  config: PaddleConfig,
  args: { priceId: string; planId: string; userId: string; email?: string; onCompleted: (sale?: PaddleSale) => void },
) {
  const paddle = await loadPaddle(config);
  onCompleted = args.onCompleted;
  paddle.Checkout.open({
    settings: { variant: 'one-page' },
    items: [{ priceId: args.priceId, quantity: 1 }],
    ...(args.email && { customer: { email: args.email } }),
    customData: { userId: args.userId, planId: args.planId },
  });
}
