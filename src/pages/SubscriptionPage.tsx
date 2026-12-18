import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Check, AlertCircle, ShieldCheck } from 'lucide-react';
import { SubscriptionPageSkeleton } from '@/components/layout/PageSkeleton';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { ExamType, isCdsSchemaExam, isInstitutionStudent, SubscriptionPlan } from '@/lib/types';
import { errorMessage } from '@/lib/api';
import { useCheckoutOptions, useSubscriptionPlans } from '@/lib/hooks/useResources';
import { paddlePriceFor } from '@/lib/paddle';
import { buildSubscriptionCards, formatPlanName, formatPlanPrice, upgradeHeadlineFor, upgradeSummaryFor } from '@/lib/subscriptions';
import QRPaymentCheckoutDialog from '@/components/subscription/QRPaymentCheckoutDialog';
import QueuedPlansCard from '@/components/subscription/QueuedPlansCard';

/** A consultancy's students are on its plan: they never see this page. */
export default function SubscriptionPage() {
  const { user } = useApp();
  if (isInstitutionStudent(user)) return <Navigate to="/dashboard" replace />;
  return <SubscriptionPlans />;
}

function SubscriptionPlans() {
  const { user, activeExam } = useApp();

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);

  const exam: ExamType = activeExam ?? user?.targetExam ?? 'PTE';
  const isDefenceExam = isCdsSchemaExam(exam);
  const currentPlanId = user?.subscription?.planId ?? user?.planId;
  const hasActivePaidPlan = Boolean(
    user?.paidPlanActive || (user?.subscription?.isActive && currentPlanId && currentPlanId !== 'free'),
  );

  const plansQuery = useSubscriptionPlans();
  const plans = plansQuery.data?.plans ?? [];
  // Sold for the two exams whose full mocks are counted.
  const mockPacks = exam === 'IELTS' || exam === 'PTE' ? (plansQuery.data?.mockPacks ?? []) : [];
  const packLeft = user?.subscription?.mockPackLeft ?? 0;
  const loading = plansQuery.isPending;
  const loadError = plansQuery.error
    ? errorMessage(plansQuery.error, 'Could not load plans.')
    : null;

  const cards = buildSubscriptionCards(exam, plans, hasActivePaidPlan ? currentPlanId : null);

  // A learner who pays through Paddle sees the plan's US dollar price, which Paddle charges.
  const checkout = useCheckoutOptions();
  const paddleFor = (plan: SubscriptionPlan) =>
    plan.id !== 'free' && Boolean(plan.priceUSD) && Boolean(paddlePriceFor(plan.id, checkout.data));
  const priceOf = (plan: SubscriptionPlan, fallback: string) => (paddleFor(plan) ? `USD ${plan.priceUSD}` : fallback);
  const paysByPaddle = cards.some(c => paddleFor(c.plan));

  const handleOpenCheckout = (plan: SubscriptionPlan) => {
    setSelectedPlan({ ...plan, name: formatPlanName(plan.name || plan.id) });
    setCheckoutModalOpen(true);
  };

  const isFrench = exam === 'FRENCH';
  // Defence and French plans open checkout only once the server lists them on sale;
  // French (USD) also needs Paddle, since no local method takes dollars.
  const isServerOnSale = (plan: SubscriptionPlan) =>
    !(isDefenceExam || isFrench) || (plans.some(p => p.id === plan.id) && (!isFrench || paddleFor(plan)));
  const coveredByFrenchPass = hasActivePaidPlan && currentPlanId === 'french_annual';
  const coveredByGlobalPremium = isDefenceExam && hasActivePaidPlan && currentPlanId === 'elite';
  const coveredByAnnualPass = hasActivePaidPlan && currentPlanId === 'cds_annual';
  const coveredByNccPass = hasActivePaidPlan && currentPlanId === 'ncc_pass';

  // Everyone has the free plan without paying, so it is never bought.
  // Defence plans (CDS & NCC) are priced in INR and only open checkout when listed on sale by the server.
  const buttonLabel = (plan: SubscriptionPlan) => {
    if (currentPlanId === plan.id) return 'Current Plan';
    if (plan.id === 'free') return 'Continue for free';
    if (coveredByGlobalPremium) return 'Included with Premium';
    if (plan.id === 'cds_monthly' && coveredByAnnualPass) return 'Included with 1-Year Pass';
    if (plan.id === 'ncc_monthly' && coveredByNccPass) return 'Included with 3-Year Pass';
    if (plan.id === 'french_monthly' && coveredByFrenchPass) return 'Included with 1-Year Pass';
    if (!isServerOnSale(plan)) return isFrench ? 'Card payment coming soon' : 'INR checkout coming soon';
    return `Get ${formatPlanName(plan.name)}`;
  };
  const buttonDisabled = (plan: SubscriptionPlan) =>
    plan.id === 'free' ||
    currentPlanId === plan.id ||
    coveredByGlobalPremium ||
    (plan.id === 'cds_monthly' && coveredByAnnualPass) ||
    (plan.id === 'ncc_monthly' && coveredByNccPass) ||
    (plan.id === 'french_monthly' && coveredByFrenchPass) ||
    !isServerOnSale(plan);

  if (loading && plans.length === 0) {
    return <SubscriptionPageSkeleton />;
  }

  return (
    <div className="w-full pt-5 sm:pt-8 pb-16 space-y-4 sm:space-y-6">
      <QueuedPlansCard />

      <div className="px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="font-display text-2xl sm:text-3xl font-black text-foreground">{upgradeHeadlineFor(exam)}</h1>
        <p className="mt-1.5 text-sm sm:text-base text-muted-foreground">{upgradeSummaryFor(exam)}</p>
      </div>

      {/* Accepted payment methods / INR pricing note */}
      {paysByPaddle ? (
        <div className="px-4 sm:px-6 lg:px-8 flex justify-center">
          <div className="inline-flex max-w-2xl items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-2.5 text-xs sm:text-sm font-medium text-sky-950 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-100">
            <ShieldCheck className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span>Priced in US dollars. Pay by card, PayPal, Apple Pay or Google Pay; your purchase starts as soon as the payment goes through.</span>
          </div>
        </div>
      ) : isFrench ? (
        <div className="px-4 sm:px-6 lg:px-8 flex justify-center">
          <div className="inline-flex max-w-2xl items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-4 py-2.5 text-xs sm:text-sm font-medium text-sky-950 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-100">
            <ShieldCheck className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span>Priced in US dollars. Card payment opens soon; until then, start free.</span>
          </div>
        </div>
      ) : isDefenceExam ? (
        <div className="px-4 sm:px-6 lg:px-8 flex justify-center">
          <div className="inline-flex max-w-2xl items-center gap-2.5 rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-2.5 text-xs sm:text-sm font-medium text-blue-950 dark:border-blue-800/60 dark:bg-blue-950/30 dark:text-blue-100">
            <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <span>
              {coveredByGlobalPremium
                ? `Your active Premium plan already unlocks all ${exam === 'CDS' ? 'CDS' : 'NCC'} practice and mock tests.`
                : 'Priced in Indian Rupees (INR). Pay by UPI: scan the QR or open your UPI app, and your pass starts as soon as the payment is confirmed.'}
            </span>
          </div>
        </div>
      ) : (
        <div className="px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-2 sm:gap-3">
          <span className="text-xs sm:text-[15px] font-bold uppercase tracking-wider text-muted-foreground">Supported Payment Methods</span>
          <div className="flex flex-nowrap sm:flex-wrap items-center justify-center gap-x-5 sm:gap-x-10 gap-y-4">
            <img src="/images/esewa-logo.png" alt="eSewa" className="h-5 sm:h-8 w-auto dark:hidden" />
            <img src="/images/esewa-logo-dark.png" alt="eSewa" className="h-5 sm:h-8 w-auto hidden dark:block" />
            <img src="/images/khalti-logo.svg" alt="Khalti" className="h-6 sm:h-9 w-auto dark:brightness-125" />
            <span className="flex items-center gap-1 sm:gap-1.5 text-[#1B3A6B] dark:text-[#7FA9E6]">
              <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-8 sm:w-8" fill="currentColor" aria-hidden="true"><path d="M16 3 3 10v2.4h26V10L16 3Z" /><rect x="6" y="14.5" width="3" height="9" rx=".6" /><rect x="11.6" y="14.5" width="3" height="9" rx=".6" /><rect x="17.2" y="14.5" width="3" height="9" rx=".6" /><rect x="22.8" y="14.5" width="3" height="9" rx=".6" /><rect x="3" y="25.4" width="26" height="3.2" rx=".8" /></svg>
              <span className="leading-none">
                <span className="block font-extrabold text-sm sm:text-lg tracking-tight">All Banks</span>
                <span className="hidden sm:block text-xs font-semibold text-muted-foreground -mt-0.5">Supported</span>
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Plans grid */}
      <div className="w-full px-3 sm:px-6 lg:px-8 space-y-6">
        {loadError ? (
          <Card className="p-12 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
            <CardTitle className="text-base">Plans unavailable</CardTitle>
            <CardDescription>{loadError}</CardDescription>
          </Card>
        ) : (
          <div
            className={`mx-auto grid w-full grid-cols-1 gap-4 sm:gap-5 ${
              cards.length >= 3 ? 'max-w-5xl md:grid-cols-3' : 'max-w-4xl md:grid-cols-2'
            }`}
            aria-label="Subscription plans"
          >
            {cards.map(({ plan, title, badge, highlight, blurb, price, per, note, features }) => (
              <Card
                key={plan.id}
                className={`relative flex flex-col p-5 sm:p-7 ${highlight ? 'border-primary/40 shadow-md' : ''}`}
              >
                {badge && (
                  <span className="absolute -top-3 left-5 rounded-full bg-primary px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-primary-foreground shadow-xs">
                    {badge}
                  </span>
                )}
                <h2 className="text-lg sm:text-xl font-extrabold text-foreground">{title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{blurb}</p>
                <p className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl sm:text-5xl font-black text-foreground">{priceOf(plan, price)}</span>
                  {per && <span className="text-sm font-bold text-muted-foreground">{per}</span>}
                </p>
                <p className="mt-4 text-xs font-semibold text-foreground/80">{note}</p>
                <ul className="mt-4 flex-1 space-y-3">
                  {features.map(feature => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-foreground/90">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 stroke-[2.5]" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={buttonDisabled(plan)}
                  onClick={() => handleOpenCheckout(plan)}
                  className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-bold transition-colors disabled:cursor-default disabled:opacity-60 ${
                    plan.id === 'free'
                      ? 'border border-border bg-background text-foreground'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  {buttonLabel(plan)}
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {mockPacks.length > 0 && (
        <section aria-labelledby="mock-packs" className="w-full px-3 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <h2 id="mock-packs" className="text-lg sm:text-xl font-extrabold text-foreground">Only need mock tests?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Full IELTS or PTE mocks with AI scoring. Pay once, no expiry. They are used after the mocks in your plan.
              {packLeft > 0 && <strong className="font-bold text-foreground"> You have {packLeft} left.</strong>}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {mockPacks.map(pack => (
                <Card key={pack.id} className="flex flex-col p-5">
                  <h3 className="text-base font-extrabold text-foreground">{pack.name}</h3>
                  <p className="mt-2 font-display text-3xl font-black text-foreground">{priceOf(pack, formatPlanPrice(pack, exam))}</p>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {paddleFor(pack)
                      ? `About USD ${((pack.priceUSD ?? 0) / (pack.mockCredits || 1)).toFixed(2)} a mock`
                      : `About NPR ${Math.round(pack.priceNPR / (pack.mockCredits || 1))} a mock`}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(pack)}
                    className="mt-4 w-full rounded-xl border border-primary px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
                  >
                    Buy {pack.mockCredits} mocks
                  </button>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <p className="px-4 text-center text-[11px] text-muted-foreground">
        Payment method chosen by your country, from{' '}
        <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline">
          IP Geolocation by DB-IP
        </a>
      </p>

      {/* QR Payment Checkout */}
      <QRPaymentCheckoutDialog
        open={checkoutModalOpen}
        onOpenChange={setCheckoutModalOpen}
        selectedPlan={selectedPlan}
      />
    </div>
  );
}
