import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Gift, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isInstitutionStudent, UserProfile } from '@/lib/types';
import { formatExamDate } from '@/lib/dates';
import { formatPlanName, usagePercent } from '@/lib/subscriptions';

interface CurrentPlanCardProps {
  user?: UserProfile | null;
  /** False where nothing is AI-marked (CDS and NCC are multiple choice): the AI gradings quota is hidden,
   *  and practice shows as unlimited, as the server leaves CDS and NCC practice unlimited on every plan.
   *  Their mocks are not counted either (unlimited on a paid plan, one free: the mock list says so), so
   *  the full mock quota is hidden too. */
  aiGraded?: boolean;
}

/** "2026-09-23" → "Sep 23, 2026", and whole days from today (null if unparseable). */
function describeValidUntil(value?: string): { label: string; daysLeft: number | null } | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return { label: value, daysLeft: null };
  const end = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return {
    label: end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    daysLeft: Math.round((end.getTime() - today.getTime()) / 86_400_000),
  };
}

type Tone = 'ok' | 'low' | 'out';

/** Low from 80% used, out at 100%. */
function toneFor(percentUsed: number): Tone {
  if (percentUsed >= 100) return 'out';
  if (percentUsed >= 80) return 'low';
  return 'ok';
}

export default function CurrentPlanCard({ user, aiGraded = true }: CurrentPlanCardProps) {
  const sub = user?.subscription;
  if (!sub) return <CurrentPlanCardSkeleton />;

  // A consultancy's student is on its plan: no plan page to open, nothing to upgrade.
  // Their access is the credit the consultancy activated them with, not a learner plan.
  const institution = isInstitutionStudent(user);
  const membership = user?.institution;
  const activated = Boolean(membership?.accessUntil && new Date(membership.accessUntil).getTime() > Date.now());
  const notActivated = institution && !activated;
  const planName = membership ? membership.name : formatPlanName(sub.planName || sub.planId);
  const isActive = institution ? activated : sub.isActive;
  const isFree = !institution && sub.planId === 'free';
  const validity = institution
    ? activated
      ? describeValidUntil(membership?.accessUntil ?? undefined)
      : null
    : describeValidUntil(sub.validUntil);
  const consultancy = membership?.name ?? 'your consultancy';
  // What the date line says with no end date.
  const practiceUnlimited = sub.unlimited || !aiGraded;
  const noDate = notActivated ? `Not activated yet: ask ${consultancy} to activate you for AI marking` : isFree ? 'Free plan' : 'Active subscription';
  // EPS-TOPIK and JLPT are multiple choice, so there are no AI gradings to count. JLPT mocks are
  // unlimited on a paid plan (mocks.submit on the server); EPS-TOPIK has none for learners.
  const exam = user?.targetExam;
  const showGradings = aiGraded && exam !== 'JLPT' && exam !== 'EPS_TOPIK';
  const mocksUnlimited = exam === 'JLPT' && sub.planId !== 'free';
  // An institution's full mocks are paid in AI credits, so there is no count to show.
  const showMocks = aiGraded && !sub.fullMocksFromPool && exam !== 'EPS_TOPIK';
  const lockedHint = `Ask ${consultancy} to activate you`;

  // Usage is shown as a share of the allowance, never as counts.
  const subTestsPercent = usagePercent(
    sub.dailySubTestsUsed ?? sub.dailyEvaluationsUsed ?? 0,
    sub.dailySubTestsLimit ?? sub.dailyEvaluationsLimit ?? 0,
  );
  const packLeft = (exam === 'FRENCH' ? sub.frenchPackLeft : sub.mockPackLeft) ?? 0;
  const mocksPercent = usagePercent(sub.mockTestsUsed, sub.totalMockTestsAllowed + packLeft);
  const gradingsPercent = usagePercent(sub.aiGradingsUsed ?? 0, sub.aiGradingsLimit ?? 0);

  return (
    <>
    <CompactPlanCard
      planName={planName}
      isActive={isActive}
      isFree={isFree}
      notActivated={notActivated}
      noDate={noDate}
      linked={!institution}
      bonusDays={sub.bonusDays}
      validity={validity}
      quotas={[
        { label: 'Practice', percentUsed: subTestsPercent, unlimited: practiceUnlimited },
        ...(showGradings ? [{ label: 'AI grading', percentUsed: gradingsPercent, locked: notActivated }] : []),
        ...(showMocks ? [{ label: 'Mocks', percentUsed: mocksPercent, unlimited: mocksUnlimited, locked: notActivated }] : []),
      ]}
    />
    <div className="relative hidden w-full overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-xs transition-shadow duration-300 hover:shadow-md dark:border-white/10 dark:bg-[#12161c] sm:block sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-br from-primary/10 via-indigo-500/10 to-transparent blur-3xl" />

      <div className="relative z-10 space-y-4">
        {/* Header: Plan Information + Action Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-indigo-600 text-white shadow-md shadow-primary/20">
              <PlanBadgeIcon className="h-7 w-7 sm:h-8 sm:w-8" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Your plan
                </span>
                {isActive ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/60 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:border-emerald-700/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </span>
                    Active
                  </span>
                ) : notActivated ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:border-amber-700/50 dark:bg-amber-950/50 dark:text-amber-300">
                    <Lock className="h-3 w-3" /> Not activated
                  </span>
                ) : (
                  <Badge variant="destructive" className="px-2 py-0.5 text-xs">
                    Expired
                  </Badge>
                )}
                {sub.bonusDays > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200/60 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-600 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-400">
                    <Gift className="h-3 w-3" />+{sub.bonusDays} bonus days
                  </span>
                )}
              </div>
              <h3 className="truncate font-display text-xl sm:text-2xl font-black tracking-tight text-foreground">{planName}</h3>
              <p className="text-xs font-medium text-muted-foreground">
                {validity ? (
                  <>
                    Until {validity.label}
                    {validity.daysLeft !== null && validity.daysLeft >= 0 && (
                      <span
                        className={`ml-1.5 font-bold ${
                          validity.daysLeft <= 5 ? 'text-amber-600 dark:text-amber-400' : 'text-foreground/70'
                        }`}
                      >
                        · {validity.daysLeft === 0 ? 'ends today' : `${validity.daysLeft} day${validity.daysLeft === 1 ? '' : 's'} left`}
                      </span>
                    )}
                  </>
                ) : (
                  noDate
                )}
              </p>
            </div>
          </div>

          {!institution && (
          <Button
            asChild
            variant={isFree ? 'nepal' : 'outline'}
            className="group/btn h-10 rounded-xl px-5 text-xs sm:text-sm font-bold shadow-xs shrink-0 self-start sm:self-auto"
          >
            <Link to="/subscription">
              {isFree ? 'Upgrade plan' : 'Manage plan'}
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover/btn:translate-x-1 ml-1.5" />
            </Link>
          </Button>
          )}
        </div>

        {/* Quota Gauges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-border/60">
          <QuotaGauge
            title="Practice sub-tests"
            percentUsed={subTestsPercent}
            unlimited={practiceUnlimited}
            period="today"
            hint="Resets at midnight"
            accent="text-indigo-500"
          />

          {showGradings && (
          <QuotaGauge
            title="AI gradings"
            percentUsed={gradingsPercent}
            period={sub.aiGradingsPeriod === 'day' ? 'today' : sub.aiGradingsPeriod === 'month' ? 'this month' : 'this plan'}
            hint={
              sub.aiGradingsPeriod === 'day'
                ? 'Speaking & writing · resets at midnight'
                : sub.aiGradingsRenewOn
                  ? `Speaking & writing · renews ${formatExamDate(sub.aiGradingsRenewOn)}`
                  : 'Speaking & writing'
            }
            accent="text-emerald-500"
            locked={notActivated ? lockedHint : undefined}
          />
          )}

          {showMocks && (
            <QuotaGauge
              title="Full mock tests"
              percentUsed={mocksPercent}
              unlimited={mocksUnlimited}
              period={isFree ? 'in total' : 'this month'}
              hint={packLeft > 0 ? `Includes ${packLeft} bought` : isFree ? 'Included with your account' : 'Renews on the 1st'}
              accent="text-violet-500"
              locked={notActivated ? lockedHint : undefined}
            />
          )}
        </div>
      </div>
    </div>
    </>
  );
}

interface CompactPlanCardProps {
  planName: string;
  isActive: boolean;
  isFree: boolean;
  /** A consultancy's student it has not activated with a credit. */
  notActivated: boolean;
  /** The date line with no end date. */
  noDate: string;
  /** Opens the plan page when tapped; off for a consultancy's student. */
  linked: boolean;
  bonusDays: number;
  validity: { label: string; daysLeft: number | null } | null;
  quotas: { label: string; percentUsed: number; unlimited?: boolean; locked?: boolean }[];
}

/**
 * The plan card on a phone. The desktop card's badges, date line and button
 * wrapped onto five lines at this width, so here the plan is one tappable
 * row and the three gauges are one strip of numbers.
 */
function CompactPlanCard({ planName, isActive, isFree, notActivated, noDate, linked, bonusDays, validity, quotas }: CompactPlanCardProps) {
  const when = validity
    ? validity.daysLeft === null
      ? `Until ${validity.label}`
      : validity.daysLeft < 0
        ? `Ended ${validity.label}`
        : validity.daysLeft === 0
          ? 'Ends today'
          : `${validity.daysLeft} day${validity.daysLeft === 1 ? '' : 's'} left · until ${validity.label}`
    : noDate;
  const endingSoon = validity?.daysLeft != null && validity.daysLeft <= 5;

  const className =
    'block rounded-2xl border border-border/80 bg-card p-4 shadow-xs transition-transform active:scale-[0.99] dark:border-white/10 dark:bg-[#12161c] sm:hidden [-webkit-tap-highlight-color:transparent]';
  const body = (
    <>
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
          <PlanBadgeIcon className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-display text-base font-extrabold text-foreground">{planName}</span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-bold ${
                isActive
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : notActivated
                    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : notActivated ? 'bg-amber-500' : 'bg-rose-500'}`} />
              {isActive ? 'Active' : notActivated ? 'Not activated' : 'Expired'}
            </span>
          </div>
          <p className={`truncate text-xs ${endingSoon ? 'font-semibold text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
            {when}
          </p>
        </div>
        {!linked ? null : isFree ? (
          <span className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">Upgrade</span>
        ) : (
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 divide-x divide-border/70 rounded-xl bg-muted/50 py-2 dark:bg-slate-900/60">
        {quotas.map(quota => {
          const tone = quota.unlimited || quota.locked ? 'ok' : toneFor(quota.percentUsed);
          return (
            <div key={quota.label} className="min-w-0 px-2 text-center">
              <div
                className={`font-display text-sm font-extrabold leading-tight ${
                  tone === 'out'
                    ? 'text-rose-600 dark:text-rose-400'
                    : tone === 'low'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-foreground'
                }`}
              >
                {quota.locked ? (
                  <Lock className="mx-auto h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-label="Not activated" />
                ) : quota.unlimited ? (
                  '∞'
                ) : (
                  `${quota.percentUsed}%`
                )}
              </div>
              <div className="truncate text-xs font-medium text-muted-foreground">{quota.label}</div>
            </div>
          );
        })}
      </div>

      {bonusDays > 0 && (
        <p className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          <Gift className="h-3 w-3" /> +{bonusDays} bonus day{bonusDays === 1 ? '' : 's'} included
        </p>
      )}
    </>
  );
  return linked ? (
    <Link to="/subscription" className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

interface QuotaGaugeProps {
  title: string;
  /** Share of the allowance used, 0-100. */
  percentUsed: number;
  period: string;
  hint: string;
  /** Text colour class for the ring while there is plenty left. */
  accent: string;
  /** No limit: shown as ∞ and never "running low". */
  unlimited?: boolean;
  /** Not open yet (a consultancy's student not activated): shown locked with this hint, not as used up. */
  locked?: string;
}

/** The share used, as the headline, with a ring that fills as it is used. */
function QuotaGauge({ title, percentUsed, period, hint, accent, unlimited = false, locked }: QuotaGaugeProps) {
  if (locked) {
    return (
      <div className="flex items-center justify-center gap-3.5 rounded-xl border border-dashed border-amber-400/50 bg-amber-50/40 p-3 dark:bg-amber-950/10">
        <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full border-[5px] border-muted-foreground/15 text-amber-600 dark:text-amber-400">
          <Lock className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-foreground truncate">{title}</p>
          <p className="mt-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">Not activated</p>
          <p className="mt-0.5 text-xs sm:text-[11px] font-semibold text-muted-foreground/80 truncate">{locked}</p>
        </div>
      </div>
    );
  }
  const tone = unlimited ? 'ok' : toneFor(percentUsed);
  // An unlimited allowance is drawn as a full ring that never runs out.
  const fraction = unlimited ? 1 : percentUsed / 100;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const ring = tone === 'out' ? 'text-rose-500' : tone === 'low' ? 'text-amber-500' : accent;

  return (
    <div className="flex items-center justify-center gap-3.5 rounded-xl border border-border/70 bg-muted/40 p-3 dark:bg-slate-900/50">
      <div className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0">
        <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="24" cy="24" r={radius} fill="none" strokeWidth="5" className="stroke-muted-foreground/15 dark:stroke-zinc-800" />
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            stroke="currentColor"
            strokeDasharray={`${Math.max(0, Math.min(1, fraction)) * circumference} ${circumference}`}
            className={`${ring} transition-[stroke-dasharray] duration-500 ease-out`}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-display text-xs sm:text-sm font-extrabold text-foreground">
          {unlimited ? '∞' : `${percentUsed}%`}
        </span>
      </div>

      <div className="min-w-0">
        <p className="text-xs font-bold text-foreground truncate">{title}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
          {unlimited ? (
            <span className="font-bold text-foreground">Unlimited</span>
          ) : (
            <>
              <span className="font-bold text-foreground">{percentUsed}%</span> used {period}
            </>
          )}
        </p>
        <p
          className={`mt-0.5 text-xs sm:text-[11px] font-semibold truncate ${
            tone === 'out'
              ? 'text-rose-600 dark:text-rose-400'
              : tone === 'low'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-muted-foreground/80'
          }`}
        >
          {unlimited ? 'No limit on your plan' : tone === 'out' ? `All used · ${hint.toLowerCase()}` : tone === 'low' ? `Running low · ${hint.toLowerCase()}` : hint}
        </p>
      </div>
    </div>
  );
}

/** A rosette: the plan as something earned, not a sparkle. */
function PlanBadgeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="m8.5 13.5-2 7 5.5-2.5 5.5 2.5-2-7" fill="currentColor" fillOpacity={0.25} />
      <circle cx="12" cy="9" r="6" fill="currentColor" fillOpacity={0.25} />
      <path d="m12 6.2.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 8.3l2-.3Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CurrentPlanCardSkeleton() {
  return (
    <div className="relative w-full animate-pulse overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-xs dark:border-white/10 dark:bg-[#12161c] sm:p-6">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-muted shrink-0" />
            <div className="space-y-2">
              <div className="h-2.5 w-24 rounded bg-muted" />
              <div className="h-5 w-32 rounded bg-muted" />
              <div className="h-3 w-28 rounded bg-muted" />
            </div>
          </div>
          <div className="h-10 w-28 rounded-xl bg-muted" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-border/60">
          {[0, 1, 2].map(i => (
            <div key={i} className="flex items-center gap-4 rounded-xl bg-muted/30 p-3.5">
              <div className="h-14 w-14 rounded-full bg-muted shrink-0" />
              <div className="space-y-2 min-w-0 flex-1">
                <div className="h-3 w-28 rounded bg-muted" />
                <div className="h-2.5 w-20 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
