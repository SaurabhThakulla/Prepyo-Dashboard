// Every call the institution pages make to the backend (/api/v1/institution).
import { api } from '@/lib/api';
import type { Evaluation } from '@/lib/types';

// none = no credits bought yet; active = credits left or students with access;
// expired = every credit used and every student's access ended.
export type InstitutionStatus = 'none' | 'active' | 'expired';

// Credits are bought per exam group, priced apart: IELTS and PTE, and EPS-TOPIK and JLPT.
export interface Credits {
  ieltsPte: number;
  epsJlpt: number;
}
export type CreditGroup = keyof Credits;

// The API's name for each group (institution_credits.exam_group) and how it reads.
export const CREDIT_GROUPS: { key: CreditGroup; api: 'ielts_pte' | 'eps_jlpt'; label: string }[] = [
  { key: 'ieltsPte', api: 'ielts_pte', label: 'IELTS, PTE' },
  { key: 'epsJlpt', api: 'eps_jlpt', label: 'EPS-TOPIK, JLPT' },
];

/** The credit group a student on this exam uses. */
export const creditGroupOf = (exam: string): CreditGroup => (exam === 'EPS_TOPIK' || exam === 'JLPT' ? 'epsJlpt' : 'ieltsPte');

// One credit gives one student this many days of access.
export const ACCESS_DAYS = 30;

// What one credit costs by how many are bought at once, in rupees: the more,
// the cheaper. `to` null is open-ended. Keep in step with creditTiers and
// MinCredits (Prepyo-Backend/internal/institution/institution.go).
export const MIN_CREDITS = 5;
export const CREDIT_TIERS: { from: number; to: number | null; perCredit: Credits }[] = [
  { from: MIN_CREDITS, to: 25, perCredit: { ieltsPte: 500, epsJlpt: 200 } },
  { from: 26, to: 50, perCredit: { ieltsPte: 400, epsJlpt: 180 } },
  { from: 51, to: null, perCredit: { ieltsPte: 300, epsJlpt: 150 } },
];

/** The price tier `count` credits bought at once fall in; undefined under MIN_CREDITS. */
export const creditTier = (count: number) => [...CREDIT_TIERS].reverse().find(t => count >= t.from);

// EPS-TOPIK and JLPT are a monthly subscription per consultancy, for all its students on
// them (no credits). Keep in step with SubscriptionPriceNPR in institution.go.
export const SUBSCRIPTION_PLANS = [
  { months: 1, priceNpr: 2200 },
  { months: 6, priceNpr: 12000 },
];

/** True while an EPS-TOPIK and JLPT subscription that ends at `until` runs. */
export const subscriptionRunning = (until?: string | null) => !!until && new Date(until).getTime() > Date.now();

const dayMonth = (iso: string) => new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

/** The EPS-TOPIK and JLPT subscription in a few words. */
export const subscriptionSummary = (until?: string | null) =>
  subscriptionRunning(until) ? `EPS/JLPT until ${dayMonth(until!)}` : until ? `EPS/JLPT ended ${dayMonth(until)}` : 'EPS/JLPT not subscribed';

/** IELTS/PTE credits left and the EPS-TOPIK and JLPT subscription, in a few words. */
export const creditSummary = (credits?: Credits, epsJlptUntil?: string | null) =>
  `${credits?.ieltsPte ?? 0} IELTS/PTE · ${subscriptionSummary(epsJlptUntil)}`;

/** What `count` credits for the group cost bought at once, in rupees; 0 under MIN_CREDITS. */
export const creditsPrice = (group: CreditGroup, count: number) => {
  const tier = creditTier(count);
  return tier ? count * tier.perCredit[group] : 0;
};

export const STUDENT_ALLOWANCE =
  '1,100 AI credits every 30 days for marked answers, sectional mocks and full mocks, with no daily limit; reading and listening practice is free';

export const AI_GRADINGS_PER_MONTH = 1100;

