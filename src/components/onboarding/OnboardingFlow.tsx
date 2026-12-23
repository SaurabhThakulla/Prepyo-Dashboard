import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  CheckCircle2,
  Crown,
  Globe,
  GraduationCap,
  Lock,
  LucideIcon,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  OnboardingNavigation,
  OnboardingLayout,
  OnboardingProgress,
  OnboardingSidebar,
  OptionCard,
  PlanLine,
  QuestionHeader,
} from '@/components/onboarding/OnboardingChrome';
import { useToast } from '@/components/ui/toast';
import { useApp } from '@/context/AppContext';
import { CdsTrack, cdsApi, type NccWing } from '@/cds/cdsApi';
import { CDS_TRACKS, NCC_WINGS } from '@/cds/cdsShared';
import { errorMessage } from '@/lib/api';
import { useCheckoutOptions, useSubscriptionPlans } from '@/lib/hooks/useResources';
import { paddlePriceFor, renewalNote } from '@/lib/paddle';
import QRPaymentCheckoutDialog from '@/components/subscription/QRPaymentCheckoutDialog';
import {
  DEFAULT_PLANS,
  PLAN_TAGLINES,
  PLANS_ON_SALE,
  buildSubscriptionCards,
  formatGradings,
  formatPlanName,
  formatPlanPrice,
  premiumPlanIdFor,
  gradingsPeriodLabel,
  isPaidTier,
  planAccessDays,
  planUsageTier,
} from '@/lib/subscriptions';
import { EXAM_LABELS, ExamType, FRENCH_LEVELS, FRENCH_TESTS, FrenchLevel, FrenchTest, SubscriptionPlan, SubscriptionTier, UserProfile, IELTSModule, ieltsModuleOf, skillsFor } from '@/lib/types';
import {
  SCORE_SCALE,
  formatExamDate,
  inIndia,
} from '@/components/onboarding/onboarding';

const STEPS = [
  { id: 'welcome', pill: 'Your Exam Copilot', label: 'Welcome', tagline: "Let's build a plan that fits you." },
  { id: 'exam', pill: 'Your Target', label: 'Your exam', tagline: 'Everything in Prepyo adapts to your exam.' },
  { id: 'referral', pill: 'Discovery', label: 'How you found us', tagline: 'Help us learn how you discovered Prepyo.' },
  { id: 'plan', pill: 'Your Plan', label: 'Choose a plan', tagline: 'Start free, and unlock more whenever you need it.' },
] as const;

type StepId = (typeof STEPS)[number]['id'];

const STEP_ICONS: Record<StepId, LucideIcon> = {
  welcome: Sparkles,
  exam: GraduationCap,
  referral: Globe,
  plan: Crown,
};

const EXAMS: { id: ExamType; name: string; scale: string; blurb: string }[] = [
  {
    id: 'IELTS',
    name: 'IELTS',
    scale: 'Bands 0–9',
    blurb: 'Academic & General test modules with authentic Cambridge scoring.',
  },
  {
    id: 'PTE',
    name: 'PTE Academic',
    scale: 'Scores 10–90',
    blurb: 'Computer-based exam with fast, consistent scoring.',
  },
  {
    id: 'EPS_TOPIK',
    name: 'EPS-TOPIK',
    scale: 'Scores 0–100',
    blurb: 'The Korean test for work in South Korea under the Employment Permit System.',
  },
  {
    id: 'JLPT',
    name: 'JLPT / NAT N5 · N4',
    scale: 'Scores 0–180',
    blurb: 'The Japanese test for study and work in Japan. Pick N5 or N4 on Home; NAT-TEST 5Q and 4Q have the same sections.',
  },
  {
    id: 'CDS',
    name: 'CDS',
    scale: 'Scores 0–300',
    blurb: 'English, General Knowledge and Maths.',
  },
  {
    id: 'NCC',
    name: "NCC 'B' & 'C'",
    scale: 'Written paper, 350 marks',
    blurb: "The NCC 'B' and 'C' certificate written paper (Army Wing): common and Army subjects. The practical is done at camp.",
  },
  {
    id: 'FRENCH',
    name: 'TCF / TEF Canada',
    scale: 'NCLC levels',
    blurb: 'The French tests for moving to Canada. Pick TCF Canada or TEF Canada, and start at your level: Beginner, Intermediate or Advanced.',
  },
];

/** The ends of each exam's scale, drawn under its card. */
const SCALE_ENDS: Record<ExamType, [string, string]> = {
  IELTS: ['0', '9'],
  PTE: ['10', '90'],
  EPS_TOPIK: ['0', '100'],
  JLPT: ['0', '180'],
  CDS: ['0', '300'],
  NCC: ['0', '350'],
  FRENCH: ['A1', 'C2'],
};

