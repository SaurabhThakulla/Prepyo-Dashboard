import { ExamType, hasCoach, PaidTier, SubscriptionPlan, SubscriptionState, SubscriptionTier } from './types';

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = ['free', 'weekly', 'pro', 'elite', 'elite_asia', 'cds_monthly', 'cds_annual', 'ncc_monthly', 'ncc_pass', 'french_monthly', 'french_annual'];

/** Tiers checkout accepts. Kept in one place so routes can't drift apart —
 *  the weekly plan was previously rejected by one route and allowed by another. */
export const PAID_TIERS: PaidTier[] = ['weekly', 'pro', 'elite', 'elite_asia', 'cds_monthly', 'cds_annual', 'ncc_monthly', 'ncc_pass', 'french_monthly', 'french_annual'];

/** Plans a learner can pick: Basic (free), Premium (elite, every exam) and
 *  EPS-TOPIK & JLPT Premium (elite_asia). The others are no longer sold;
 *  learners already on them keep them until they end. */
export const PLANS_ON_SALE: SubscriptionTier[] = ['free', 'elite', 'elite_asia', 'cds_monthly', 'cds_annual', 'ncc_monthly', 'ncc_pass'];

/**
 * The primary paid plan offered on an exam: CDS offers CDS Monthly (or CDS
 * 1-Year Pass if already on it), NCC offers NCC Monthly (or the NCC 3-Year
 * Pass if already on it), EPS-TOPIK and JLPT
 * offer their own Premium (unless already on global Premium), and IELTS and PTE offer
 * Premium.
 */
export function premiumPlanIdFor(exam: ExamType, currentPlanId?: string | null): PaidTier {
  if (exam === 'CDS') return currentPlanId === 'cds_annual' ? 'cds_annual' : 'cds_monthly';
  if (exam === 'NCC') return currentPlanId === 'ncc_pass' ? 'ncc_pass' : 'ncc_monthly';
  if (exam === 'FRENCH') return currentPlanId === 'french_annual' ? 'french_annual' : 'french_monthly';
  if (currentPlanId === 'elite') return 'elite';
  return exam === 'EPS_TOPIK' || exam === 'JLPT' ? 'elite_asia' : 'elite';
}

const INR_TIERS = new Set<string>(['cds_monthly', 'cds_annual', 'ncc_monthly', 'ncc_pass']);

const CAD_TIERS = new Set<string>(['french_monthly', 'french_annual', 'french_mocks_5', 'french_mocks_10', 'french_mocks_25']);

/** Currency shown for an exam or plan tier: INR for CDS and NCC, CAD for French, NPR otherwise. */
export function planCurrency(planIdOrExam?: string | null): 'INR' | 'NPR' | 'CAD' {
  if (planIdOrExam === 'FRENCH' || (planIdOrExam && CAD_TIERS.has(planIdOrExam))) return 'CAD';
  if (planIdOrExam === 'CDS' || planIdOrExam === 'NCC' || (planIdOrExam && INR_TIERS.has(planIdOrExam))) {
    return 'INR';
  }
  return 'NPR';
}

/** Formats a plan price with its currency (e.g. "INR 199", "NPR 499", or "Free"). */
export function formatPlanPrice(plan: Pick<SubscriptionPlan, 'id' | 'priceNPR'>, exam?: ExamType): string {
  if (plan.priceNPR === 0) return 'Free';
  const currency = exam ? planCurrency(exam) : planCurrency(plan.id);
  return `${currency} ${plan.priceNPR.toLocaleString('en-US')}`;
}

/** What Paddle charges for a plan (plans.price_usd): Canadian dollars for French, US dollars for the others. */
export function formatCardPrice(planId: string, amount?: number): string {
  return `${planCurrency(planId) === 'CAD' ? 'CAD' : 'USD'} ${amount}`;
}

/** Short upgrade banner subtitle matching what an active exam actually unlocks. */
export function upgradeSummaryFor(exam: ExamType): string {
  if (exam === 'CDS') return 'Unlimited CDS mock tests, full papers & analytics';
  if (exam === 'NCC') return "Unlimited NCC 'B' and 'C' mock tests";
  if (exam === 'FRENCH') return 'Unlimited practice, 40 full mocks a month, more AI marking and Help in English';
  if (exam === 'EPS_TOPIK' || exam === 'JLPT') return 'Unlimited practice, unlimited mock tests and Help in English';
  return 'Unlimited practice and section mocks, full mocks every month and far more AI gradings';
}

