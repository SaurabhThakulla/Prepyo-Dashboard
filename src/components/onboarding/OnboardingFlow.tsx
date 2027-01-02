import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Choice,
  Choices,
  DanfeSays,
  OnboardingFooter,
  OnboardingLayout,
  OnboardingProgress,
  OptionCard,
} from '@/components/onboarding/OnboardingChrome';
import { SOURCE_LOGOS } from '@/components/onboarding/SourceLogos';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { useApp } from '@/context/AppContext';
import { CdsTrack, cdsApi, type NccWing } from '@/cds/cdsApi';
import { CDS_TRACKS, NCC_WINGS } from '@/cds/cdsShared';
import { hasLearnCourse } from '@/data/learnCourses';
import { errorMessage } from '@/lib/api';
import { useCheckoutOptions, useSubscriptionPlans } from '@/lib/hooks/useResources';
import { paddlePriceFor, renewalNote } from '@/lib/paddle';
import QRPaymentCheckoutDialog from '@/components/subscription/QRPaymentCheckoutDialog';
import {
  DEFAULT_PLANS,
  PLANS_ON_SALE,
  buildSubscriptionCards,
  formatPlanName,
  formatPlanPrice,
  premiumPlanIdFor,
  isPaidTier,
  planAccessDays,
} from '@/lib/subscriptions';
import { startFrenchTour } from './tourSteps';
import { EXAM_LABELS, ExamType, FRENCH_LEVELS, FRENCH_TESTS, FrenchLevel, FrenchTest, JLPTLevel, SubscriptionPlan, SubscriptionTier, UserProfile, frenchTestLabel, ieltsModuleOf, japaneseTest } from '@/lib/types';
import {
  OnboardingStart,
  REFERRAL_LABELS,
  SCORE_SCALE,
  START_LABELS,
  STUDY_GOALS,
  StudyGoal,
  daysUntil,
  formatScore,
  inIndia,
  isoDateAfterMonths,
  runwayAdvice,
  scoreLabel,
  toIsoDate,
} from '@/components/onboarding/onboarding';

type StepId = 'welcome' | 'exam' | 'test' | 'level' | 'referral' | 'goal' | 'score' | 'date' | 'benefits' | 'plan' | 'start';

const EXAMS: { id: ExamType; name: string; scale: string; mark: string; tile: string }[] = [
  { id: 'IELTS', name: 'IELTS', scale: 'Academic · bands 0–9', mark: 'Aa', tile: 'bg-rose-600' },
  { id: 'PTE', name: 'PTE Academic', scale: 'Scores 10–90', mark: 'Pt', tile: 'bg-blue-600' },
  { id: 'EPS_TOPIK', name: 'EPS-TOPIK', scale: 'Korean, for work in South Korea', mark: '한', tile: 'bg-emerald-600' },
  { id: 'JLPT', name: 'JLPT / NAT / JFT', scale: 'Japanese, for study and work in Japan', mark: 'あ', tile: 'bg-red-600' },
  { id: 'FRENCH', name: 'TCF / TEF Canada', scale: 'French, for moving to Canada', mark: 'Fr', tile: 'bg-sky-600' },
  { id: 'CDS', name: 'CDS', scale: 'English, General Knowledge and Maths', mark: '★', tile: 'bg-emerald-600' },
  { id: 'NCC', name: "NCC 'B' & 'C'", scale: 'Written paper, 350 marks', mark: '★', tile: 'bg-indigo-600' },
];

/** What Prepyo gives a learner of each language exam, on the "Here's what you'll get" screen. */
const BENEFITS: Partial<Record<ExamType, [icon: string, title: string, text: string][]>> = {
  IELTS: [
    ['🗣️', 'Practise all 4 skills', 'Speaking, writing, reading and listening'],
    ['⚡', 'Band feedback in seconds', 'See your band and what to fix'],
    ['⏱️', 'Full mock tests', 'Sit the whole test before the real one'],
  ],
  PTE: [
    ['🧩', 'Every task type', 'Practise each one as it comes in the test'],
    ['⚡', 'Scored in seconds', 'On the same 10–90 scale'],
    ['⏱️', 'Full mock tests', 'Sit the whole test before the real one'],
  ],
  EPS_TOPIK: [
    ['🧩', 'All 16 official task types', 'Reading and listening'],
    ['📖', 'Learn Korean from Hangul', 'One small lesson at a time'],
    ['⏱️', 'Full mock tests', 'Sit the whole test before the real one'],
  ],
  JLPT: [
    ['🧩', 'Practice for your level', 'Vocabulary, grammar, reading and listening'],
    ['📖', 'Learn Japanese from kana', 'One small lesson at a time'],
    ['⏱️', 'Full mock tests', 'Sit the whole test before the real one'],
  ],
  FRENCH: [
    ['🗣️', 'Practise all 4 skills', 'Speaking, writing, reading and listening'],
    ['📖', 'Learn French from its sounds', 'One small lesson at a time'],
    ['🧭', 'A free level check', 'See your NCLC level in every skill'],
  ],
};

