// Prepyo domain types.
//
// These mirror backend/internal/models/models.go. The API is the only source of
// this data, so anything optional here is optional there too: a null score or an
// empty list means the learner has not generated that data yet, and the UI says
// so rather than substituting a number.

export type ExamType = 'PTE' | 'IELTS' | 'EPS_TOPIK' | 'JLPT' | 'CDS' | 'NCC' | 'FRENCH';
export type SkillType = 'speaking' | 'writing' | 'reading' | 'listening';

/** Every exam, in the order they are offered. */
export const EXAM_TYPES: ExamType[] = ['IELTS', 'PTE', 'EPS_TOPIK', 'JLPT', 'CDS', 'NCC', 'FRENCH'];

/** How an exam is named on screen. `EPS_TOPIK` is an identifier, not a name. */
export const EXAM_LABELS: Record<ExamType, string> = {
  IELTS: 'IELTS',
  PTE: 'PTE',
  EPS_TOPIK: 'EPS-TOPIK',
  // N5 or N4 (NAT-TEST 5Q or 4Q), the learner's own pick: see jlptLevelOf.
  JLPT: 'JLPT',
  CDS: 'CDS',
  // The NCC 'B' and 'C' certificate written paper (Army Wing).
  NCC: 'NCC',
  // TCF Canada or TEF Canada, the learner's own pick: see frenchTestLabel.
  FRENCH: 'TCF / TEF',
};

/** UPSC CDS and NCC keep their papers in the cds schema and are practised and sat the same way. */
export const isCdsSchemaExam = (exam?: string | null): exam is 'CDS' | 'NCC' => exam === 'CDS' || exam === 'NCC';

/** The AI coach is not offered on CDS and NCC, nor on JLPT and EPS-TOPIK (the user's decisions of 2026-12-08 and 2026-12-22). */
export const hasCoach = (exam?: string | null) => !isCdsSchemaExam(exam) && exam !== 'JLPT' && exam !== 'EPS_TOPIK';

export const isExamType = (value: unknown): value is ExamType =>
  typeof value === 'string' && (EXAM_TYPES as string[]).includes(value);

/** The top of each exam's reporting scale. */
export const EXAM_MAX_SCORE: Record<ExamType, number> = { IELTS: 9, PTE: 90, EPS_TOPIK: 100, JLPT: 180, CDS: 300, NCC: 350, FRENCH: 12 };

/** How many times a listening item's recording runs per play: EPS-TOPIK plays each one twice. */
export const listeningPlays = (question: { exam: ExamType; skill: SkillType }): number =>
  question.exam === 'EPS_TOPIK' && question.skill === 'listening' ? 2 : 1;

/** elite_asia is Premium on EPS-TOPIK and JLPT only; elite covers every exam; french_* cover French only. */
export type SubscriptionTier =
  | 'free' | 'weekly' | 'pro' | 'elite' | 'elite_asia' | 'cds_monthly' | 'cds_annual' | 'ncc_monthly' | 'ncc_pass'
  | 'french_monthly' | 'french_annual';

export type UserRole = 'admin' | 'suru' | 'abhyas' | 'taiyari' | 'udaan';

export const ROLE_FOR_PLAN: Record<SubscriptionTier, Exclude<UserRole, 'admin'>> = {
  free: 'suru',
  weekly: 'abhyas',
  pro: 'taiyari',
  elite: 'udaan',
  elite_asia: 'udaan',
  cds_monthly: 'udaan',
  cds_annual: 'udaan',
  ncc_monthly: 'udaan',
  ncc_pass: 'udaan',
  french_monthly: 'udaan',
  french_annual: 'udaan',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  suru: 'Basic',
  // No longer sold; shown for learners still on them.
  abhyas: 'Prepyo Go',
  taiyari: 'Prepyo Plus',
  udaan: 'Premium',
};
/** Tiers that can actually be bought — 'free' is the default, not a purchase. */
export type PaidTier = Exclude<SubscriptionTier, 'free'>;

/** Full mocks bought on their own: IELTS and PTE, or TCF/TEF. A pack is never a learner's plan. */
export type MockPackId = 'mocks_5' | 'mocks_10' | 'mocks_25' | 'french_mocks_5' | 'french_mocks_10' | 'french_mocks_25';

export const ALL_SKILLS: SkillType[] = ['speaking', 'writing', 'reading', 'listening'];