/** Exam-step look, and what Prepyo gives you for each exam. */
const EXAM_STYLE: Record<
  ExamType,
  { facts: string[]; tile: string; soft: string; wash: string; bar: string }
> = {
  IELTS: {
    facts: ['All 4 skills', 'Band feedback in seconds'],
    tile: 'bg-rose-600 text-white',
    soft: 'bg-rose-50 text-rose-700',
    wash: 'from-rose-50',
    bar: 'bg-rose-500',
  },
  PTE: {
    facts: ['Every task type', 'Scored in seconds'],
    tile: 'bg-blue-600 text-white',
    soft: 'bg-blue-50 text-blue-700',
    wash: 'from-blue-50',
    bar: 'bg-blue-600',
  },
  EPS_TOPIK: {
    facts: ['All 16 official task types', 'Reading & listening'],
    tile: 'bg-emerald-600 text-white',
    soft: 'bg-emerald-50 text-emerald-700',
    wash: 'from-emerald-50',
    bar: 'bg-emerald-600',
  },
  JLPT: {
    facts: ['Every N5 and N4 task type', 'Learn Japanese from kana'],
    tile: 'bg-red-600 text-white',
    soft: 'bg-red-50 text-red-700',
    wash: 'from-red-50',
    bar: 'bg-red-600',
  },
  CDS: {
    facts: ['Negative marking'],
    tile: 'bg-emerald-600 text-white',
    soft: 'bg-emerald-50 text-emerald-700',
    wash: 'from-emerald-50',
    bar: 'bg-emerald-600',
  },
  NCC: {
    facts: ['Written paper'],
    tile: 'bg-indigo-600 text-white',
    soft: 'bg-indigo-50 text-indigo-700',
    wash: 'from-indigo-50',
    bar: 'bg-indigo-600',
  },
  FRENCH: {
    facts: ['All 4 skills', 'Beginner to advanced'],
    tile: 'bg-sky-600 text-white',
    soft: 'bg-sky-50 text-sky-700',
    wash: 'from-sky-50',
    bar: 'bg-sky-600',
  },
};

const REFERRAL_OPTIONS: { id: string; label: string; icon: LucideIcon; blurb: string }[] = [
  { id: 'youtube', label: 'YouTube', icon: Video, blurb: 'Videos, tutorials, or student reviews' },
  { id: 'instagram', label: 'Instagram', icon: Camera, blurb: 'Posts, reels, or stories' },
  { id: 'tiktok', label: 'TikTok', icon: Smartphone, blurb: 'Short videos or creator recommendations' },
  { id: 'friends', label: 'Friends & Family', icon: Users, blurb: 'Word of mouth from friends or fellow aspirants' },
  { id: 'search', label: 'Google Search', icon: Globe, blurb: 'Searching for exam prep or mock tests' },
  { id: 'other', label: 'Other', icon: Sparkles, blurb: 'Community groups, blogs, or events' },
];

const examName = (exam: ExamType) => (exam === 'PTE' ? 'PTE Academic' : EXAM_LABELS[exam]);