/** When a student's current AI gradings end: each credit's 30 days, counted back from accessUntil as the server does. YYYY-MM-DD. */
export const gradingPeriodEnd = (accessUntil: string, now = Date.now()) => {
  const period = ACCESS_DAYS * 86_400_000;
  const until = new Date(accessUntil).getTime();
  return new Date(until - Math.max(0, Math.ceil((until - now) / period) - 1) * period).toISOString().slice(0, 10);
};

export type ExamCode = 'IELTS' | 'PTE' | 'EPS_TOPIK' | 'JLPT' | 'CDS';

// The institution's details, kept up to date from its Settings page.
export interface InstitutionProfile {
  exams: ExamCode[];
  city: string;
  branches: number;
  monthlyStudents: string;
  brandColor: string;
}

export interface InstitutionAccount {
  admin: { name: string; email: string };
  institution: {
    name: string;
    code: string;
    status: InstitutionStatus;
    // Credits left to give students, per exam group (EPS/JLPT is always 0: it is a subscription).
    credits: Credits;
    // When the EPS-TOPIK and JLPT subscription ends (or ended); null if never bought.
    epsJlptUntil?: string | null;
    // Students whose credit-paid access is running now.
    studentsWithAccess: number;
    // The exams Prepyo's plan includes: students can be given only these.
    planExams?: ExamCode[];
    profile: InstitutionProfile;
    logoUrl?: string;
  };
}

// What a student did in the chosen period; lastActiveAt is all time, aiGradingsThisMonth the current credit's 30 days.
export interface StudentUsage {
  practiceAttempts: number;
  mocksCompleted: number;
  aiEvaluations: number;
  tutorMessages: number;
  lastActiveAt: string | null;
  aiGradingsThisMonth: number;
}

export interface Student {
  id: string;
  name: string;
  username: string;
  // Optional contact email, for the institution only; '' or missing when not given.
  email?: string;
  createdAt: string;
  disabled: boolean;
  // When the student's credit-paid access ends; after it they are off until given another credit.
  accessUntil?: string | null;
  exam: ExamCode;
  batchId: string | null;
  usage: StudentUsage;
  // The last finished mock, on the exam's own scale; null before the first.
  latestMock: MockScore | null;
  // Missing from an older API; read it through readinessOf.
  readiness?: Readiness;
  // They already had a Prepyo account, which joined with its history.
  movedIn?: boolean;
}

// Whether the student can book the real exam: ready once their last 2 full mocks
// (last 90 days, their exam) each meet their target score.
export interface Readiness {
  status: 'ready' | 'in_progress';
  // The institution's target for the exam, else the student's own.
  target: number | null;
  targetFrom?: 'institution' | 'student' | '';
  // Newest first, at most 2, on the exam's own scale.
  fullMocks: number[];
}

export interface MockScore {
  exam: ExamCode;
  title: string;
  score: number;
  at: string;
}

// A class the institution groups students into.
export interface Batch {
  id: string;
  name: string;
  exam: ExamCode;
  startsOn: string | null; // YYYY-MM-DD
  endsOn: string | null;
  students: number;
}

export interface BatchForm {
  name: string;
  exam: ExamCode;
  startsOn: string; // YYYY-MM-DD or empty
  endsOn: string;
}

export interface StudentProgress {
  exam: ExamCode;
  targetScore: number | null;
  // Oldest first, the latest 30.
  mocks: MockScore[];
  // The last 12 weeks, oldest first; weekStart is a Monday.
  weeks: { weekStart: string; answers: number; averageAccuracy: number | null }[];
}

export type PaymentMethod = 'cash' | 'bank' | 'esewa' | 'khalti' | 'fonepay' | 'other';

export const PAYMENT_METHODS: { id: PaymentMethod; name: string }[] = [
  { id: 'cash', name: 'Cash' },
  { id: 'bank', name: 'Bank transfer' },
  { id: 'esewa', name: 'eSewa' },
  { id: 'khalti', name: 'Khalti' },
  { id: 'fonepay', name: 'Fonepay' },
  { id: 'other', name: 'Other' },
];