/**
 * The skills an exam tests. Matches models.SkillsFor: EPS-TOPIK and JLPT have
 * no speaking or writing; JLPT's vocabulary and grammar count as reading.
 */
export const skillsFor = (exam: ExamType): SkillType[] =>
  exam === 'EPS_TOPIK' || exam === 'JLPT' || exam === 'CDS' || exam === 'NCC' ? ['reading', 'listening'] : ALL_SKILLS;

/** Width of one level in XP. Levels start at 1. Matches models.XPPerLevel. */
export const XP_PER_LEVEL = 400;

// ---------------------------------------------------------------------------
// User
// ---------------------------------------------------------------------------

/**
 * The learner's current standing. `value` is null when there is not enough
 * evidence to estimate a score, which the UI must render as "----".
 */
export interface ScoreEstimate {
  value: number | null;
  confidence: 'low' | 'medium' | 'high';
  /** Number of attempts behind the estimate. */
  basedOn: number;
  targetScore: number | null;
  targetGap: number | null;
  /** Percent of target reached, or null when there is no estimate yet. */
  readiness: number | null;
  updatedAt: string;
  /**
   * How many skills the estimate rests on. An IELTS overall band needs all
   * four; until then `value` is null and these say what is missing.
   */
  skillsCovered?: number;
  skillsRequired?: number;
}

export interface SubscriptionState {
  planId: SubscriptionTier;
  planName: string;
  validUntil?: string;
  isActive: boolean;
  /** Task sets attempted in the learner's own day, across every skill. */
  dailySubTestsUsed: number;
  dailySubTestsLimit: number;
  /** @deprecated Duplicates of dailySubTests*, served while older builds exist. */
  dailyEvaluationsUsed?: number;
  /** @deprecated */
  dailyEvaluationsLimit?: number;
  mockTestsIncluded: number;
  bonusMockTests: number;
  totalMockTestsAllowed: number;
  mockTestsUsed: number;
  bonusDays: number;
  /** Daily practice sub-tests are not limited. Full mocks and AI gradings are always counted. */
  unlimited?: boolean;
  /**
   * AI gradings: speaking and writing answers the AI marks, from a pool per
   * plan period (the calendar month on the free plan). Used may be fractional:
   * a word-matched Read Aloud or Repeat Sentence answer costs a fifth.
   */
  aiGradingsUsed?: number;
  aiGradingsLimit?: number;
  /** The date the pool starts again (YYYY-MM-DD). */
  aiGradingsRenewOn?: string;
  /** How often the pool renews: daily at midnight, each plan term, or monthly. */
  aiGradingsPeriod?: AIGradingsPeriod;
  /** True for a student of an institution on the free plan: reading and listening only. */
  aiBlocked?: boolean;
  /** Whether the AI coach is open to this user. Free learners do not get it. */
  tutorAllowed?: boolean;
  /** An institution's student: full mocks are paid in AI credits, not counted. */
  fullMocksFromPool?: boolean;
  /** IELTS and PTE full mocks left of the packs bought, spent after the plan's own. */
  mockPackLeft?: number;
  /** The same for the TCF/TEF packs. */
  frenchPackLeft?: number;
}

export type AIGradingsPeriod = 'day' | 'plan' | 'month';

export interface InstitutionMembership {
  name: string;
  code: string;
  /** The institution's admin login. */
  email: string;
  username: string;
  /** Signed in with a generated password: must choose their own before anything else. */
  mustChangePassword?: boolean;
  /** When the credit the consultancy activated them with ends; null if never activated. */
  accessUntil?: string | null;
  logoUrl?: string;
  brandColor?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  planId: SubscriptionTier;
  /** Start of the current plan period, reset on every purchase. */
  planStartedAt: string;
  /** Absent on the free plan, which never expires. */
  planValidUntil?: string;
  paidPlanActive: boolean;
  daysRemaining: number;
  targetExam: ExamType;
  /**
   * The IELTS module: Academic or General Training. Reading texts, Writing
   * Task 1 and the Reading band table differ between them. Absent on servers
   * that predate it, which means Academic.
   */
  targetModule?: IELTSModule;
  /** The JLPT level practised, N5 or N4. Absent on servers that predate it, which means N5. */
  jlptLevel?: JLPTLevel;
  /** The field of work an EPS-TOPIK learner is going for; empty until chosen. */
  epsField?: EPSField | '';
  /** The SSW field a JLPT learner is going for; empty until chosen. */
  sswField?: SSWField | '';
  /** A JLPT learner who calls their level NAT-TEST 5Q or 4Q: a label only, the tests are the same. */
  natTest?: boolean;
  /** The French test a FRENCH learner is preparing for. Absent on servers that predate it, which means TCF Canada. */
  frenchTest?: FrenchTest;
  /** A FRENCH learner's own level (the tests have none): where they start. */
  frenchLevel?: FrenchLevel;
  targetScore: number | null;
  examDate?: string;
  nepalRegion: string;
  xp: number;
  streakDays: number;
  timezone: string;
  bonusMockTests: number;
  createdAt: string;