export default function OnboardingFlow({
  user,
  onDone,
  preview = false,
}: {
  user: UserProfile;
  onDone: () => void;
  preview?: boolean;
}) {
  const navigate = useNavigate();
  const toast = useToast();
  const { completeOnboarding, setActiveExam } = useApp();
  const plansQuery = useSubscriptionPlans();

  const plans = useMemo(() => {
    const served = plansQuery.data?.plans ?? [];
    return PLANS_ON_SALE.map(
      tier => served.find(plan => plan.id === tier) ?? DEFAULT_PLANS.find(plan => plan.id === tier),
    ).filter((p): p is SubscriptionPlan => p !== undefined);
  }, [plansQuery.data]);

  const currentPaidPlan: SubscriptionTier | null = user.paidPlanActive ? user.planId : null;

  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [exam, setExam] = useState<ExamType | null>(null);
  // IMA, INA and AFA sit three CDS papers; OTA two. Changeable later on Home.
  const [cdsTrack, setCdsTrack] = useState<CdsTrack>('ima');
  const [nccWing, setNccWing] = useState<NccWing>('army');
  // The French test and the learner's own level; both changeable later.
  const [frenchTest, setFrenchTest] = useState<FrenchTest>('TCF_CANADA');
  const [frenchLevel, setFrenchLevel] = useState<FrenchLevel>('beginner');
  const ieltsModule: IELTSModule = ieltsModuleOf(user);
  const [referralSource, setReferralSource] = useState<string | null>(null);
  const [planId, setPlanId] = useState<string | null>(currentPaidPlan ?? 'free');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const steps = STEPS;
  // India is offered UPSC CDS and NCC; everywhere else, every exam but those two.
  const exams = useMemo(() => EXAMS.filter(option => (option.id === 'CDS' || option.id === 'NCC') === inIndia()), []);
  // With one exam on offer (UPSC CDS in India) it is chosen already, so its academy question shows at once.
  useEffect(() => {
    if (exams.length === 1 && !exam) chooseExam(exams[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exams]);
  const step = steps[stepIndex];
  const firstName = user.name?.trim().split(/\s+/)[0] || 'there';
  const chosen: ExamType = exam ?? 'PTE';

  // Plans logic
  const isCds = chosen === 'CDS';
  const isNcc = chosen === 'NCC';
  const isFrench = chosen === 'FRENCH';
  const premiumId = premiumPlanIdFor(chosen, currentPaidPlan);
  const standardExamPlans = plans.filter(plan => plan.id === 'free' || plan.id === premiumId);

  // CDS specific plans
  const cdsPlans: SubscriptionPlan[] = [
    {
      id: 'free',
      name: 'Basic',
      priceNPR: 0,
      durationMonths: 0,
      durationDays: 0,
      bonusDays: 0,
      features: ['Sample tests', '1/3 negative marking', 'Standard timer simulation'],
      subTestsPerDay: 5,
      mockTestsIncluded: 1,
      isPopular: false,
    },
    {
      id: 'cds_monthly',
      name: 'CDS Monthly',
      priceNPR: 199,
      durationMonths: 1,
      durationDays: 30,
      bonusDays: 0,
      features: [
        'Complete CDS test bank (English, GK, Maths)',
        'Full 2-hour exam simulation',
        'Detailed answer keys & explanations',
        'Automatic Mistake Notebook tracking',
      ],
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
      features: [
        '365 days unlimited CDS & defence exam access',
        'All upcoming CDS (I & II) mock papers',
        'Complete sectional cutoffs & academy rank predictors',
        'Priority mistake analysis & doubt clearing',
      ],
      subTestsPerDay: 100,
      mockTestsIncluded: 100,
      isPopular: false,
      unlimited: true,
    },
  ];

  // NCC: free, NCC Monthly at INR 119 (000325), or the NCC 3-Year Pass at INR 199 (000329).
  const nccPlans: SubscriptionPlan[] = [
    { ...cdsPlans[0], features: ['Unlimited practice in every subject', '1 full mock test', 'Answer keys'] },
    {
      id: 'ncc_monthly',
      name: 'NCC Monthly',
      priceNPR: 119,
      durationMonths: 1,
      durationDays: 30,
      bonusDays: 0,
      features: [
        'Practice in all 17 subjects of the written paper',
        "Full 'B' and 'C' certificate mock tests",
        'Answer keys and explanations',
        'Mistake Notebook',
      ],
      subTestsPerDay: 100,
      mockTestsIncluded: 20,
      isPopular: true,
      unlimited: true,
    },
    {
      id: 'ncc_pass',
      name: 'NCC 3-Year Pass',
      priceNPR: 199,
      durationMonths: 36,
      durationDays: 1095,
      bonusDays: 0,
      features: [
        "One payment from your 'B' to your 'C' certificate",
        'Everything in NCC Monthly',
        'Save over 90% compared to monthly',
      ],
      subTestsPerDay: 100,
      mockTestsIncluded: 100,
      isPopular: false,
      unlimited: true,
    },
  ];

  // French: the plans page's three cards and benefits (what the server allows); the paid ones are bought by card (Paddle).
  const frenchPlans: SubscriptionPlan[] = buildSubscriptionCards('FRENCH', plans).map(card => ({
    ...card.plan,
    features: card.features,
    isPopular: Boolean(card.highlight),
  }));
  const displayPlans = isCds ? cdsPlans : isNcc ? nccPlans : isFrench ? frenchPlans : standardExamPlans;
  const selectedPlan = displayPlans.find(plan => plan.id === planId) ?? null;
  const needsPayment = selectedPlan !== null && selectedPlan.priceNPR > 0 && selectedPlan.id !== currentPaidPlan;
  // French is paid in Canadian dollars, which only Paddle takes: until it is set up, the paid plans cannot be bought yet.
  const checkoutOptions = useCheckoutOptions();
  const cardCheckout = isFrench && selectedPlan !== null && Boolean(paddlePriceFor(selectedPlan.id, checkoutOptions.data));

  const canContinue = (() => {
    switch (step.id) {
      case 'welcome':
        return true;
      case 'exam':
        return exam !== null;
      case 'referral':
        return referralSource !== null;
      case 'plan':
        return selectedPlan !== null;
      default:
        return true;
    }
  })();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [stepIndex]);

  const go = (next: number) => {
    if (next < 0 || next >= steps.length || next === stepIndex) return;
    setDirection(next > stepIndex ? 1 : -1);
    setStepIndex(next);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.key === 'ArrowRight' && canContinue) {
        if (stepIndex === steps.length - 1) {
          void finish('/dashboard');
        } else {
          go(stepIndex + 1);
        }
      }
      if (event.key === 'ArrowLeft' && stepIndex > 0) go(stepIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const chooseExam = (next: ExamType) => {
    if (next === exam) return;
    setExam(next);
    if (next === 'CDS') {
      setPlanId('cds_monthly');
    } else if (next === 'NCC') {
      setPlanId('ncc_monthly');
    } else if (next === 'FRENCH') {
      setPlanId('free');
    } else {
      setPlanId(premiumPlanIdFor(next, currentPaidPlan));
    }
  };

  const finish = async (path: string) => {
    if (exam && typeof setActiveExam === 'function') {
      void setActiveExam(exam);
    }
    if (preview) {
      toast.success('Preview complete', 'Onboarding preview closed.');
      onDone();
      return;
    }
    if (saving || !exam) return;
    setSaving(true);
    setSaveError(null);
    try {
      await completeOnboarding({
        targetExam: exam,
        ...(exam === 'IELTS' ? { targetModule: ieltsModule } : {}),
        ...(exam === 'FRENCH' ? { frenchTest, frenchLevel } : {}),
        targetScore: SCORE_SCALE[exam]?.fallback ?? 65,
        studyGoal: exam === 'CDS' || exam === 'NCC' ? 'work' : 'other',
        destination: exam === 'EPS_TOPIK' ? 'south-korea' : exam === 'JLPT' ? 'japan' : exam === 'FRENCH' ? 'canada' : 'other',
        priorAttempt: 'first',
        focusSkill: skillsFor(exam)[0] ?? 'reading',
        dailyMinutes: 30,
        ...(referralSource ? { referralSource } : {}),
      });
      if (exam === 'NCC') {
        await cdsApi.setWing(nccWing).catch(() =>
          toast.warning('Your NCC wing was not saved', 'Choose Army, Naval or Air Wing on Home.'),
        );
      }
      if (exam === 'CDS') {
        await cdsApi.setTrack(cdsTrack).catch(() =>
          toast.warning('Your CDS route was not saved', 'Choose IMA · INA · AFA or OTA on Home.'),
        );
      }
      toast.success(`You're set for ${examName(exam)}`, 'Your plan is on your dashboard.');
      onDone();
      navigate(path);
    } catch (err) {
      setSaveError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const progress = `${((stepIndex + 1) / steps.length) * 100}%`;
  const selectedReferralLabel = REFERRAL_OPTIONS.find(o => o.id === referralSource)?.label ?? null;

  const planLines: PlanLine[] = [
    { label: 'Exam', icon: GraduationCap, value: exam ? examName(exam) : null },
    { label: 'Found via', icon: Globe, value: selectedReferralLabel },
    { label: 'Plan', icon: Crown, value: selectedPlan ? selectedPlan.name : null },
  ];
  const slide = direction === 1 ? 'motion-safe:slide-in-from-right-8' : 'motion-safe:slide-in-from-left-8';

  return (
    <OnboardingLayout>
      <OnboardingSidebar steps={steps} stepIndex={stepIndex} plan={planLines} />

      {/* Main Flow Content Container */}
      <div
        className="flex min-w-0 flex-1 flex-col justify-between overflow-y-auto"
        style={{
          backgroundImage:
            'radial-gradient(60rem 28rem at 50% -8rem, rgba(59,130,246,0.13), transparent 70%), radial-gradient(#d9e2f5 1px, transparent 1px)',
          backgroundSize: 'auto, 22px 22px',
        }}
      >
        <OnboardingProgress
          current={stepIndex + 1}
          total={steps.length}
          progress={progress}
          onExit={preview ? onDone : undefined}
        />

        {/* Content Body: Centered Container */}
        {/* Phones start at the top: centring a short step on a tall screen leaves a gap above it. */}
        <main className="mx-auto flex w-full max-w-5xl flex-1 justify-center px-4 py-5 sm:px-8 sm:py-8 lg:px-12">
          <div className="flex w-full flex-col items-center justify-start sm:my-auto sm:justify-center sm:py-4">
            <div
              key={step.id}
              className={`flex w-full justify-center motion-safe:animate-in motion-safe:fade-in duration-300 ${slide}`}
            >
              {/* Step 1: Welcome Screen */}
              {step.id === 'welcome' && (
                <div className="grid w-full max-w-4xl items-center gap-5 sm:gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
                  <div>
                    <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-white sm:mb-5 sm:h-16 sm:w-16 sm:rounded-3xl shadow-[0_18px_40px_-20px_rgba(37,99,235,0.6)] ring-1 ring-blue-100 motion-safe:animate-onboarding-pop">
                      <img src="/prepyo-mark.webp" alt="" className="h-7 w-7 object-contain sm:h-9 sm:w-9" />
                    </span>
                    <h2
                      ref={headingRef}
                      id="onboarding-title"
                      tabIndex={-1}
                      className="font-display text-[2rem] font-extrabold leading-tight tracking-tight text-slate-900 outline-none sm:text-5xl"
                    >
                      Namaste,{' '}
                      <span className="text-blue-600">
                        {firstName}!
                      </span>
                    </h2>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 sm:mt-3 sm:text-base">
                      Welcome to Prepyo. Just 3 quick questions and your personalized study workspace and practice hub will be ready.
                    </p>

                    {/* The same three steps as the card beside it, so phones skip them. */}
                    <div className="mt-6 hidden flex-wrap gap-2 sm:flex">
                      {[
                        { icon: GraduationCap, label: 'Choose exam' },
                        { icon: Globe, label: 'Where you found us' },
                        { icon: ShieldCheck, label: 'Start free' },
                      ].map(item => (
                        <span
                          key={item.label}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm"
                        >
                          <item.icon className="h-3.5 w-3.5 text-blue-600" />
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-3xl bg-blue-800 bg-gradient-to-br from-[#2a56cf] via-blue-700 to-[#132e7d] p-5 text-white sm:rounded-[2rem] sm:p-7 shadow-[0_30px_60px_-30px_rgba(29,78,216,0.8)]">
                    <span aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[26px] border-white/10" />
                    <span className="relative text-[11px] font-bold uppercase tracking-wider text-sky-200">How it works</span>
                    <ol className="relative mt-4 space-y-4 sm:mt-5 sm:space-y-5">
                      {[
                        { icon: GraduationCap, title: 'Pick your exam', text: exams.map(option => option.name).join(', ') + '.' },
                        { icon: Globe, title: 'Tell us how you found us', text: 'YouTube, Instagram, TikTok, friends or search.' },
                        { icon: Zap, title: 'Start your practice', text: 'Unlock daily sub-tests, full mocks and instant feedback.' },
                      ].map((item, index, all) => (
                        <li key={item.title} className="relative flex gap-3.5">
                          {index < all.length - 1 && (
                            <span aria-hidden className="absolute left-[19px] top-11 h-[calc(100%-1.75rem)] w-px bg-white/20" />
                          )}
                          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.12] text-white ring-1 ring-white/15">
                            <item.icon className="h-[18px] w-[18px]" />
                            <span className="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-sky-300 text-xs font-bold text-[#0d1f5c] ring-2 ring-blue-700">
                              {index + 1}
                            </span>
                          </span>
                          <div className="pt-0.5">
                            <span className="block text-sm font-bold text-white">{item.title}</span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-white/70">{item.text}</span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {/* Step 2: Choose Exam */}
              {step.id === 'exam' && (
                <div className="w-full max-w-4xl space-y-4 sm:space-y-5">
                  <QuestionHeader
                    badge={step.label}
                    icon={STEP_ICONS[step.id]}
                    headingRef={headingRef}
                    title="Which exam are you preparing for?"
                    subtitle="Your practice, mock tests and scoring are all built around it."
                  />

                  {/* One long row per exam, on phones and desktop: name and scale, the blurb and tags (sm up), the score scale (lg up). */}
                  <div className="grid gap-2.5 sm:gap-3">
                    {exams.map(option => {
                      const style = EXAM_STYLE[option.id];
                      const selected = option.id === exam;
                      const ielts = option.id === 'IELTS';
                      return (
                        <OptionCard
                          key={option.id}
                          selected={selected}
                          onClick={() => chooseExam(option.id)}
                          className="overflow-hidden rounded-2xl p-3.5 sm:rounded-3xl sm:px-5 sm:py-4"
                        >
                          <span
                            aria-hidden
                            className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${style.wash} via-transparent to-transparent transition-opacity duration-300 ${
                              selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-70'
                            }`}
                          />
                          <span className="relative flex items-center gap-3 sm:gap-5">
                            <span className="min-w-0 flex-1 sm:w-48 sm:flex-none">
                              <span className="block font-display text-lg font-bold leading-tight text-slate-900 sm:text-xl">{option.name}</span>
                              <span className="mt-0.5 block text-xs font-semibold text-slate-500">{option.scale}</span>
                              <span className="mt-1 block truncate text-[11px] text-slate-400 sm:hidden">{style.facts.join(' · ')}</span>
                            </span>
                            <span className="hidden min-w-0 flex-1 sm:block">
                              <span className="block text-xs leading-relaxed text-slate-500">{option.blurb}</span>
                              <span className="mt-2 flex flex-wrap gap-1.5">
                                {style.facts.map(fact => (
                                  <span
                                    key={fact}
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${selected ? style.soft : 'bg-slate-100 text-slate-500'}`}
                                  >
                                    {fact}
                                  </span>
                                ))}
                              </span>
                            </span>
                            <span aria-hidden className="hidden w-32 shrink-0 lg:block">
                              <span className="flex items-end gap-[2px]">
                                {Array.from({ length: ielts ? 11 : 17 }).map((_, i, all) => (
                                  <span
                                    key={i}
                                    style={{ height: `${5 + (i / (all.length - 1)) * 13}px` }}
                                    className={`flex-1 rounded-sm transition-colors ${selected ? style.bar : 'bg-slate-200 group-hover:bg-slate-300'}`}
                                  />
                                ))}
                              </span>
                              <span className="mt-1 flex justify-between text-[11px] font-bold text-slate-400">
                                <span>{SCALE_ENDS[option.id][0]}</span>
                                <span>{SCALE_ENDS[option.id][1]}</span>
                              </span>
                            </span>
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                                selected ? `${style.tile} border-transparent` : 'border-slate-200 bg-white'
                              }`}
                            >
                              {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                            </span>
                          </span>
                        </OptionCard>
                      );
                    })}
                  </div>

                  {exam === 'CDS' && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3 sm:p-4">
                      <ChoiceRow
                        label="Academy"
                        hint="Sets which papers you practise."
                        tone="emerald"
                        value={cdsTrack}
                        onChange={setCdsTrack}
                        options={CDS_TRACKS.map(track => ({ id: track.id, label: track.label, note: track.detail }))}
                      />
                    </div>
                  )}

                  {exam === 'NCC' && (
                    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-3 sm:p-4">
                      <ChoiceRow
                        label="Wing"
                        hint="Adds your wing's own subjects."
                        tone="indigo"
                        value={nccWing}
                        onChange={setNccWing}
                        options={NCC_WINGS.map(wing => ({ id: wing.id, label: wing.label, note: wing.detail }))}
                      />
                    </div>
                  )}

                  {exam === 'FRENCH' && (
                    <div className="space-y-4 rounded-2xl border border-sky-200 bg-sky-50/60 p-3 sm:p-4">
                      <ChoiceRow
                        label="Test"
                        hint="Both are accepted for Canadian immigration."
                        tone="sky"
                        value={frenchTest}
                        onChange={setFrenchTest}
                        options={FRENCH_TESTS.map(test => ({ id: test.id, label: test.label, note: test.body }))}
                      />
                      <ChoiceRow
                        label="Your level"
                        hint="Where you start. You can change it later."
                        tone="sky"
                        value={frenchLevel}
                        onChange={setFrenchLevel}
                        options={FRENCH_LEVELS.map(level => ({ id: level.id, label: level.label, note: `${level.cefr} · aim ${level.goal}` }))}
                      />
                    </div>
                  )}

                  {exam === 'IELTS' && (
                    <p className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                      <span className="font-bold text-slate-900">IELTS Academic</span>: the test universities and student visas ask for.
                    </p>
                  )}

                  <div className="flex items-center gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/60 px-4 py-3 text-xs text-amber-900">
                    <Lock className="h-4 w-4 shrink-0 text-amber-600" />
                    <p>
                      <span className="font-bold">Choose carefully:</span> your exam can&apos;t be changed after setup, so pick the one you&apos;re sitting.
                    </p>
                  </div>
                </div>
              )}

              {/* Step 3: Referral / How you found us */}
              {step.id === 'referral' && (
                <div className="w-full max-w-3xl space-y-4 sm:space-y-5">
                  <QuestionHeader
                    badge={step.label}
                    icon={STEP_ICONS[step.id]}
                    headingRef={headingRef}
                    title="Where did you hear about us?"
                    subtitle="Help us understand how students and aspirants discover Prepyo."
                  />

                  {/* One long row per source, on phones and desktop: icon, name and blurb, the check on the right. */}
                  <div className="grid gap-2.5 sm:gap-3">
                    {REFERRAL_OPTIONS.map(option => {
                      const Icon = option.icon;
                      const selected = referralSource === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setReferralSource(option.id)}
                          className={`group flex items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-200 sm:gap-4 sm:px-4 sm:py-3.5 ${
                            selected
                              ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-1 ring-blue-600/20'
                              : 'border-slate-200/80 bg-white hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md'
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors sm:h-10 sm:w-10 ${
                              selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600'
                            }`}
                          >
                            <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="block font-display text-sm font-bold leading-snug text-slate-900 sm:text-base">{option.label}</span>
                            <span className="mt-0.5 block truncate text-xs text-slate-500">{option.blurb}</span>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                              selected ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                            }`}
                          >
                            {selected && <div className="h-2 w-2 rounded-full bg-white" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 4: Plan Selection & Pricing */}
              {step.id === 'plan' && (
                <div className="w-full max-w-5xl space-y-4 sm:space-y-5">
                  <QuestionHeader
                    badge={step.label}
                    icon={STEP_ICONS[step.id]}
                    headingRef={headingRef}
                    title="Choose your preparation plan"
                    subtitle={
                      isCds || isNcc
                        ? 'Affordable passes for defence aspirants and cadets. Start free anytime.'
                        : isFrench
                          ? 'Start free, or take French Monthly or the 1-Year Pass, paid by card. Upgrade anytime.'
                          : 'Start free, or unlock unlimited practice and full mock tests. Upgrade anytime.'
                    }
                  />

                  {/* Phones get a radio list (features only under the chosen plan); md and up, cards side by side. */}
                  <div className={`grid gap-3 md:gap-4 ${displayPlans.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                    {displayPlans.map((plan, index) => {
                      const free = plan.priceNPR === 0;
                      const isSelected = planId === plan.id;
                      const currency = (isCds || isNcc) && !free ? 'INR' : 'NPR';
                      const period = isFrench && !free
                        ? plan.id === 'french_annual'
                          ? `per year · ${planAccessDays(plan)} days access`
                          : `per month · ${planAccessDays(plan)} days access`
                        : isCds || isNcc
                        ? plan.id === 'cds_annual'
                          ? 'per year · 365 days access'
                          : plan.id === 'ncc_pass'
                            ? 'for 3 years · paid once'
                            : free
                            ? 'No payment needed'
                            : 'per month · 30 days access'
                        : free
                          ? 'No payment needed'
                          : `per month · ${planAccessDays(plan)} days access`;
                      const price = free ? 'Free' : isFrench ? formatPlanPrice(plan, 'FRENCH') : `${currency} ${plan.priceNPR.toLocaleString('en-US')}`;

                      return (
                        <OptionCard
                          key={plan.id}
                          selected={isSelected}
                          onClick={() => setPlanId(plan.id)}
                          style={{ animationDelay: `${index * 50}ms` }}
                          className="relative flex flex-col rounded-2xl p-3.5 sm:p-4 md:rounded-3xl md:p-5"
                        >
                          {plan.isPopular && (
                            <span className="absolute -top-2.5 right-4 rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm md:left-5 md:right-auto md:text-[11px]">
                              Most popular
                            </span>
                          )}
                          <div className="flex items-center gap-3 md:items-start">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all md:order-last ${
                                isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                              }`}
                            >
                              {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="block text-[10px] font-bold uppercase tracking-widest text-blue-600 md:text-[11px]">
                                {free ? 'Free Starter' : isCds || isNcc || isFrench ? (plan.id === 'cds_annual' || plan.id === 'ncc_pass' || plan.id === 'french_annual' ? 'Best Value' : 'Monthly Pass') : 'Premium'}
                              </span>
                              <span className="mt-0.5 block truncate font-display text-base font-bold text-slate-900 md:mt-1 md:text-lg">{plan.name}</span>
                            </div>
                            <div className="shrink-0 text-right md:hidden">
                              <span className="block font-display text-lg font-black leading-tight text-slate-900">{price}</span>
                              <span className="block text-[10px] font-semibold text-slate-400">{period.split(' · ')[0]}</span>
                            </div>
                          </div>

                          <div className="hidden md:block">
                            <span className="mt-3 block font-display text-3xl font-black text-slate-900">{price}</span>
                            <span className="mt-0.5 block text-xs font-semibold text-slate-400">{period}</span>
                          </div>

                          <div className={`${isSelected ? 'grid' : 'hidden'} mt-3 gap-1.5 border-t border-slate-100 pt-3 md:mt-4 md:grid md:gap-2 md:pt-4`}>
                            {plan.features.map(perk => (
                              <div key={perk} className="flex items-start gap-2 text-xs text-slate-600">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                                <span>{perk}</span>
                              </div>
                            ))}
                          </div>
                        </OptionCard>
                      );
                    })}
                  </div>

                  {saveError && (
                    <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800">
                      <p className="font-bold">We couldn&apos;t save your plan.</p>
                      <p className="mt-0.5">{saveError}</p>
                    </div>
                  )}

                  {needsPayment && selectedPlan && isFrench && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {paymentSubmitted
                            ? `Payment received for ${formatPlanName(selectedPlan.id)}`
                            : `Pay by card for ${formatPlanName(selectedPlan.id)} · ${formatPlanPrice(selectedPlan, 'FRENCH')}`}
                        </p>
                        <p className="text-xs text-slate-500">
                          {paymentSubmitted
                            ? 'Your plan starts as soon as the payment goes through.'
                            : cardCheckout
                              ? ['Card, PayPal, Apple Pay or Google Pay.', renewalNote(selectedPlan.id, checkoutOptions.data)].filter(Boolean).join(' ')
                              : 'Card payment opens soon. Start free for now and upgrade from the plans page.'}
                        </p>
                      </div>
                      {cardCheckout && !paymentSubmitted && (
                        <Button
                          type="button"
                          onClick={() => setCheckoutModalOpen(true)}
                          className="h-10 w-full rounded-full bg-blue-600 px-5 text-xs font-bold text-white hover:bg-blue-700 sm:w-auto"
                        >
                          <Crown className="mr-1.5 h-4 w-4" />
                          Pay by card
                        </Button>
                      )}
                    </div>
                  )}

                  {needsPayment && selectedPlan && !isFrench && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-blue-200 bg-blue-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                      <div className="flex items-center gap-3">
                        <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm sm:flex">
                          <Crown className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {paymentSubmitted
                              ? `Payment ${isCds || isNcc ? 'sent' : 'proof submitted'} for ${formatPlanName(selectedPlan.id)} · ${isCds || isNcc ? 'INR' : 'NPR'} ${selectedPlan.priceNPR.toLocaleString('en-US')}`
                              : `Pay ${isCds || isNcc ? 'by UPI' : 'with QR'} for ${formatPlanName(selectedPlan.id)} · ${isCds || isNcc ? 'INR' : 'NPR'} ${selectedPlan.priceNPR.toLocaleString('en-US')}`}
                          </p>
                          <p className="text-xs text-slate-500">
                            {isCds || isNcc
                              ? paymentSubmitted
                                ? 'Your pass starts as soon as the payment is confirmed.'
                                : 'Scan the QR or open your UPI app right here.'
                              : paymentSubmitted
                                ? 'Your screenshot was received. Verification is in progress.'
                                : 'Scan with eSewa, Khalti, or your bank app right here.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <Button
                          type="button"
                          onClick={() => setCheckoutModalOpen(true)}
                          className="h-10 w-full rounded-full bg-blue-600 px-5 text-xs font-bold text-white hover:bg-blue-700 sm:w-auto"
                        >
                          <Crown className="mr-1.5 h-4 w-4" />
                          {isCds || isNcc ? 'Pay by UPI' : 'Pay with QR'}
                        </Button>
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          </div>
        </main>

        <OnboardingNavigation
          showBack={stepIndex > 0}
          onBack={() => go(stepIndex - 1)}
          onContinue={() => {
            if (stepIndex === steps.length - 1) {
              void finish('/dashboard');
            } else {
              go(stepIndex + 1);
            }
          }}
          disabled={!canContinue || saving}
          label={stepIndex === steps.length - 1 ? (selectedPlan?.priceNPR === 0 ? 'Start Free' : 'Finish Setup') : step.id === 'welcome' ? "Let's go" : 'Continue'}
        />

        {/* QR Checkout Modal */}
        {selectedPlan && isPaidTier(selectedPlan.id) && (
          <QRPaymentCheckoutDialog
            open={checkoutModalOpen}
            onOpenChange={setCheckoutModalOpen}
            selectedPlan={selectedPlan}
            onSuccess={() => {
              setPaymentSubmitted(true);
              toast.success('Payment submitted', isCds || isNcc ? 'Your pass starts as soon as the payment is confirmed.' : 'Your proof has been received.');
            }}
          />
        )}
      </div>
    </OnboardingLayout>
  );
}

/** One labelled row of pill choices, as the CDS academy is asked. */
/** Full class strings per accent, so Tailwind keeps them. */
const ROW_TONE = {
  emerald: { on: 'border-emerald-600 ring-2 ring-emerald-600/15', dot: 'border-transparent bg-emerald-600 text-white', hover: 'hover:border-emerald-300' },
  indigo: { on: 'border-indigo-600 ring-2 ring-indigo-600/15', dot: 'border-transparent bg-indigo-600 text-white', hover: 'hover:border-indigo-300' },
  sky: { on: 'border-sky-600 ring-2 ring-sky-600/15', dot: 'border-transparent bg-sky-600 text-white', hover: 'hover:border-sky-300' },
};

/** A small set of option cards (name, note, check), two or three across. */
function ChoiceRow<T extends string>({ label, hint, value, onChange, options, tone }: {
  label: string;
  hint?: string;
  value: T;
  onChange: (value: T) => void;
  options: { id: T; label: string; note?: string }[];
  tone: keyof typeof ROW_TONE;
}) {
  const accent = ROW_TONE[tone];
  return (
    <div role="group" aria-label={label} className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <p className="text-sm font-bold text-slate-900">{label}</p>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      <div className={`grid gap-2 ${options.length > 2 ? 'sm:grid-cols-3' : 'grid-cols-2'}`}>
        {options.map(option => {
          const selected = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.id)}
              className={`flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 text-left transition-all duration-200 sm:px-3.5 sm:py-3 ${
                selected ? accent.on : `border-slate-200 ${accent.hover}`
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-900">{option.label}</span>
                {option.note && <span className="mt-0.5 block text-xs leading-snug text-slate-500">{option.note}</span>}
              </span>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                  selected ? accent.dot : 'border-slate-200 bg-white'
                }`}
              >
                {selected && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