// What a student owes and has paid, in whole rupees.
export interface StudentFee {
  studentId: string;
  name: string;
  username: string;
  exam: ExamCode; // the course the student is on
  batchId: string | null;
  set: boolean; // false until a fee is entered
  totalNpr: number;
  discountNpr: number;
  paidNpr: number;
  // What was paid on a day of the current calendar month.
  paidThisMonthNpr?: number;
  balanceNpr: number; // negative when the student paid more than the fee
  dueOn: string | null;
  overdue: boolean;
}

export interface FeeTotals {
  billedNpr: number;
  collectedNpr: number;
  outstandingNpr: number;
  overdue: number;
}

export interface Payment {
  id: string;
  studentId: string;
  receiptNo: number;
  amountNpr: number;
  paidOn: string;
  method: PaymentMethod;
  note: string;
  // When the student was last emailed this receipt; it can be sent again 12 hours later.
  receiptEmailedAt: string | null;
}

export interface StudentActivity {
  name: string;
  username: string;
  skills: { skill: string; attempts: number; averageAccuracy: number | null }[];
  recent: {
    kind: 'practice' | 'mock';
    exam: string;
    skill: string;
    task: string;
    title: string;
    score: number | null;
    maxScore: number | null;
    accuracy: number | null;
    at: string;
    questionId?: string;
    isCorrect: boolean | null;
    // The reading passage or listening part the question belongs to.
    setId?: string;
    setTitle?: string;
  }[];
}

// The admin's own account.
// One sign-in for admins and students: an admin gets their account, a student is signed in as a learner.
export const logIn = (email: string, password: string) =>
  api.post<InstitutionAccount | { student: true }>('/institution/login', { email, password });

export const logOut = () => api.post('/institution/logout');

export const fetchAccount = () => api.get<InstitutionAccount>('/institution/me');

export const saveProfile = (profile: InstitutionProfile) => api.put<InstitutionAccount>('/institution/profile', profile);

// The brand colour on its own, so it saves before the rest of the profile is filled in.
export const saveBrandColor = (brandColor: string) => api.put<InstitutionAccount>('/institution/brand-color', { brandColor });

export const uploadLogo = (file: Blob) => api.upload<{ logoUrl: string }>('/institution/logo', file);

// The signature printed on fee receipts, and who signs. Private to the admin.
export interface ReceiptSignature {
  hasImage: boolean;
  signerName: string;
  signerTitle: string;
  updatedAt: string | null;
}

// The image itself; add ?v=<updatedAt> so a new one is fetched again.
export const SIGNATURE_IMAGE_URL = '/api/v1/institution/signature/image';

export const fetchSignature = () => api.get<{ signature: ReceiptSignature }>('/institution/signature');

export const saveSigner = (signerName: string, signerTitle: string) =>
  api.put<{ signature: ReceiptSignature }>('/institution/signature', { signerName, signerTitle });

export const uploadSignature = (file: Blob) => api.upload<{ signature: ReceiptSignature }>('/institution/signature/image', file);

export const removeSignatureImage = () => api.delete<{ signature: ReceiptSignature }>('/institution/signature/image');

// The admin's students. A password comes back only when it is created or reset.
/** A student is off when turned off, or when their credit-paid access has ended. */
export const accessEnded = (student: Pick<Student, 'accessUntil'>, now = Date.now()) =>
  !student.accessUntil || new Date(student.accessUntil).getTime() <= now;

// One change to the institution's credits: a pack added (+size) or a credit given to a student (-1).
export interface CreditEntry {
  group: 'ielts_pte' | 'eps_jlpt';
  change: number;
  priceNpr?: number;
  studentName?: string;
  at: string;
}

export interface SubscriptionEntry {
  months: number;
  priceNpr: number;
  startsAt: string;
  endsAt: string;
  at: string;
}