  // Derived by the server from XP.
  level: number;
  xpToNextLevel: number;


  /** Null until the learner finishes or skips onboarding; absent on servers that predate it. */
  onboardingCompletedAt?: string | null;
  /** The last warning about signing in on several devices. */
  signInWarnedAt?: string;
  studyGoal?: 'university' | 'migration' | 'work' | 'other';
  destination?: 'australia' | 'uk' | 'canada' | 'usa' | 'new-zealand' | 'south-korea' | 'japan' | 'other';
  priorAttempt?: 'first' | 'retake';
  previousScore?: number | null;
  focusSkill?: SkillType;
  dailyMinutes?: number | null;

  /** Set for a student an institution added: they sign in with a username and have no email. */
  institution?: InstitutionMembership;

  // Only present on endpoints that ask for them.
  estimate?: ScoreEstimate;
  subscription?: SubscriptionState;
}

export type IELTSModule = 'academic' | 'general_training';

export type EPSField = 'manufacturing' | 'agriculture' | 'fishery' | 'construction' | 'service';
/** EPS fields of work. The test is the same for all of them; My Field practice is not. */
export const EPS_FIELDS: { id: EPSField; label: string }[] = [
  { id: 'manufacturing', label: 'Manufacturing' },
  { id: 'agriculture', label: 'Farming & livestock' },
  { id: 'fishery', label: 'Fishing' },
  { id: 'construction', label: 'Construction' },
  { id: 'service', label: 'Service' },
];

export type SSWField = 'caregiving' | 'food' | 'agriculture' | 'cleaning' | 'foodmfg' | 'construction' | 'hotel';
/** The SSW (特定技能) fields Prepyo has a Learn unit and My Field practice for. */
/** The exam as the learner names it: NAT-TEST for a JLPT learner who picked 5Q or 4Q; TCF or TEF Canada for French. */
export const examLabel = (exam: ExamType, user?: Pick<UserProfile, 'natTest' | 'jlptLevel' | 'frenchTest'> | null) =>
  exam === 'FRENCH'
    ? frenchTestLabel(user?.frenchTest)
    : exam !== 'JLPT' ? EXAM_LABELS[exam] : user?.jlptLevel === 'JFT' ? 'JFT-Basic' : user?.natTest ? 'NAT-TEST' : EXAM_LABELS[exam];

/** French for Canada: the two tests, and the learner's own level (models.FrenchTCF …). */
export type FrenchTest = 'TCF_CANADA' | 'TEF_CANADA';
export type FrenchLevel = 'beginner' | 'intermediate' | 'advanced';
export const FRENCH_TESTS: { id: FrenchTest; label: string; body: string }[] = [
  { id: 'TCF_CANADA', label: 'TCF Canada', body: 'France Éducation international' },
  { id: 'TEF_CANADA', label: 'TEF Canada', body: 'CCI Paris Île-de-France' },
];
export const FRENCH_LEVELS: { id: FrenchLevel; label: string; cefr: string; goal: string }[] = [
  { id: 'beginner', label: 'Beginner', cefr: 'A1–A2', goal: 'NCLC 4–5' },
  { id: 'intermediate', label: 'Intermediate', cefr: 'B1–B2', goal: 'NCLC 7' },
  { id: 'advanced', label: 'Advanced', cefr: 'C1–C2', goal: 'NCLC 9+' },
];
export const frenchTestLabel = (test?: FrenchTest | null) => (test === 'TEF_CANADA' ? 'TEF Canada' : 'TCF Canada');
/** The Japanese test a JLPT learner is preparing for: "JLPT N5", "NAT-TEST 4Q" or "JFT-Basic". */
export const japaneseTest = (user?: Pick<UserProfile, 'natTest' | 'jlptLevel'> | null) =>
  user?.jlptLevel === 'JFT' ? 'JFT-Basic' : natTitle(`JLPT ${jlptLevelOf(user)}`, user?.natTest);
