import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SubscriptionPageSkeleton } from '@/components/layout/PageSkeleton';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { ExamType, isCdsSchemaExam, isInstitutionStudent, SubscriptionPlan } from '@/lib/types';
import { errorMessage } from '@/lib/api';
import { useCheckoutOptions, useSubscriptionPlans } from '@/lib/hooks/useResources';
import { paddlePriceFor, renewalNote } from '@/lib/paddle';
import { buildSubscriptionCards, formatCardPrice, formatPlanName, formatPlanPrice, nextPrice, perDayNote, planCurrency, savingOn, upgradeHeadlineFor } from '@/lib/subscriptions';
import QRPaymentCheckoutDialog from '@/components/subscription/QRPaymentCheckoutDialog';
import QueuedPlansCard from '@/components/subscription/QueuedPlansCard';
import RenewalCard from '@/components/subscription/RenewalCard';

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
  // Sold for the exams whose full mocks are counted; the TCF/TEF packs are their own.
  const mockPacks = exam === 'IELTS' || exam === 'PTE' || exam === 'FRENCH'
    ? (plansQuery.data?.mockPacks ?? []).filter(pack => (planCurrency(pack.id) === 'CAD') === (exam === 'FRENCH'))
    : [];
  const packLeft = (exam === 'FRENCH' ? user?.subscription?.frenchPackLeft : user?.subscription?.mockPackLeft) ?? 0;
  const loading = plansQuery.isPending;
  const loadError = plansQuery.error
    ? errorMessage(plansQuery.error, 'Could not load plans.')
    : null;

  const cards = buildSubscriptionCards(exam, plans, hasActivePaidPlan ? currentPlanId : null);

  // A learner who pays through Paddle sees the plan's dollar price, which Paddle charges.
  const checkout = useCheckoutOptions();
  const paddleFor = (plan: SubscriptionPlan) =>
    plan.id !== 'free' && Boolean(plan.priceUSD) && Boolean(paddlePriceFor(plan.id, checkout.data));
  const priceOf = (plan: SubscriptionPlan, fallback: string) => (paddleFor(plan) ? formatCardPrice(plan.id, plan.priceUSD) : fallback);
  const paysByPaddle = cards.some(c => paddleFor(c.plan));

  const handleOpenCheckout = (plan: SubscriptionPlan) => {
    setSelectedPlan({ ...plan, name: formatPlanName(plan.name || plan.id) });
    setCheckoutModalOpen(true);
  };

  const isFrench = exam === 'FRENCH';
  // Defence and French plans open checkout only once the server lists them on sale;
  // French (CAD) also needs Paddle, since no local method takes dollars.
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
        {/* No summary line: what each plan gives is on its card, so the free plan is never promised a paid one's limits. */}
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">{upgradeHeadlineFor(exam)}</h1>
      </div>

      {/* Accepted payment methods / INR pricing note */}
      {paysByPaddle ? (
        <p className="px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-1.5 text-center text-xs sm:text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
          {isFrench ? 'Canadian dollars' : 'US dollars'} · card, PayPal, Apple Pay or Google Pay
        </p>
      ) : isFrench ? (
        <p className="px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-1.5 text-center text-xs sm:text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
          Canadian dollars · card payment opens soon
        </p>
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
            {cards.map(({ plan, title, badge: label, highlight, price, monthly, per, features }) => {
              const saving = savingOn(plan, monthly, paddleFor(plan));
              const perDay = perDayNote(plan, paddleFor(plan));
              const next = nextPrice(plan, paddleFor(plan));
              const badge = saving ? `Save ${saving.percent}%` : label;
              return (
              <Card
                key={plan.id}
                className={`relative flex flex-col rounded-2xl p-6 sm:p-7 ${highlight ? 'border-primary ring-1 ring-primary/40' : ''}`}
              >
                {/* On the top edge, so every card's title and price stay level. */}
                {badge && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border bg-card px-3 py-0.5 text-xs font-semibold ${
                      highlight ? 'border-primary/50 text-primary' : 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
                {/* Name, price, benefits, then the button at the bottom, level across the cards. */}
                <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
                  {saving && (
                    <s className="relative whitespace-nowrap text-xl font-semibold text-foreground/80 no-underline before:absolute before:inset-x-0 before:top-1/2 before:h-[1.5px] before:-rotate-12 before:bg-red-600 before:content-[''] dark:before:bg-red-500"><span className="sr-only">{saving.months} months paid monthly: </span>{saving.total}</s>
                  )}
                  {/* The coming price; the red line below says so. A pass with a saving already has its own crossed-out total. */}
                  {!saving && next && (
                    <s className="relative whitespace-nowrap text-xl font-semibold text-foreground/80 no-underline before:absolute before:inset-x-0 before:top-1/2 before:h-[1.5px] before:-rotate-12 before:bg-red-600 before:content-[''] dark:before:bg-red-500"><span className="sr-only">Coming price: </span>{next}</s>
                  )}
                  <span className="font-display text-3xl font-bold text-foreground">{priceOf(plan, price)}</span>
                  {per && <span className="text-sm text-muted-foreground">{per}</span>}
                </p>
                {saving && <p className="mt-1 text-xs text-muted-foreground">vs {saving.months} months paid monthly</p>}
                {perDay && <p className="mt-1 text-xs text-muted-foreground">{perDay}</p>}
                {next && <p className="mt-2 text-sm font-semibold text-red-700 dark:text-red-400">Goes up to {next} soon</p>}
                <ul className="mt-5 flex-1 space-y-2.5 border-t border-border pt-5">
                  {features.map(feature => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={buttonDisabled(plan)}
                  onClick={() => handleOpenCheckout(plan)}
                  className={`mt-6 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-default ${
                    plan.id === 'free' || buttonDisabled(plan)
                      ? 'bg-muted text-muted-foreground'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  {buttonLabel(plan)}
                </button>
                {paddleFor(plan) && !buttonDisabled(plan) && renewalNote(plan.id, checkout.data) && (
                  <p className="mt-2 text-center text-xs text-muted-foreground">{renewalNote(plan.id, checkout.data)}</p>
                )}
              </Card>
              );
            })}
          </div>
        )}
      </div>

      {mockPacks.length > 0 && (
        <section aria-labelledby="mock-packs" className="w-full px-3 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl">
            <h2 id="mock-packs" className="text-lg sm:text-xl font-extrabold text-foreground">Only need mock tests?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Full {isFrench ? 'TCF or TEF Canada' : 'IELTS or PTE'} mocks with AI scoring. Pay once, no expiry. They are used after the mocks in your plan.
              {packLeft > 0 && <strong className="font-bold text-foreground"> You have {packLeft} left.</strong>}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {mockPacks.map(pack => (
                <Card key={pack.id} className="flex flex-col p-5">
                  <h3 className="text-base font-extrabold text-foreground">{pack.name}</h3>
                  <p className="mt-2 font-display text-3xl font-black text-foreground">{priceOf(pack, formatPlanPrice(pack, exam))}</p>
                  <p className="mt-1 text-xs font-semibold text-muted-foreground">
                    {paddleFor(pack)
                      ? `About ${isFrench ? 'CAD' : 'USD'} ${((pack.priceUSD ?? 0) / (pack.mockCredits || 1)).toFixed(2)} a mock`
                      : isFrench
                        ? `About CAD ${(pack.priceNPR / (pack.mockCredits || 1)).toFixed(2)} a mock`
                        : `About NPR ${Math.round(pack.priceNPR / (pack.mockCredits || 1))} a mock`}
                  </p>
                  <button
                    type="button"
                    // No local method takes Canadian dollars.
                    disabled={isFrench && !paddleFor(pack)}
                    onClick={() => handleOpenCheckout(pack)}
                    className="mt-4 w-full rounded-xl border border-primary px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary/10 disabled:cursor-default disabled:border-border disabled:text-muted-foreground disabled:hover:bg-transparent"
                  >
                    {isFrench && !paddleFor(pack) ? 'Card payment coming soon' : `Buy ${pack.mockCredits} mocks`}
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

      <RenewalCard />

      {/* QR Payment Checkout */}
      <QRPaymentCheckoutDialog
        open={checkoutModalOpen}
        onOpenChange={setCheckoutModalOpen}
        selectedPlan={selectedPlan}
      />
    </div>
  );
}