export const fetchCreditLog = () => api.get<{ credits: CreditEntry[]; subscriptions?: SubscriptionEntry[] }>('/institution/credits');

export const fetchStudents = (days: number) => api.get<{ students: Student[] }>(`/institution/students?days=${days}`);

/** Whose learners a view reads: a consultancy's own students, or any learner for the Prepyo admin. */
export type LearnerBase = '/institution/students' | '/admin/users';

export const fetchStudentActivity = (id: string, days: number, base: LearnerBase = '/institution/students') =>
  api.get<StudentActivity>(`${base}/${id}/activity?days=${days}`);

// A disabled student cannot sign in; their history and seat are kept.
/** Uses a credit of the student's exam group: 30 more days of AI marking and full access. */
export const activateStudent = (id: string) => api.post<{ accessUntil: string }>(`/institution/students/${id}/activate`);

export const setStudentDisabled = (id: string, disabled: boolean) =>
  api.put(`/institution/students/${id}/disabled`, { disabled });

/** Adds a student; with no password one is generated, which they must change at first sign-in. */
export const addStudent = (name: string, exam: ExamCode, batchId = '', email = '', password = '') =>
  api.post<{ student: Student; password: string }>('/institution/students', {
    name,
    exam,
    ...(batchId ? { batchId } : {}),
    ...(email ? { email } : {}),
    ...(password ? { password } : {}),
  });

// An empty batchId takes the student out of their batch.
export const setStudentBatch = (id: string, batchId: string) => api.put(`/institution/students/${id}/batch`, { batchId });

export const fetchStudentProgress = (id: string, base: LearnerBase = '/institution/students') =>
  api.get<StudentProgress>(`${base}/${id}/progress`);

// Batches. Deleting one keeps its students, without a batch.
export const fetchBatches = () => api.get<{ batches: Batch[] }>('/institution/batches');

export const createBatch = (form: BatchForm) => api.post<{ batch: Batch }>('/institution/batches', form);

export const updateBatch = (id: string, form: BatchForm) => api.put<{ batch: Batch }>(`/institution/batches/${id}`, form);

export const deleteBatch = (id: string) => api.delete(`/institution/batches/${id}`);

// Fees and payments.
export const fetchFees = () => api.get<{ students: StudentFee[]; totals: FeeTotals }>('/institution/fees');

export const setStudentFee = (id: string, fee: { totalNpr: number; discountNpr: number; dueOn: string }) =>
  api.put(`/institution/students/${id}/fee`, fee);

export const fetchPayments = (id: string) => api.get<{ payments: Payment[] }>(`/institution/students/${id}/payments`);

export const addPayment = (id: string, payment: { amountNpr: number; paidOn: string; method: PaymentMethod; note: string }) =>
  api.post<{ payment: Payment }>(`/institution/students/${id}/payments`, payment);

export const deletePayment = (id: string) => api.delete(`/institution/payments/${id}`);

/** Emails the student the receipt PDF for one payment. emailed is false when they have no email on file or email is off. */
export const emailReceipt = (paymentId: string, pdf: Blob) =>
  api.upload<{ emailed: boolean; to?: string; reason?: 'no_email' | 'email_off' | 'daily_limit' | 'too_soon'; retryAt?: string }>(`/institution/payments/${paymentId}/receipt-email`, pdf);

// Exams the institution can set one booking target for, applied to all their students.
export type TargetExam = 'PTE' | 'IELTS';
export const TARGET_EXAMS: TargetExam[] = ['PTE', 'IELTS'];
export type Targets = Partial<Record<TargetExam, number>>;

export const fetchTargets = () => api.get<{ targets: Targets }>('/institution/targets');

// A number sets the exam's target, null clears it (students' own targets apply again).
export const saveTargets = (targets: Partial<Record<TargetExam, number | null>>) =>
  api.put<{ targets: Targets }>('/institution/targets', { targets });

// Switches the exam the student practises; their target score is cleared.
export const setStudentExam = (id: string, exam: ExamCode) => api.put(`/institution/students/${id}/exam`, { exam });