/** What the learner calls a JLPT level: "N5", or "5Q" for NAT-TEST. */
export const levelLabel = (level: string, nat?: boolean) => (nat ? `${level.slice(1)}Q` : level);
/** "JLPT N5 Mock Test 1" as a NAT-TEST learner names it: "NAT-TEST 5Q Mock Test 1". */
export const natTitle = (title: string, nat?: boolean) => (nat ? title.replace(/JLPT N([45])/g, 'NAT-TEST $1Q') : title);
export const SSW_FIELDS: { id: SSWField; label: string }[] = [
  { id: 'caregiving', label: 'Caregiving' },
  { id: 'food', label: 'Food service' },
  { id: 'agriculture', label: 'Agriculture' },
  { id: 'cleaning', label: 'Building cleaning' },
  { id: 'foodmfg', label: 'Food manufacturing' },
  { id: 'construction', label: 'Construction' },
  { id: 'hotel', label: 'Hotel (accommodation)' },
];
/**
 * The SSW skill tests with mock tests, by exam version (ssw-<field>-…): a JLPT
 * learner sees those of their SSW field. Pass marks are the test's own (60%,
 * 130 of 200, 98 of 150, 65% for construction and hotel); the agriculture test
 * publishes none, so 65% is a practice mark there.
 */
export const SSW_TESTS: Record<string, { name: string; max: number; pass: number }> = {
  'ssw-caregiving-skill-2026-01': { name: 'Caregiving Skills · 介護技能評価試験', max: 100, pass: 60 },
  'ssw-caregiving-japanese-2026-01': { name: 'Caregiving Japanese · 介護特定技能評価試験（日本語）', max: 100, pass: 60 },
  'ssw-food-skill-2026-01': { name: 'Food Service · 外食業特定技能1号評価試験', max: 200, pass: 130 },
  'ssw-agriculture-crop-2026-01': { name: 'Agriculture: Crops · 農業技能測定試験 耕種農業全般', max: 100, pass: 65 },
  'ssw-agriculture-livestock-2026-01': { name: 'Agriculture: Livestock · 農業技能測定試験 畜産農業全般', max: 100, pass: 65 },
  'ssw-cleaning-2026-01': { name: 'Building Cleaning · ビルクリーニング分野特定技能1号評価試験', max: 100, pass: 60 },
  'ssw-foodmfg-2026-01': { name: 'Food Manufacturing · 飲食料品製造業特定技能1号技能測定試験', max: 150, pass: 98 },
  'ssw-construction-civil-2026-01': { name: 'Construction: Civil Engineering · 建設分野特定技能1号評価試験 土木', max: 100, pass: 65 },
  'ssw-construction-building-2026-01': { name: 'Construction: Building · 建設分野特定技能1号評価試験 建築', max: 100, pass: 65 },
  'ssw-construction-lifeline-2026-01': { name: 'Construction: Lifelines and Facilities · 建設分野特定技能1号評価試験 ライフライン・設備', max: 100, pass: 65 },
  'ssw-hotel-2026-01': { name: 'Accommodation · 宿泊業技能測定試験', max: 100, pass: 65 },
};
/** Mock tests scored on their own scale with one pass mark: the SSW tests, and JFT-Basic
 *  (10-250, A2 from 200; the 10 is the scale's floor). */
export const MOCK_SCALES: Record<string, { name: string; max: number; pass: number }> = {
  ...SSW_TESTS,
  'jft-basic-2026-01': { name: 'JFT-Basic', max: 250, pass: 200 },
};
/** The practice task of a learner's own field, shown once they have chosen one. */
export const FIELD_TASK = 'My Field';

/** JFT is JFT-Basic: a JLPT learner's other test, on the same plan, with its own questions. */
export type JLPTLevel = 'N5' | 'N4' | 'JFT';
export const JLPT_LEVELS: JLPTLevel[] = ['N5', 'N4']; // the JLPT levels; JFT is offered beside them

/** The learner's JLPT level: N5 unless they chose N4. */
export function jlptLevelOf(user?: Pick<UserProfile, 'jlptLevel'> | null): JLPTLevel {
  return user?.jlptLevel === 'N4' || user?.jlptLevel === 'JFT' ? user.jlptLevel : 'N5';
}