/** The plans page headline: what paying unlocks. Full IELTS, PTE and French mocks are capped
 * per month (plans.mock_tests_included), so only the others promise unlimited mocks. */
export function upgradeHeadlineFor(exam: ExamType): string {
  if (exam === 'IELTS' || exam === 'PTE') return 'Practise without limits';
  if (exam === 'FRENCH') return 'Reach your NCLC target';
  return 'Go unlimited';
}

export interface SubscriptionPlanCard {
  plan: SubscriptionPlan;
  title: string;
  blurb: string;
  price: string;
  /** The monthly plan a longer pass is compared with (see savingOn). */
  monthly?: SubscriptionPlan;
  per?: string;
  note: string;
  badge?: string;
  highlight?: boolean;
  features: string[];
}

/**
 * What a longer pass saves against paying monthly for the same time, in the currency shown
 * (`byCard`: Paddle's). Only from prices really charged; null when nothing is saved.
 */
export function savingOn(pass: SubscriptionPlan, monthly: SubscriptionPlan | undefined, byCard: boolean) {
  const amount = (plan: SubscriptionPlan) => (byCard ? plan.priceUSD : plan.priceNPR) ?? 0;
  const months = pass.durationMonths;
  const total = monthly ? amount(monthly) * months : 0;
  if (total <= amount(pass)) return null;
  return {
    months,
    total: byCard ? formatCardPrice(pass.id, total) : formatPlanPrice({ id: pass.id, priceNPR: total }),
    percent: Math.floor(100 - (amount(pass) * 100) / total),
  };
}

/**
 * What each plan will cost once prices are raised, in its own currency. Display only: checkout charges the
 * `plans` rows and Paddle. Remove a plan here if its rise is dropped. Must agree with prepyo-landing/src/data/pricing.ts.
 */
const NEXT_PRICES: Partial<Record<SubscriptionPlan['id'], number>> = {
  french_monthly: 30, french_annual: 149, elite: 999, elite_asia: 599,
  cds_monthly: 499, cds_annual: 2999, ncc_monthly: 299, ncc_pass: 999,
};
/** The same in US dollars: 50% above the prices of 2026-12-29. Fixed, not worked out from the plan, or the notice would never end. */
const NEXT_PRICES_USD: typeof NEXT_PRICES = {
  elite: 21, elite_asia: 14, cds_monthly: 11, cds_annual: 68, ncc_monthly: 6, ncc_pass: 23,
};

/** "CAD 30": the plan's coming price in the currency shown; null once the plan costs it. */
export function nextPrice(plan: SubscriptionPlan, byCard: boolean): string | null {
  const usd = byCard && planCurrency(plan.id) !== 'CAD';
  const next = (usd ? NEXT_PRICES_USD : NEXT_PRICES)[plan.id];
  if (!next || next <= ((usd ? plan.priceUSD : plan.priceNPR) ?? 0)) return null;
  return usd ? formatCardPrice(plan.id, next) : formatPlanPrice({ id: plan.id, priceNPR: next });
}

/** "About NPR 17 a day" for a monthly plan, in the currency shown; null for the free plan and the longer passes. */
export function perDayNote(plan: SubscriptionPlan, byCard: boolean): string | null {
  const price = (byCard ? plan.priceUSD : plan.priceNPR) ?? 0;
  if (plan.durationMonths !== 1 || price <= 0) return null;
  const day = price / planAccessDays(plan);
  const text = (amount: number) => (byCard ? formatCardPrice(plan.id, amount) : formatPlanPrice({ id: plan.id, priceNPR: amount }));
  return day < 1 ? `Less than ${text(1)} a day` : `About ${text(Math.round(day))} a day`;
}