const GOAL_REPLIES: Record<StudyGoal, string> = {
  university: "Let's get you that admission!",
  migration: "Let's get you there!",
  work: "Let's get you job-ready!",
  other: "Every goal counts. Let's go!",
};

const JAPANESE_TESTS: (Choice<string> & { level: JLPTLevel; nat: boolean })[] = [
  { id: 'N5', level: 'N5', nat: false, label: 'JLPT N5', note: 'New to Japanese' },
  { id: 'N4', level: 'N4', nat: false, label: 'JLPT N4', note: 'You know the basics' },
  { id: 'nat-N5', level: 'N5', nat: true, label: 'NAT-TEST 5Q', note: 'Same level as JLPT N5' },
  { id: 'nat-N4', level: 'N4', nat: true, label: 'NAT-TEST 4Q', note: 'Same level as JLPT N4' },
  { id: 'JFT', level: 'JFT', nat: false, label: 'JFT-Basic', note: 'For the Specified Skilled Worker visa' },
];

const STARTS: { id: OnboardingStart; note: string; icon: string; path: string }[] = [
  { id: 'lesson', note: 'Begin with the easiest lesson of the course', icon: '📖', path: '/learn' },
  { id: 'level-check', note: 'About 47 minutes, all 4 skills', icon: '🧭', path: '/diagnostic' },
  { id: 'practice', note: 'Try the real task types one by one', icon: '✏️', path: '/practice/tasks' },
  { id: 'mock', note: 'See where you stand today', icon: '⏱️', path: '/mocks' },
];

const DATE_MONTHS = [1, 2, 3, 6];

const examName = (exam: ExamType) => (exam === 'PTE' ? 'PTE Academic' : EXAM_LABELS[exam]);

/** Signal bars, like a phone's: how far along a level is, out of three. */
const Bars = ({ filled }: { filled: number }) => (
  <span className="flex items-end gap-1">
    {[1, 2, 3].map(bar => (
      <span key={bar} style={{ height: 6 + bar * 6 }} className={`w-1.5 rounded-sm ${bar <= filled ? 'bg-primary' : 'bg-muted-foreground/25'}`} />
    ))}
  </span>
);