/**
 * The learner's IELTS module. Only IELTS Academic is offered (the test Nepali
 * students take for study visas), so this is always Academic.
 */
export function ieltsModuleOf(_user?: Pick<UserProfile, 'targetModule'> | null): IELTSModule {
  return 'academic';
}

export const IELTS_MODULE_LABEL: Record<IELTSModule, string> = {
  academic: 'Academic',
  general_training: 'General Training',
};

export function isAdmin(user: UserProfile | null): boolean {
  return user?.role === 'admin';
}

export function isPremiumUser(user: UserProfile | null | undefined): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  const sub = user.subscription;
  return Boolean(sub?.isActive && sub.planId && sub.planId !== 'free');
}

/**
 * A student a consultancy added. Their plan is the consultancy's, so they never
 * see the subscription page or an "upgrade" button.
 */
export function isInstitutionStudent(user: UserProfile | null | undefined): boolean {
  return Boolean(user?.institution);
}

/**
 * Whether the user may use the AI coach: a paid plan, or an institution's
 * plan. Falls back to the premium check for a server that does not say.
 */
export function canUseTutor(user: UserProfile | null | undefined): boolean {
  if (!user) return false;
  return user.subscription?.tutorAllowed ?? isPremiumUser(user);
}

export function roleLabel(user: UserProfile | null): string {
  return user ? ROLE_LABELS[user.role] ?? user.role : '';
}

// ---------------------------------------------------------------------------
// Exam content
// ---------------------------------------------------------------------------

export interface ExamVersion {
  id: string;
  exam: ExamType;
  label: string;
  description: string;
  minScore: number;
  maxScore: number;
  scoreStep: number;
  isCurrent: boolean;
}

export interface QuestionOption {
  id: string;
  text: string;
  /** Set when the option is a picture (EPS-TOPIK "choose the picture"); `text` is then its label. */
  imageUrl?: string;
}

export interface Blank {
  id: string;
  options?: string[];
  /** Only present on review responses, never while answering. */
  correctAnswer?: string;
  /** Other forms the key accepts ("15" for "fifteen"); review responses only. */
  acceptedAnswers?: string[];
}

export interface Question {
  id: string;
  examVersionId: string;
  exam: ExamType;
  skill: SkillType;
  typeId: string;
  typeName: string;
  title: string;
  prompt: string;
  contextPassage?: string;
  audioUrl?: string;
  audioTranscript?: string;
  /**
   * The listening script in English, and a recording of it, for a learner who
   * did not follow the Korean. Only review responses carry them.
   */
  audioTranslation?: string;
  translationAudioUrl?: string;
  /** An English version exists; premium learners can open it with Help. */
  hasTranslation?: boolean;
  /** Short one-line English preview of a reading item for the question list. */
  englishPreview?: string;
  /** Broad 1-2 word topic label (e.g. "Health", "Travel") for set summaries. */
  contextTopic?: string;
  imageUrl?: string;
  /** What the picture is on a chart task: bar, line, pie, table, process, map, mixed or diagram. */
  imageKind?: string;
  prepTimeSeconds?: number;
  timeLimitSeconds: number;
  options?: QuestionOption[];
  blanks?: Blank[];
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  points: number;
  /**
   * Which exams set this question. It lives on the question, not on its
   * passage: one passage is shared, and the questions on it are not.
   */
  supportedExams?: ExamType[];
  /**
   * How many options an IELTS multiple-answer item asks for ("Choose TWO
   * letters"). Absent where the exam does not say, as in PTE.
   */
  selectCount?: number;
  /**
   * The listening script is the answer key, so it is not sent with an IELTS
   * item. The player fetches it from /questions/{id}/playback on play; review
   * responses carry it in audioTranscript.
   */
  scriptOnRequest?: boolean;

  // Present only after submission, on review responses.
  correctAnswers?: string[];
  modelAnswer?: string;
  explanation?: string;
}

export interface MockSection {
  id: string;
  name: string;
  skill: SkillType;
  durationMinutes: number;
  questionIds: string[];
}