/** Builds exam-appropriate Basic and Paid plan cards for /subscription. */
export function buildSubscriptionCards(
  exam: ExamType,
  serverPlans: SubscriptionPlan[],
  currentPlanId?: string | null,
): SubscriptionPlanCard[] {
  const planFor = (id: SubscriptionPlan['id']) =>
    serverPlans.find(p => p.id === id) ?? DEFAULT_PLANS.find(p => p.id === id)!;

  const freePlan = planFor('free');

  if (exam === 'CDS') {
    const monthly = planFor('cds_monthly');
    const annual = planFor('cds_annual');
    return [
      {
        plan: freePlan,
        title: formatPlanName(freePlan.name),
        blurb: 'Everything you need to start CDS prep',
        price: 'Free',
        note: 'Included with every account. Nothing to buy.',
        features: [
          'Unlimited topic-wise practice across English, GK & Maths',
          '1 free CDS full mock test',
          '1/3 negative marking & 2-hour timer',
          'Detailed answer keys & explanations',
          'Automatic Mistake Notebook',
        ],
      },
      {
        plan: monthly,
        title: formatPlanName(monthly.name),
        badge: 'Recommended',
        highlight: true,
        blurb: 'For IMA, INA, AFA & OTA written prep',
        price: formatPlanPrice(monthly, 'CDS'),
        per: '/ month',
        note: `Paid monthly · ${planAccessDays(monthly)} days access`,
        features: [
          'Everything in Basic',
          'Unlimited full CDS mock tests (English, GK & Maths)',
          'Full score reports & sectional breakdown',
          'CDS access only',
        ],
      },
      {
        plan: annual,
        title: formatPlanName(annual.name),
        badge: 'Best Value',
        blurb: 'Full-year coverage across both CDS (I & II) cycles',
        price: formatPlanPrice(annual, 'CDS'),
        monthly,
        per: '/ year',
        note: `Paid yearly · ${planAccessDays(annual)} days access`,
        features: [
          'Everything in CDS Monthly',
          '365 days of unlimited CDS mock tests',
          'Covers both annual CDS exam cycles',
          'CDS access only',
        ],
      },
    ];
  }

  if (exam === 'NCC') {
    const monthly = planFor('ncc_monthly');
    const pass = planFor('ncc_pass');
    return [
      {
        plan: freePlan,
        title: formatPlanName(freePlan.name),
        blurb: "Everything you need to start NCC 'B' & 'C' prep",
        price: 'Free',
        note: 'Included with every account. Nothing to buy.',
        features: [
          'Unlimited practice sets across Common & Wing subjects',
          "1 free 'B' or 'C' certificate mock test",
          'NCC marking (+2 right, -0.5 wrong) & 3-hour timer',
          'Army, Naval & Air Wing specialised syllabi',
          'Answer keys & Mistake Notebook',
        ],
      },
      {
        plan: monthly,
        title: formatPlanName(monthly.name),
        badge: 'Recommended',
        highlight: true,
        blurb: "For NCC 'B' and 'C' certificate cadets (written paper)",
        price: formatPlanPrice(monthly, 'NCC'),
        per: '/ month',
        note: `Paid monthly · ${planAccessDays(monthly)} days access`,
        features: [
          'Everything in Basic',
          "Unlimited 'B' and 'C' certificate full mocks (175 Qs)",
          'Full written score report by subject',
          'NCC access only',
        ],
      },
      {
        plan: pass,
        title: formatPlanName(pass.name),
        badge: 'Best Value',
        blurb: "One payment from your 'B' to your 'C' certificate",
        // No crossed-out total: 36 months paid monthly is a true comparison, but its 95% looks made up.
        price: formatPlanPrice(pass, 'NCC'),
        per: '/ 3 years',
        note: `Paid once · ${planAccessDays(pass).toLocaleString('en-US')} days access`,
        features: [
          'Everything in NCC Monthly',
          '3 years of unlimited NCC mock tests',
          'Costs less than 4 months of NCC Monthly',
          'NCC access only',
        ],
      },
    ];
  }

  // Each line is what the server allows (plans row, billing.State): the free plan's daily tasks,
  // AI gradings and lifetime full mock; Help in English and the AI Coach need a paid plan (IsPremium).
  if (exam === 'FRENCH') {
    const monthly = planFor('french_monthly');
    const annual = planFor('french_annual');
    const marked = (plan: SubscriptionPlan) => `${formatGradings(plan.aiGradingsPerPeriod ?? 0)} AI-marked answers`;
    return [
      {
        plan: freePlan,
        title: formatPlanName(freePlan.name),
        blurb: 'Try TCF and TEF Canada preparation',
        price: 'Free',
        note: 'Included with every account',
        features: [
          'NCLC level check',
          'Lessons at every level',
          `${freePlan.subTestsPerDay} practice tasks a day`,
          `${formatGradings(freePlan.aiGradingsPerPeriod ?? 0)} AI-marked answers a month`,
          `${freePlan.mockTestsIncluded} full mock`,
        ],
      },
      {
        plan: monthly,
        title: formatPlanName(monthly.name),
        badge: 'Most popular',
        highlight: true,
        blurb: 'For TCF Canada and TEF Canada',
        price: formatPlanPrice(monthly, 'FRENCH'),
        per: '/ month',
        note: `${planAccessDays(monthly)} days access`,
        features: [
          'Unlimited practice',
          marked(monthly),
          `${monthly.mockTestsIncluded} full mocks a month`,
          'Help in English',
          'AI Coach',
        ],
      },
      {
        plan: annual,
        title: formatPlanName(annual.name),
        blurb: 'A year to reach your NCLC target',
        price: formatPlanPrice(annual, 'FRENCH'),
        monthly,
        per: '/ year',
        note: `Paid once · ${planAccessDays(annual)} days access`,
        features: [
          'Everything in French Monthly',
          marked(annual),
          `${annual.mockTestsIncluded} full mocks a month`,
        ],
      },
    ];
  }

  const premiumPlan = planFor(premiumPlanIdFor(exam, currentPlanId));
  const examsOnly = premiumPlan.id === 'elite_asia';
  const gradings = (plan: SubscriptionPlan) =>
    `${formatGradings(plan.aiGradingsPerPeriod ?? 0)} AI gradings per ${gradingsPeriodLabel(plan)}`;
  const mocks = (n: number) => `${n} full mock ${n === 1 ? 'exam' : 'exams'}`;

  return [
    {
      plan: freePlan,
      title: formatPlanName(freePlan.name),
      blurb: 'Everything you need to get started',
      price: 'Free',
      note: 'Included with every account, forever. Nothing to buy.',
      features: [
        `${freePlan.subTestsPerDay} practice sub-tests per day`,
        gradings(freePlan),
        mocks(freePlan.mockTestsIncluded),
        ...(hasCoach(exam) ? ['Limited AI tutor'] : []),
        'Basic AI score breakdown',
      ],
    },
    {
      plan: premiumPlan,
      title: formatPlanName(premiumPlan.name),
      badge: premiumPlan.isPopular ? 'Recommended' : undefined,
      highlight: premiumPlan.isPopular,
      blurb: examsOnly ? 'Premium for EPS-TOPIK and JLPT' : 'For learners aiming for their target score',
      price: formatPlanPrice(premiumPlan, exam),
      per: '/ month',
      note: `Paid monthly · ${planAccessDays(premiumPlan)} days access`,
      features: examsOnly
        ? [
            'Everything in Basic',
            'Unlimited EPS-TOPIK and JLPT practice',
            'Unlimited full mock tests',
            'Help in English on every item',
            `IELTS and PTE need Premium (${formatPlanPrice(planFor('elite'))})`,
          ]
        : [
            'Everything in Basic',
            'Unlimited practice sub-tests',
            gradings(premiumPlan),
            `${mocks(premiumPlan.mockTestsIncluded)} per month`,
            'Unlimited section mock tests',
            ...(hasCoach(exam) ? ['Maximum AI tutor'] : []),
            'Sentence-level rewrites',
            'Full AI score breakdown',
            'Priority evaluation',
          ],
    },
  ];
}