/** Gives a student a new password: the one typed, or a generated one they must change at next sign-in. */
export const resetStudentPassword = (id: string, password = '') =>
  api.post<{ password: string }>(`/institution/students/${id}/reset-password`, password ? { password } : undefined);

export const removeStudent = (id: string) => api.delete(`/institution/students/${id}`);

// Whether an address belongs to an institution (404 if not).
export const lookUpInstitution = (code: string) =>
  api.get<{ name: string; code: string; brandColor?: string; logoUrl?: string }>(`/institution/lookup/${encodeURIComponent(code)}`);

// Changes the email the student signs in with.
export const setStudentEmail = (id: string, email: string) =>
  api.put<{ email: string }>(`/institution/students/${id}/email`, { email });

// ---------------------------------------------------------------- Institute Mocks

export type InstituteMockKind = 'full' | 'speaking' | 'writing' | 'reading' | 'listening';
export type InstituteMockExam = 'PTE' | 'IELTS' | 'JLPT' | 'EPS_TOPIK';
export type IELTSModule = 'academic' | 'general_training';
/** An IELTS module or a JLPT level. */
export type MockModule = IELTSModule | 'n5' | 'n4' | '5q' | '4q';
/** "JLPT N5" or, as NAT-TEST names the same paper, "NAT-TEST 5Q". */
export const japaneseTestName = (module?: string) => `${module?.endsWith('q') ? 'NAT-TEST' : 'JLPT'} ${module?.toUpperCase() ?? ''}`.trim();

/** JLPT and EPS-TOPIK: one of Prepyo's numbered papers, marked by its answer key. */
export const isSetPaper = (exam: InstituteMockExam) => exam === 'JLPT' || exam === 'EPS_TOPIK';
export const mockExamName = (exam: InstituteMockExam) => (exam === 'EPS_TOPIK' ? 'EPS-TOPIK' : exam);

export interface SetResult {
  score: number;
  max: number;
  correct: number;
  total: number;
  sections: { skill: string; name: string; score: number; max: number; min?: number }[];
  /** JLPT only: EPS-TOPIK has no fixed pass mark. */
  passMark?: number;
  passed?: boolean;
}

/** The tests an exam's Institute Mock can be: the full test or one section, in the test's order. */
export const instituteMockKinds = (exam: InstituteMockExam): { id: InstituteMockKind; name: string }[] =>
  isSetPaper(exam)
    ? [{ id: 'full', name: `Full ${mockExamName(exam)} test` }]
    : exam === 'IELTS'
    ? [
        { id: 'full', name: 'Full IELTS test' },
        { id: 'listening', name: 'Listening section' },
        { id: 'reading', name: 'Reading section' },
        { id: 'writing', name: 'Writing section' },
        { id: 'speaking', name: 'Speaking section' },
      ]
    : [
        { id: 'full', name: 'Full PTE test' },
        { id: 'speaking', name: 'Speaking section' },
        { id: 'writing', name: 'Writing section' },
        { id: 'reading', name: 'Reading section' },
        { id: 'listening', name: 'Listening section' },
      ];

export type MockState = 'draft' | 'scheduled' | 'open' | 'closed';

export interface InstituteMockSummary {
  id: string;
  name: string;
  exam: InstituteMockExam;
  module?: MockModule;
  kind: InstituteMockKind;
  title: string;
  state: MockState;
  opensAt: string | null;
  closesAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  students: number;
  started: number;
  waiting: number;
  released: number;
  questions: number;
  needed: number;
}

export interface MockSlot {
  task: string;
  name: string;
  count: number;
  part: string;
  skill: string;
}

export interface BankQuestion {
  id: string;
  task: string;
  title: string;
  preview: string;
  difficulty: string;
  imageUrl?: string;
  audioUrl?: string;
  seenBy: number;
}

export interface PaperItem {
  questionId: string;
  task: string;
  part?: string;
}