export interface Mock {
  id: string;
  examVersionId: string;
  exam: ExamType;
  title: string;
  description: string;
  totalDurationMinutes: number;
  totalQuestions: number;
  isDiagnostic: boolean;
  /**
   * The paper is composed per learner when they start it, so `sections` and
   * `totalQuestions` are empty here — there is no fixed question list to
   * report. These go through the reading mock endpoints, not GET /mocks/:id,
   * which refuses them with a 409.
   */
  isGenerated: boolean;
  sections: MockSection[];
}

// ---------------------------------------------------------------------------
// Reading passages
// ---------------------------------------------------------------------------

/**
 * One labelled block of a passage. The label carries meaning: a Matching
 * Information or Match The Heading answer *is* a paragraph label.
 */
export interface ReadingParagraph {
  label: string;
  text: string;
}

/**
 * Reusable reading content. It has no exam: the same text is set by IELTS and by
 * PTE with different tasks on it, and which exam may deal a task is recorded on
 * the questions (`Question.supportedExams`).
 */
export interface ReadingPassage {
  id: string;
  examVersionId: string;
  title: string;
  subtitle?: string;
  paragraphs: ReadingParagraph[];
  /** Attributed excerpts, for passages written in several voices. */
  sources?: ReadingParagraph[];
  wordCount: number;
  difficulty: 'easy' | 'medium' | 'hard';
  topic?: string;
  tags: string[];
  passageSlot?: 'A' | 'B' | 'C' | 'custom';
}

/** One task set on a passage: a type, its instruction line, its questions. */
export interface ReadingGroup {
  id: string;
  passageId: string;
  position: number;
  typeId: string;
  typeName: string;
  instructions: string;
  /** Heads the box a summary set is printed in, the way a real paper titles one. */
  boxTitle?: string;
  /** Material belonging to the task, not the passage — the boxes to order. */
  resources?: ReadingParagraph[];
  /**
   * Whether to render the passage this group hangs from.
   *
   * 'hidden' is for tasks whose text is a gapped rewrite of the passage: the
   * learner works on `question.contextPassage`, and showing the clean original
   * beside it would give away every gap.
   */
  passageDisplay?: 'full' | 'hidden';
  timeLimitSeconds?: number;
  /** The diagram a diagram-label set is completed on. */
  imageUrl?: string;
  questions: Question[];
}

/**
 * A passage with some of its groups: one for practice, one section for a mock.
 *
 * `passage` is optional because a set does not always have one. Re-order
 * Paragraphs is dealt as groups with no passage — its boxes are the whole task.
 */
export interface ReadingSet {
  passage?: ReadingPassage;
  groups: ReadingGroup[];
  totalQuestions: number;
}

/** An entry in the "what can I practise?" menu, with the size of the bank. */
export interface ReadingTaskType {
  typeId: string;
  typeName: string;
  passageCount: number;
  questionCount: number;
}

/** A passage the practice list offers for a reading task type. */
export interface ReadingPracticePassage {
  id: string;
  title: string;
  topic?: string;
  difficulty: string;
  wordCount: number;
  /** Questions of the chosen task type on this passage. */
  questionCount: number;
  /** The chosen task types this passage carries. */
  typeIds?: string[];
  /** When this learner last practised it, if ever. */
  practisedAt?: string;
}

/** One generated reading paper. `sets` is filled only when it is being sat. */
export interface ReadingMockSession {
  id: string;
  mockId: string;
  mockTitle?: string;
  exam: ExamType;
  examVersionId: string;
  status: 'in_progress' | 'submitted' | 'abandoned';
  durationMinutes: number;
  totalQuestions: number;
  passageIds: string[];
  createdAt: string;
  submittedAt?: string;
  /**
   * True when the bank had no unseen passages left and one had to be repeated.
   * Shown to the learner rather than hidden — a repeat is not a bug, but it
   * looks like one if nothing says so.
   */
  reusedPassages: boolean;
  sets?: ReadingSet[];
  /** When the paper's time runs out, kept by the server. */
  expiresAt?: string;
  /** Time left on the server's clock when this session was read. */
  secondsRemaining?: number;
  /** Answers saved so far, restored when the paper is reopened. */
  draftAnswers?: AnswerSubmission[];
}

// ---------------------------------------------------------------------------
// Learner activity
// ---------------------------------------------------------------------------

/**
 * One answer as sent to the server. Note what is absent: no score and no
 * correctness flag — the server decides both.
 */