export function isPaidTier(value: unknown): value is PaidTier {
  return typeof value === 'string' && (PAID_TIERS as string[]).includes(value);
}

/**
 * Maps raw backend plan names/tiers to customer-facing brand plan names:
 * - free (was Suru) -> Basic
 * - elite (was Udaan) -> Premium
 * - weekly / pro (no longer sold) -> Prepyo Go / Prepyo Plus
 */
export function formatPlanName(nameOrTier?: string | null): string {
  if (!nameOrTier) return 'Basic';
  const key = nameOrTier.toLowerCase().trim();
  if (key === 'free' || key === 'suru') return 'Basic';
  if (key === 'weekly' || key === 'abhyas') return 'Prepyo Go';
  if (key === 'pro' || key === 'taiyari') return 'Prepyo Plus';
  if (key === 'elite' || key === 'udaan') return 'Premium';
  if (key === 'elite_asia') return 'EPS-TOPIK & JLPT Premium';
  if (key === 'cds_monthly') return 'CDS Monthly';
  if (key === 'cds_annual') return 'CDS 1-Year Pass';
  if (key === 'ncc_monthly') return 'NCC Monthly';
  if (key === 'ncc_pass') return 'NCC 3-Year Pass';
  if (key === 'french_monthly') return 'French Monthly';
  if (key === 'french_annual') return 'French 1-Year Pass';
  return nameOrTier;
}