export interface MockAttemptRow {
  id: string;
  userId: string;
  name: string;
  username: string;
  status: 'in_progress' | 'submitted' | 'released';
  submittedAt: string | null;
  releasedAt: string | null;
  purgeAfter: string | null;
  finalScore: number | null;
}

/** A student the mock is given to, with their sitting once they start. */
export interface MockRosterRow {
  userId: string;
  name: string;
  username: string;
  attemptId?: string;
  status: 'not_started' | MockAttemptRow['status'];
  submittedAt: string | null;
  finalScore: number | null;
}

export interface InstituteMockDetail extends InstituteMockSummary {
  slots: MockSlot[];
  items: (PaperItem & { question: BankQuestion | null })[];
  studentIds: string[];
  attempts: MockAttemptRow[];
  /** Every student given the mock, started or not. Older servers leave it out. */
  roster?: MockRosterRow[];
}

export interface MockForm {
  name: string;
  kind: InstituteMockKind;
  opensAt: string | null;
  closesAt: string | null;
  studentIds: string[];
  items: PaperItem[];
}

export interface PteResult {
  overall: number | null;
  skills: Record<string, number>;
  unscored: number;
  answered: number;
  items: number;
}

export interface ReviewItem {
  position: number;
  task: string;
  taskName: string;
  part: string;
  marking: 'key' | 'spoken' | 'written';
  status: string;
  title: string;
  prompt: string;
  passage?: string;
  imageUrl?: string;
  audioUrl?: string;
  response?: string;
  correct?: string;
  transcript?: string;
  aiScore: number | null;
  feedback?: string;
  level: number | null;
  comment: string;
  hasRecording: boolean;
  needsMark: boolean;
}

/** An IELTS sitting's bands: each section's, and the overall band when all four were sat. */
export interface IeltsResult {
  overall: number | null;
  skills: Record<string, number>;
}

export interface IeltsTurn {
  position: number;
  part: number;
  question: string;
  transcript: string;
  seconds: number;
  hasRecording: boolean;
  /** This answer rated on its own, as the student's review shows it; absent on older tests. */
  evaluation?: Evaluation;
}

export interface EvaluationCriterion {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
}

/** One reading passage, as the student read it. */
export interface ReviewPassage {
  title: string;
  subtitle?: string;
  paragraphs: { label: string; text: string }[];
}

/** One question of a Listening or Reading paper: what was asked, the student's answer and the key. */
export interface IeltsAnswer {
  /** The paper's question numbers it covers: one, or more for a gap fill or "Choose TWO". */
  from: number;
  to: number;
  /** A listening question's part (1 to 4) or a reading question's passage (1 to 3). */
  part?: number;
  question: string;
  /** Empty when the student left it blank. */
  response: string;
  correct: string;
  marks: number;
  outOf: number;
}

/** One thing the teacher looks at in an IELTS section: a writing task, the speaking test, or a paper's score. */
export interface IeltsPart {
  key: 'task1' | 'task2' | 'speaking' | 'listening' | 'reading';
  name: string;
  title?: string;
  prompt?: string;
  imageUrl?: string;
  response?: string;
  words?: number;
  turns?: IeltsTurn[];
  correct?: number;
  total?: number;
  /** A Listening or Reading paper, question by question; absent once the answers are cleaned up. */
  answers?: IeltsAnswer[];
  /** A listening paper's audio, one per part, by part number. */
  recordings?: Record<number, string>;
  /** A listening paper's transcripts, part 1 first. */
  scripts?: string[];
  /** A reading paper's passages, passage 1 first. */
  passages?: ReviewPassage[];
  aiBand: number | null;
  summary?: string;
  criteria?: EvaluationCriterion[];
  markable: boolean;
  band: number | null;
  comment: string;
  needsMark: boolean;
}

export interface IeltsSection {
  skill: string;
  name: string;
  status: 'not_started' | 'in_progress' | 'submitted';
  aiBand: number | null;
  finalBand: number | null;
  parts: IeltsPart[];
}