export interface AnswerSubmission {
  questionId: string;
  textResponse?: string;
  selectedOptions?: string[];
  blankResponses?: Record<string, string>;
  timeSpentSeconds?: number;
  /** A spoken answer, held in the browser and sent on its own (the French level check). */
  audio?: { base64: string; format: string; durationSeconds: number };
}

export interface PracticeAttempt {
  id: string;
  questionId: string;
  questionTitle?: string;
  skill?: SkillType;
  typeName?: string;
  prompt?: string;
  exam?: ExamType;
  examVersionId: string;
  isCorrect: boolean;
  score: number;
  maxScore: number;
  accuracyPercentage: number;
  feedback: string;
  userResponse?: string;
  timeSpentSeconds: number;
  createdAt: string;
  /** The reading passage or listening part it belongs to (the history list only). */
  setId?: string;
  setTitle?: string;
}

export interface MockAttempt {
  id: string;
  mockId: string;
  examVersionId: string;
  exam: ExamType;
  userScore: number;
  skillScores: Partial<Record<SkillType, number>>;
  totalCorrect: number;
  totalQuestions: number;
  durationSeconds: number;
  completedAt: string;
}

/**
 * What POST /mocks/:id/submit returns. Richer than the stored attempt because
 * it also reports what the score did *not* cover — speaking and writing are
 * not auto-graded, so they are excluded rather than guessed at.
 */
export interface MockSubmitOutcome {
  attempt: MockAttempt;
  xpAwarded: number;
  scoredQuestions: number;
  ungradedQuestions: number;
  scoreConfidence: string;
  /**
   * The paper with its answer key restored, in the order it was dealt. Only
   * generated reading mocks return this; it is safe because the paper is
   * already graded and closed by the time it is sent.
   */
  review?: Question[];
  /** The French level check's report (POST /french/level-check/submit). */
  frenchLevel?: FrenchLevelResult;
}

/** The free TCF Canada level check (migration 000345): taken once, rated by level. */
export const FRENCH_LEVEL_CHECK_ID = 'mock-french-mini';
/** The level check stores each skill's level as its index here. */
export const CEFR_LEVELS = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export interface FrenchTaskFeedback {
  level: string;
  summary: string;
  tips: string[];
}

export interface FrenchLevelResult {
  skills: Partial<Record<SkillType, string>>;
  overall: string;
  frenchLevel: FrenchLevel;
  feedback?: Partial<Record<SkillType, FrenchTaskFeedback>>;
  /** Writing or speaking that could not be rated (no answer, or no AI). */
  unrated?: SkillType[];
}

export interface Mistake {
  id: string;
  questionId: string;
  questionTitle: string;
  exam: ExamType;
  skill: SkillType;
  typeName: string;
  prompt: string;
  userResponse: string;
  correctResponse: string;
  explanation: string;
  errorTag: string;
  failedCount: number;
  resolved: boolean;
  lastAttemptedAt: string;
}

export interface TimelinePoint {
  label: string;
  date: string;
  count: number;
  resolved: number;
}

export interface TagStat {
  tag: string;
  count: number;
}

export interface MistakeAnalytics {
  period: 'weekly' | 'monthly';
  total: number;
  unresolved: number;
  resolved: number;
  repeatCount: number;
  bySkill: Partial<Record<SkillType, number>>;
  byTag: TagStat[];
  timeline: TimelinePoint[];
}

// ---------------------------------------------------------------------------
// AI evaluation
// ---------------------------------------------------------------------------

export interface EvaluationCriterion {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
  /** The trait on Pearson's own points (PTE); score is it on 10-90. */
  points?: number;
  maxPoints?: number;
}

export interface SentenceFeedback {
  original: string;
  correction: string;
  issueType: string;
  explanation: string;
}

export interface Evaluation {
  id: string;
  questionId?: string;
  exam: ExamType;
  skill: SkillType;
  evaluationVersion: string;
  /** Null when the model could not produce a defensible score. */
  estimatedScore: number | null;
  scoreConfidence: 'low' | 'medium' | 'high';
  summary: string;
  criteria: EvaluationCriterion[];
  strengths: string[];
  weaknesses: string[];
  sentenceFeedback: SentenceFeedback[];
  /** Optional better phrasings, only for an IELTS answer above band 7. Not errors: never underlined. */
  suggestions?: SentenceFeedback[];
  modelRewrite?: string;
  transcript?: string;
  /** What the learner wrote, on writing tasks rated since answers were kept. */
  answer?: string;
  /** One good answer to the same task: French writing and speaking only. */
  sampleAnswer?: string;
  /** Read Aloud / Repeat Sentence: the given text marked word by word. */
  words?: WordMark[];
  createdAt: string;
  /** True while the spoken answer's recording can be replayed (1 year). */
  hasRecording?: boolean;
  /** On the history list only. */
  questionTitle?: string;
  typeName?: string;
  /** On the history list only: the mock this answer was part of. */
  mockAttemptId?: string;
  pteMockSessionId?: string;
}