export const DEFAULT_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Basic',
    priceNPR: 0,
    durationMonths: 0,
    durationDays: 0,
    bonusDays: 0,
    features: ['Core practice tasks', 'Limited AI gradings for speaking & writing', 'Limited full mock exams', 'Limited AI tutor'],
    subTestsPerDay: 5,
    mockTestsIncluded: 1,
    aiGradingsPerPeriod: 5,
    aiGradingsPeriod: 'month',
    isPopular: false,
  },
  {
    id: 'cds_monthly',
    name: 'CDS Monthly',
    priceNPR: 199,
    durationMonths: 1,
    durationDays: 30,
    bonusDays: 0,
    features: ['Complete CDS test bank', 'Full 2-hour exam simulation', 'Detailed answer keys', 'Mistake Notebook'],
    subTestsPerDay: 100,
    mockTestsIncluded: 20,
    isPopular: true,
    unlimited: true,
  },
  {
    id: 'cds_annual',
    name: 'CDS 1-Year Pass',
    priceNPR: 1199,
    durationMonths: 12,
    durationDays: 365,
    bonusDays: 0,
    features: ['365 days unlimited CDS access', 'All upcoming CDS mock papers', 'Sectional cutoffs & rank predictors'],
    subTestsPerDay: 100,
    mockTestsIncluded: 100,
    isPopular: false,
    unlimited: true,
  },
  {
    id: 'ncc_monthly',
    name: 'NCC Monthly',
    priceNPR: 119,
    durationMonths: 1,
    durationDays: 30,
    bonusDays: 0,
    features: ['NCC B and C certificate practice in every subject', "Full 'B' and 'C' mock tests", 'Detailed answer keys', 'Mistake Notebook'],
    subTestsPerDay: 100,
    mockTestsIncluded: 20,
    isPopular: false,
    unlimited: true,
  },
  {
    id: 'ncc_pass',
    name: 'NCC 3-Year Pass',
    priceNPR: 199,
    durationMonths: 36,
    durationDays: 1095,
    bonusDays: 0,
    features: ['3 years of NCC B and C certificate practice', "Full 'B' and 'C' mock tests", 'Detailed answer keys', 'Mistake Notebook'],
    subTestsPerDay: 100,
    mockTestsIncluded: 100,
    isPopular: false,
    unlimited: true,
  },
  // Not on sale until Paddle checkout is built, so the server does not list them yet (000344).
  {
    id: 'french_monthly',
    name: 'French Monthly',
    priceNPR: 18,
    durationMonths: 1,
    durationDays: 30,
    bonusDays: 0,
    features: ['TCF Canada and TEF Canada preparation', 'Learn, Practice and Mocks at every level', 'Writing and speaking marked by AI'],
    subTestsPerDay: 60,
    mockTestsIncluded: 40,
    aiGradingsPerPeriod: 1100,
    aiGradingsPeriod: 'plan',
    isPopular: true,
    unlimited: true,
  },
  {
    id: 'french_annual',
    name: 'French 1-Year Pass',
    priceNPR: 99,
    durationMonths: 12,
    durationDays: 365,
    bonusDays: 0,
    features: ['365 days of TCF Canada and TEF Canada preparation', 'Learn, Practice and Mocks at every level', 'Writing and speaking marked by AI'],
    subTestsPerDay: 60,
    mockTestsIncluded: 40,
    aiGradingsPerPeriod: 13200,
    aiGradingsPeriod: 'plan',
    isPopular: false,
    unlimited: true,
  },
  {
    id: 'weekly',
    name: 'Abhyas',
    priceNPR: 99,
    durationMonths: 0,
    durationDays: 7,
    bonusDays: 0,
    features: [
      '7 days access',
      'Standard daily practice',
      'Standard AI gradings for speaking & writing',
      'Standard full mock exams',
      'Standard AI tutor',
    ],
    subTestsPerDay: 40,
    mockTestsIncluded: 2,
    aiGradingsPerPeriod: 70,
    aiGradingsPeriod: 'plan',
    isPopular: false,
  },
  {
    id: 'pro',
    name: 'Taiyari',
    priceNPR: 299,
    durationMonths: 1,
    durationDays: 30,
    bonusDays: 3,
    features: [
      '33 days access',
      'Extended daily practice',
      'Extended AI gradings for speaking & writing',
      'Extended full mock exams',
      'Extended AI tutor',
    ],
    subTestsPerDay: 50,
    mockTestsIncluded: 4,
    aiGradingsPerPeriod: 8,
    aiGradingsPeriod: 'day',
    isPopular: false,
  },
  {
    id: 'elite',
    name: 'Premium',
    priceNPR: 499,
    durationMonths: 1,
    durationDays: 30,
    bonusDays: 0,
    features: [
      '30 days full access',
      'Unlimited practice sub-tests',
      '1,100 AI gradings for speaking & writing',
      '12 full mock exams',
      'Maximum AI tutor',
      'Priority evaluation queue',
    ],
    subTestsPerDay: 60,
    mockTestsIncluded: 12,
    aiGradingsPerPeriod: 1100,
    aiGradingsPeriod: 'plan',
    isPopular: true,
    unlimited: true,
  },
  {
    id: 'elite_asia',
    name: 'EPS-TOPIK & JLPT Premium',
    priceNPR: 249,
    durationMonths: 1,
    durationDays: 30,
    bonusDays: 0,
    features: [
      '30 days of EPS-TOPIK and JLPT',
      'Unlimited EPS-TOPIK and JLPT practice',
      'Help in English on every item',
      'IELTS and PTE need Premium',
    ],
    subTestsPerDay: 60,
    mockTestsIncluded: 0,
    aiGradingsPerPeriod: 0,
    aiGradingsPeriod: 'plan',
    isPopular: false,
    unlimited: true,
  },
];