export interface MockReview {
  attemptId: string;
  mockId: string;
  mockName: string;
  exam: InstituteMockExam;
  module?: MockModule;
  kind: InstituteMockKind;
  studentName: string;
  username: string;
  status: MockAttemptRow['status'];
  submittedAt: string | null;
  releasedAt: string | null;
  purgeAfter: string | null;
  purgedAt: string | null;
  comment: string;
  reviewerName: string;
  aiResult: PteResult | null;
  finalResult: PteResult | null;
  finalScore: number | null;
  items: ReviewItem[];
  levels: number[];
  // IELTS only.
  sections?: IeltsSection[];
  bands?: number[];
  ieltsAiResult?: IeltsResult | null;
  ieltsResult?: IeltsResult | null;
  // JLPT and EPS-TOPIK only: the answer key's result, and the released one.
  setResult?: SetResult | null;
  setFinal?: SetResult | null;
}

export interface BandMark {
  key: IeltsPart['key'];
  band: number | null;
  comment: string;
}

export const fetchInstituteMocks = () => api.get<{ mocks: InstituteMockSummary[] }>('/institution/mocks');
export const createInstituteMock = (form: { name: string; exam: InstituteMockExam; kind: InstituteMockKind; module?: MockModule }) =>
  api.post<{ mock: InstituteMockDetail }>('/institution/mocks', form);
export const fetchInstituteMock = (id: string) => api.get<{ mock: InstituteMockDetail }>(`/institution/mocks/${id}`);
export const saveInstituteMock = (id: string, form: MockForm) => api.put<{ mock: InstituteMockDetail }>(`/institution/mocks/${id}`, form);
export const fillInstituteMock = (id: string) => api.post<{ mock: InstituteMockDetail }>(`/institution/mocks/${id}/fill`);
/** One of Prepyo's numbered tests a mock can take whole; itemIds are what it puts on the paper. */
export interface ReadyPaper {
  number: number;
  title: string;
  itemIds: string[];
}
export const fetchReadyPapers = (id: string) => api.get<{ papers: ReadyPaper[] }>(`/institution/mocks/${id}/papers`);
export const putReadyPaper = (id: string, number: number) =>
  api.post<{ mock: InstituteMockDetail }>(`/institution/mocks/${id}/papers/${number}`);
/** Replaces the whole paper with a new random set, leaving out the questions on it now. */
export const shuffleInstituteMock = (id: string) => api.post<{ mock: InstituteMockDetail }>(`/institution/mocks/${id}/shuffle`);
export const publishInstituteMock = (id: string) => api.post<{ mock: InstituteMockDetail }>(`/institution/mocks/${id}/publish`);
export const deleteInstituteMock = (id: string) => api.delete(`/institution/mocks/${id}`);
export const fetchQuestionBank = (task: string, search: string, difficulty: string, offset = 0, module = '') =>
  api.get<{ questions: BankQuestion[]; total: number }>('/institution/question-bank', { task, search, difficulty, limit: 30, offset, module });
export const fetchMockReview = (mockId: string, attemptId: string) =>
  api.get<{ review: MockReview }>(`/institution/mocks/${mockId}/attempts/${attemptId}`);
export const saveMockReview = (
  mockId: string,
  attemptId: string,
  form: { marks: { position: number; level: number | null; comment: string }[]; comment: string; bands?: BandMark[] },
) => api.put<{ review: MockReview }>(`/institution/mocks/${mockId}/attempts/${attemptId}`, form);
export const releaseMockResult = (mockId: string, attemptId: string, reviewerName: string) =>
  api.post<{ review: MockReview }>(`/institution/mocks/${mockId}/attempts/${attemptId}/release`, { reviewerName });
export const mockRecordingUrl = (mockId: string, attemptId: string, position: number) =>
  `/api/v1/institution/mocks/${mockId}/attempts/${attemptId}/recordings/${position}`;