export interface WordMark {
  text: string;
  said: boolean;
  pauseAfter?: boolean;
  /** Heard, but hard to understand (from the audio rating). */
  unclear?: boolean;
}

// ---------------------------------------------------------------------------
// Progress, gamification and notifications
// ---------------------------------------------------------------------------

export interface SkillProgress {
  skill: SkillType;
  attempts: number;
  accuracy: number;
  estimate: number | null;
  /** 'no_data' until the learner has attempted something in this skill. */
  status: 'no_data' | 'needs_work' | 'steady' | 'strong';
  /** Published questions in the bank for this skill and the learner's exam. */
  available: number;
  /** Distinct questions of this skill the learner has answered, all-time. */
  completed: number;
}

export interface ProgressSummary {
  estimate: ScoreEstimate;
  skills: SkillProgress[];
  /** JLPT only: practice accuracy in vocabulary, grammar, reading and listening. */
  sections?: { section: string; attempts: number; accuracy: number; status: string; available?: number; completed?: number }[] | null;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  skill: SkillType;
  taskType?: string;
  targetCount: number;
  completedCount: number;
  xpReward: number;
  completed: boolean;
}

export interface GamificationSummary {
  xp: number;
  level: number;
  xpToNextLevel: number;
  streakDays: number;
  dailyMissions: DailyMission[];
}

export interface XPTransaction {
  id: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  actionUrl?: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Billing
// ---------------------------------------------------------------------------

export interface SubscriptionPlan {
  id: SubscriptionTier | MockPackId;
  name: string;
  priceNPR: number;
  /** Paddle's price in whole US dollars (Canadian for the French plans), for learners who pay through Paddle (lib/paddle.ts). */
  priceUSD?: number;
  durationMonths: number;
  durationDays: number;
  bonusDays: number;
  features: string[];
  /** Daily allowance of task sets, in any skill. */
  subTestsPerDay: number;
  /** @deprecated Duplicate of subTestsPerDay, served while older builds exist. */
  aiEvaluationsPerDay?: number;
  mockTestsIncluded: number;
  isPopular: boolean;
  /** Speaking and writing answers the AI may mark per aiGradingsPeriod. */
  aiGradingsPerPeriod?: number;
  aiGradingsPeriod?: AIGradingsPeriod;
  /** No daily sub-test or tutor limit. Full mocks and AI gradings are counted on every plan. */
  unlimited?: boolean;
  /** A mock pack's full mocks; absent on a plan. */
  mockCredits?: number;
}

export interface Pagination {
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------



export interface StudyPlanEvent {
  id: string;
  date: string;
  title: string;
  type: 'diagnostic' | 'mock' | 'practice' | 'review' | string;
  completed: boolean;
}

export interface StudyPlanData {
  currentMonth: string;
  selectedDate: string;
  activeDays: string[];
  dailyTargetMinutes: number;
  completedMinutesToday: number;
  scheduledEvents: StudyPlanEvent[];
}

// ---------------------------------------------------------------------------
// Mock Papers (Numbered Tests)
// ---------------------------------------------------------------------------

export type MockPaperStatus = 'not_started' | 'in_progress' | 'completed';

export interface MockPaperItem {
  id: string;
  exam: string;
  section: string;
  module: string;
  number: number;
  revision: number;
  title: string;
  status: MockPaperStatus;
  sessionId?: string;
  lastAttemptSessionId?: string;
  /** The mock_attempts row of the last completed attempt; IELTS Review opens it. */
  attemptId?: string;
  score?: number | null;
  lastAttemptAt?: string;
  attemptCount: number;
  isUpdated: boolean;
  /** Where the paper's questions come from: 'original' or 'exam_memories'. */
  sources?: string[];
  /** How many of the paper's questions are easy, medium and hard. */
  levels?: Record<string, number>;
}