/**
 * The first run: Danfe asks one question a screen and answers back. The
 * language exams get the whole set; CDS and NCC only their exam, how they
 * found Prepyo and the plan. Everything is saved at the end, in one request.
 */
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
  const [exam, setExam] = useState<ExamType | null>(null);
  // IMA, INA and AFA sit three CDS papers; OTA two. Changeable later on Home.
  const [cdsTrack, setCdsTrack] = useState<CdsTrack>('ima');
  const [nccWing, setNccWing] = useState<NccWing>('army');
  // The French test and level, and the Japanese test; all changeable later on Home.
  const [frenchTest, setFrenchTest] = useState<FrenchTest | null>(null);
  const [frenchLevel, setFrenchLevel] = useState<FrenchLevel | null>(null);
  const [japanese, setJapanese] = useState<string | null>(null);
  const [referralSource, setReferralSource] = useState<string | null>(null);
  const [studyGoal, setStudyGoal] = useState<StudyGoal | null>(null);
  // A score as text, or 'unsure'; a day (YYYY-MM-DD), or 'unbooked'.
  const [score, setScore] = useState<string | null>(null);
  const [examDate, setExamDate] = useState<string | null>(null);
  const [start, setStart] = useState<OnboardingStart | null>(null);
  const [planId, setPlanId] = useState<string | null>(currentPaidPlan ?? 'free');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // India is offered UPSC CDS and NCC; everywhere else, every exam but those two.
  const exams = useMemo(() => EXAMS.filter(option => (option.id === 'CDS' || option.id === 'NCC') === inIndia()), []);
  // With one exam on offer (UPSC CDS in India) it is chosen already, so its academy question shows at once.
  useEffect(() => {
    if (exams.length === 1 && !exam) chooseExam(exams[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exams]);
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

  const japaneseChoice = JAPANESE_TESTS.find(option => option.id === japanese);
  const steps: StepId[] = isCds || isNcc
    ? ['welcome', 'exam', 'referral', 'plan']
    : [
        'welcome',
        'exam',
        ...(isFrench ? (['test', 'level'] as const) : chosen === 'JLPT' ? (['level'] as const) : []),
        'referral',
        // EPS-TOPIK is only taken for work.
        ...(chosen === 'EPS_TOPIK' ? [] : (['goal'] as const)),
        // JFT-Basic is pass or fail on a scale of its own, so there is no target to choose.
        ...(chosen === 'JLPT' && japanese === 'JFT' ? [] : (['score'] as const)),
        'date',
        'benefits',
        'plan',
        'start',
      ];
  const step = steps[stepIndex];
  const last = stepIndex === steps.length - 1;

  const testName = chosen === 'JLPT' && japaneseChoice
    ? japaneseTest({ jlptLevel: japaneseChoice.level, natTest: japaneseChoice.nat })
    : isFrench && frenchTest
      ? frenchTestLabel(frenchTest)
      : examName(chosen);
  // N4 passes at 90 out of 180, N5 at 80.
  const scores = chosen === 'JLPT' && japaneseChoice?.level === 'N4' ? [90, 100, 120, 140] : SCORE_SCALE[chosen].presets;
  const days = examDate && examDate !== 'unbooked' ? daysUntil(examDate) : null;
  const starts = STARTS.filter(
    option => (option.id !== 'lesson' || hasLearnCourse(chosen)) && (option.id !== 'level-check' || isFrench),
  );

  /** What Danfe says on a step: his question, then his reply once it is answered. */
  const says: Record<StepId, string> = {
    welcome: `Namaste, ${firstName}! I'm Danfe. A few quick questions and we can start.`,
    exam: exam ? `${examName(exam)} it is! Be sure: it can't be changed after setup.` : 'Which exam are you preparing for?',
    test: frenchTest ? `${frenchTestLabel(frenchTest)}, great choice!` : 'Which test will you take?',
    level: isFrench
      ? frenchLevel ? "Okay, we'll build on what you know!" : 'How much French do you know?'
      : japaneseChoice ? `${testName}. We'll start right there!` : 'Which Japanese test are you taking?',
    referral: referralSource ? 'Good to know, thank you!' : 'How did you hear about Prepyo?',
    goal: studyGoal ? GOAL_REPLIES[studyGoal] : `Why are you taking ${testName}?`,
    score: score === 'unsure'
      ? "No problem. You can set it later on Home."
      : score ? `${formatScore(chosen, Number(score))}. Let's aim for it together!` : 'What score do you need?',
    date: examDate === 'unbooked'
      ? 'No rush. Add the date on Home once you book.'
      : days === null ? 'When is your exam?' : days < 0 ? 'That day has passed. Pick an upcoming one.' : runwayAdvice(days),
    benefits: "Here's what you'll get!",
    plan: 'Choose your plan. You can start free!',
    start: start ? "Perfect. Let's go!" : 'Where do you want to start?',
  };

  const answered: Record<StepId, boolean> = {
    welcome: true,
    exam: exam !== null,
    test: frenchTest !== null,
    level: isFrench ? frenchLevel !== null : japanese !== null,
    referral: referralSource !== null,
    goal: studyGoal !== null,
    score: score !== null,
    date: examDate === 'unbooked' || (days !== null && days >= 0),
    benefits: true,
    plan: selectedPlan !== null,
    start: start !== null,
  };
  const canContinue = answered[step] && !saving;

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

  const next = () => {
    if (!canContinue) return;
    if (last) void finish();
    else setStepIndex(stepIndex + 1);
  };
  const back = () => setStepIndex(Math.max(0, stepIndex - 1));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (checkoutModalOpen || (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const chooseExam = (nextExam: ExamType) => {
    if (nextExam === exam) return;
    setExam(nextExam);
    // Answers that belong to the exam before.
    setScore(null);
    setStart(null);
    if (nextExam === 'CDS') {
      setPlanId('cds_monthly');
    } else if (nextExam === 'NCC') {
      setPlanId('ncc_monthly');
    } else if (nextExam === 'FRENCH') {
      setPlanId('free');
    } else {
      setPlanId(premiumPlanIdFor(nextExam, currentPaidPlan));
    }
  };

  const chooseJapanese = (id: string) => {
    if (id === japanese) return;
    setJapanese(id);
    // The scores on offer follow the level.
    setScore(null);
  };

  const finish = async () => {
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
    const language = !isCds && !isNcc;
    try {
      await completeOnboarding({
        targetExam: exam,
        ...(exam === 'IELTS' ? { targetModule: ieltsModuleOf(user) } : {}),
        ...(isFrench && frenchTest && frenchLevel ? { frenchTest, frenchLevel } : {}),
        ...(exam === 'JLPT' && japaneseChoice ? { jlptLevel: japaneseChoice.level, natTest: japaneseChoice.nat } : {}),
        // CDS and NCC are not asked for a target: they start on the usual one.
        ...(!language ? { targetScore: SCORE_SCALE[exam].fallback } : steps.includes('score') && score !== 'unsure' ? { targetScore: Number(score) } : {}),
        ...(language && examDate && examDate !== 'unbooked' ? { examDate } : {}),
        ...(steps.includes('goal') && studyGoal ? { studyGoal } : {}),
        destination: exam === 'EPS_TOPIK' ? 'south-korea' : exam === 'JLPT' ? 'japan' : exam === 'FRENCH' ? 'canada' : 'other',
        ...(referralSource ? { referralSource } : {}),
        ...(planId ? { onboardingPlan: planId } : {}),
        ...(start ? { onboardingStart: start } : {}),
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
      toast.success(`You're set for ${testName}`, 'Your plan is on your dashboard.');
      const startPath = STARTS.find(option => option.id === start)?.path ?? '/dashboard';
      // A French learner is shown round first; the tour ends at the start they chose.
      if (isFrench) startFrenchTour({ userId: user.id, then: startPath });
      onDone();
      navigate(isFrench ? '/dashboard' : startPath);
    } catch (err) {
      setSaveError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingLayout>
      <OnboardingProgress
        current={stepIndex + 1}
        total={steps.length}
        onBack={stepIndex > 0 ? back : undefined}
        onExit={preview ? onDone : undefined}
      />

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div
          className={`mx-auto flex min-h-full w-full max-w-5xl flex-col gap-6 px-4 pb-8 pt-2 sm:gap-8 sm:px-8 ${step === 'welcome' ? 'items-center justify-center' : ''}`}
        >
          {/* The same Danfe from question to question, so he moves between poses instead of starting over. */}
          <DanfeSays
            key={step === 'welcome' ? 'greeting' : 'asking'}
            text={says[step]}
            centered={step === 'welcome'}
            happy={step === 'benefits' || (answered[step] && step !== 'welcome' && step !== 'plan')}
            headingRef={headingRef}
          />

          {step !== 'welcome' && (
            <div key={step} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 duration-500">
              {step === 'exam' && (
                <div className="space-y-4">
                  <Choices
                    label="Which exam are you preparing for?"
                    value={exam}
                    onChange={chooseExam}
                    options={exams.map(option => ({
                      id: option.id,
                      label: option.name,
                      note: option.scale,
                      icon: (
                        <span className={`grid h-10 w-10 place-items-center rounded-xl text-base font-black text-white ${option.tile}`}>
                          {option.mark}
                        </span>
                      ),
                    }))}
                  />

                  {exam === 'CDS' && (
                    <div className="mx-auto max-w-lg">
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
                    <div className="mx-auto max-w-lg">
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
                </div>
              )}

              {step === 'test' && (
                <Choices
                  label="Which test will you take?"
                  value={frenchTest}
                  onChange={setFrenchTest}
                  options={FRENCH_TESTS.map(test => ({ id: test.id, label: test.label, note: test.body }))}
                />
              )}

              {step === 'level' && isFrench && (
                <Choices
                  label="How much French do you know?"
                  value={frenchLevel}
                  onChange={setFrenchLevel}
                  options={FRENCH_LEVELS.map((level, index) => ({
                    id: level.id,
                    label: level.label,
                    note: `${level.cefr} · aim ${level.goal}`,
                    icon: <Bars filled={index + 1} />,
                  }))}
                />
              )}

              {step === 'level' && !isFrench && (
                <Choices label="Which Japanese test are you taking?" value={japanese} onChange={chooseJapanese} options={JAPANESE_TESTS} />
              )}

              {step === 'referral' && (
                <Choices
                  label="How did you hear about Prepyo?"
                  value={referralSource}
                  onChange={setReferralSource}
                  options={Object.entries(REFERRAL_LABELS).map(([id, label]) => ({ id, label, icon: SOURCE_LOGOS[id] }))}
                />
              )}

              {step === 'goal' && (
                <Choices
                  label={`Why are you taking ${testName}?`}
                  value={studyGoal}
                  onChange={setStudyGoal}
                  options={STUDY_GOALS.map(goal => ({ id: goal.id, label: goal.label, note: goal.detail, icon: goal.emoji }))}
                />
              )}

              {step === 'score' && (
                <Choices
                  label="What score do you need?"
                  value={score}
                  onChange={setScore}
                  options={[
                    ...scores.map(value => ({
                      id: String(value),
                      label: formatScore(chosen, value),
                      note: isFrench ? undefined : scoreLabel(chosen, value),
                    })),
                    { id: 'unsure', label: "I'm not sure yet" },
                  ]}
                />
              )}

              {step === 'date' && (
                <div className="space-y-4">
                  <Choices
                    label="When is your exam?"
                    value={examDate}
                    onChange={setExamDate}
                    options={[
                      ...DATE_MONTHS.map(months => ({
                        id: isoDateAfterMonths(months),
                        label: months === 1 ? 'In about a month' : `In about ${months} months`,
                      })),
                      { id: 'unbooked', label: 'Not booked yet' },
                    ]}
                  />
                  <label className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 text-sm font-bold">
                    I know the exact date
                    <Input
                      type="date"
                      min={toIsoDate(new Date())}
                      value={examDate && examDate !== 'unbooked' ? examDate : ''}
                      onChange={event => setExamDate(event.target.value || null)}
                      className="h-12 w-48 rounded-2xl border-2"
                    />
                  </label>
                </div>
              )}

              {step === 'benefits' && (
                <ul className="mx-auto max-w-lg divide-y-2 divide-border">
                  {(BENEFITS[chosen] ?? []).map(([icon, title, text]) => (
                    <li key={title} className="flex items-center gap-5 py-5">
                      <span aria-hidden className="text-4xl leading-none">{icon}</span>
                      <span>
                        <span className="block text-base font-bold">{title}</span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {step === 'plan' && (
                <div className="space-y-4 sm:space-y-5">
                  <p className="text-sm text-muted-foreground">
                    {isCds || isNcc
                      ? 'Affordable passes for defence aspirants and cadets. Start free anytime.'
                      : isFrench
                        ? 'Start free, or take French Monthly or the 1-Year Pass, paid by card. Upgrade anytime.'
                        : 'Start free, or unlock unlimited practice and full mock tests. Upgrade anytime.'}
                  </p>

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
                            <span className="absolute -top-2.5 right-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-sm md:left-5 md:right-auto md:text-[11px]">
                              Most popular
                            </span>
                          )}
                          <div className="flex items-center gap-3 md:items-start">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all md:order-last ${
                                isSelected ? 'border-primary bg-primary' : 'border-border bg-card'
                              }`}
                            >
                              {isSelected && <div className="h-2 w-2 rounded-full bg-primary-foreground" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="block text-[10px] font-bold uppercase tracking-widest text-primary md:text-[11px]">
                                {free ? 'Free Starter' : isCds || isNcc || isFrench ? (plan.id === 'cds_annual' || plan.id === 'ncc_pass' || plan.id === 'french_annual' ? 'Best Value' : 'Monthly Pass') : 'Premium'}
                              </span>
                              <span className="mt-0.5 block truncate font-display text-base font-bold text-foreground md:mt-1 md:text-lg">{plan.name}</span>
                            </div>
                            <div className="shrink-0 text-right md:hidden">
                              <span className="block font-display text-lg font-black leading-tight text-foreground">{price}</span>
                              <span className="block text-[10px] font-semibold text-muted-foreground">{period.split(' · ')[0]}</span>
                            </div>
                          </div>

                          <div className="hidden md:block">
                            <span className="mt-3 block font-display text-3xl font-black text-foreground">{price}</span>
                            <span className="mt-0.5 block text-xs font-semibold text-muted-foreground">{period}</span>
                          </div>

                          <div className={`${isSelected ? 'grid' : 'hidden'} mt-3 gap-1.5 border-t border-border pt-3 md:mt-4 md:grid md:gap-2 md:pt-4`}>
                            {plan.features.map(perk => (
                              <div key={perk} className="flex items-start gap-2 text-xs text-muted-foreground">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                                <span>{perk}</span>
                              </div>
                            ))}
                          </div>
                        </OptionCard>
                      );
                    })}
                  </div>

                  {needsPayment && selectedPlan && isFrench && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {paymentSubmitted
                            ? `Payment received for ${formatPlanName(selectedPlan.id)}`
                            : `Pay by card for ${formatPlanName(selectedPlan.id)} · ${formatPlanPrice(selectedPlan, 'FRENCH')}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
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
                          className="h-10 w-full rounded-full bg-primary px-5 text-xs font-bold text-primary-foreground hover:bg-primary/90 sm:w-auto"
                        >
                          <Crown className="mr-1.5 h-4 w-4" />
                          Pay by card
                        </Button>
                      )}
                    </div>
                  )}

                  {needsPayment && selectedPlan && !isFrench && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                      <div className="flex items-center gap-3">
                        <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm sm:flex">
                          <Crown className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            {paymentSubmitted
                              ? `Payment ${isCds || isNcc ? 'sent' : 'proof submitted'} for ${formatPlanName(selectedPlan.id)} · ${isCds || isNcc ? 'INR' : 'NPR'} ${selectedPlan.priceNPR.toLocaleString('en-US')}`
                              : `Pay ${isCds || isNcc ? 'by UPI' : 'with QR'} for ${formatPlanName(selectedPlan.id)} · ${isCds || isNcc ? 'INR' : 'NPR'} ${selectedPlan.priceNPR.toLocaleString('en-US')}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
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
                          className="h-10 w-full rounded-full bg-primary px-5 text-xs font-bold text-primary-foreground hover:bg-primary/90 sm:w-auto"
                        >
                          <Crown className="mr-1.5 h-4 w-4" />
                          {isCds || isNcc ? 'Pay by UPI' : 'Pay with QR'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 'start' && (
                <Choices
                  label="Where do you want to start?"
                  value={start}
                  onChange={setStart}
                  options={starts.map(option => ({ id: option.id, label: START_LABELS[option.id], note: option.note, icon: option.icon }))}
                />
              )}

              {saveError && (
                <div role="alert" className="mx-auto mt-5 max-w-lg rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">
                  <p className="font-bold">We couldn&apos;t save your answers.</p>
                  <p className="mt-0.5">{saveError}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <OnboardingFooter
        onContinue={next}
        disabled={!canContinue}
        label={
          step === 'welcome' ? "Let's go"
            : step === 'plan' && selectedPlan?.priceNPR === 0 ? 'Start Free'
              : last ? 'Finish Setup'
                : 'Continue'
        }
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
    </OnboardingLayout>
  );
}

/** Full class strings per accent, so Tailwind keeps them. */
const ROW_TONE = {
  emerald: { on: 'border-emerald-600 ring-2 ring-emerald-600/15', dot: 'border-transparent bg-emerald-600 text-white', hover: 'hover:border-emerald-300' },
  indigo: { on: 'border-indigo-600 ring-2 ring-indigo-600/15', dot: 'border-transparent bg-indigo-600 text-white', hover: 'hover:border-indigo-300' },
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
        <p className="text-sm font-bold text-foreground">{label}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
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
              className={`flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-left transition-all duration-200 sm:px-3.5 sm:py-3 ${
                selected ? accent.on : `border-border ${accent.hover}`
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-foreground">{option.label}</span>
                {option.note && <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{option.note}</span>}
              </span>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                  selected ? accent.dot : 'border-border bg-card'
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