/**
 * How much of an allowance a plan has, as a word rather than a number:
 * learners compare plans by tier, and exact limits can change without
 * rewriting what they read.
 */
export const PLAN_USAGE_TIERS: Record<SubscriptionTier, string> = {
  free: 'Limited',
  weekly: 'Standard',
  pro: 'Extended',
  elite: 'Maximum',
  elite_asia: 'Maximum',
  cds_monthly: 'Maximum',
  cds_annual: 'Maximum',
  ncc_monthly: 'Maximum',
  ncc_pass: 'Maximum',
  french_monthly: 'Maximum',
  french_annual: 'Maximum',
};

export function planUsageTier(planId?: string | null): string {
  return PLAN_USAGE_TIERS[(planId ?? 'free') as SubscriptionTier] ?? 'Limited';
}

/** Share of an allowance used, 0-100 and whole. An empty allowance counts as used up. */
export function usagePercent(used: number, limit: number): number {
  if (!Number.isFinite(limit) || limit <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round((used / limit) * 100)));
}

export const PLAN_TAGLINES: Record<SubscriptionTier, string> = {
  free: 'Free',
  weekly: 'Practice',
  pro: 'Preparation',
  elite: 'Monthly',
  elite_asia: 'Monthly',
  cds_monthly: 'Monthly',
  cds_annual: 'Best Value',
  ncc_monthly: 'Monthly',
  ncc_pass: 'Best Value',
  french_monthly: 'Monthly',
  french_annual: 'Best Value',
};

/**
 * Sub-tests the learner can still start today. Infinity on an unlimited plan,
 * so "have I got enough?" comparisons keep working unchanged.
 */
export function subTestsLeft(sub?: SubscriptionState | null): number {
  if (!sub) return 0;
  if (sub.unlimited) return Number.POSITIVE_INFINITY;
  return Math.max(0, (sub.dailySubTestsLimit ?? 0) - (sub.dailySubTestsUsed ?? 0));
}

/**
 * AI gradings left in the plan period. Kept to one decimal: a word-matched
 * Read Aloud or Repeat Sentence answer costs a fifth of a grading.
 */
export function gradingsLeft(sub?: SubscriptionState | null): number {
  if (!sub) return 0;
  return Math.max(0, Math.round(((sub.aiGradingsLimit ?? 0) - (sub.aiGradingsUsed ?? 0)) * 10) / 10);
}

/** "12", "12.4", "1,100": a count of gradings as learners read it. */
export function formatGradings(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** How a plan's AI gradings are counted: "day", "month", "week" or "33 days". */
export function gradingsPeriodLabel(
  plan: Pick<SubscriptionPlan, 'id' | 'durationDays' | 'durationMonths' | 'bonusDays' | 'aiGradingsPeriod'>,
): string {
  if (plan.aiGradingsPeriod === 'day') return 'day';
  if (plan.aiGradingsPeriod === 'month' || plan.id === 'free') return 'month';
  const days = (plan.durationDays || plan.durationMonths * 30) + plan.bonusDays;
  return days === 7 ? 'week' : `${days} days`;
}

/** A limit as learners read it: "Unlimited" instead of a number when there is none. */
export function limitLabel(count: number, unlimited?: boolean): string {
  return unlimited || !Number.isFinite(count) ? 'Unlimited' : String(count);
}

export const planAccessDays = (plan: SubscriptionPlan) =>
  (plan.durationDays || plan.durationMonths * 30) + plan.bonusDays;
