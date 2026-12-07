import React, { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  Ban,
  BadgeCheck,
  Clock,
  LineChart,
  Mail,
  MessageCircle,
  Sparkles,
  Trophy,
  UserCog,
  Check,
  Coins,
  ChevronDown,
  Copy,
  KeyRound,
  Loader2,
  MoreHorizontal,
  RotateCcw,
  Search,
  Target,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
  CalendarClock,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, dialogBand } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api';
import { formatExamDate } from '@/lib/dates';
import {
  addPayment,
  addStudent,
  AI_GRADINGS_PER_MONTH,
  Batch,
  ExamCode,
  fetchBatches,
  fetchFees,
  ACCESS_DAYS,
  accessEnded,
  activateStudent,
  CREDIT_GROUPS,
  creditGroupOf,
  fetchStudents,
  subscriptionRunning,
  fetchTargets,
  InstitutionAccount,
  gradingPeriodEnd,
  PAYMENT_METHODS,
  PaymentMethod,
  Readiness,
  removeStudent,
  resetStudentPassword,
  saveTargets,
  setStudentFee,
  setStudentBatch,
  setStudentDisabled,
  setStudentEmail,
  setStudentExam,
  Student,
  STUDENT_ALLOWANCE,
  StudentFee,
  TARGET_EXAMS,
  TargetExam,
} from './api';
import { EXAM_CHOICES } from './profile';
import { LOGIN_PATH, sectionPath } from './paths';
import { FormError } from './FormField';
import { EXAM_TONE, FilterTabs, Kpi, TONES, useConfirm } from './ui';
import StudentActivityPanel from './StudentActivity';
import StudentProgressPanel, { scoreOutOf } from './StudentProgress';
import { emailPaymentReceipt, rupees, today } from './FeesSection';

interface Props {
  account: InstitutionAccount;
  // The exams students can be given; new students start on the first.
  exams: ExamCode[];
}

// A password is shown once, right after it is made.
interface Credentials {
  name: string;
  email: string;
  password: string;
  // Set when the student was added but their fee or payment could not be saved.
  warning?: string;
  // What happened to the receipt of the payment entered with the student.
  receipt?: string;
  // The email already had a Prepyo account, which joined instead of a new one.
  movedIn?: boolean;
}

type StatusFilter = 'all' | 'active' | 'ready' | 'idle' | 'off';

// Activity in the list and the KPIs covers the last 30 days; there is no period picker.
const PERIOD_DAYS = 30;

// A student with nothing for this long needs a nudge.
const IDLE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const shortDate = (value: string | null) =>
  value ? new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

/** A student's credit: until when it runs, or the button that activates them with one. */
function AccessCell({ student, actions }: { student: Student; actions: StudentActions }) {
  if (accessEnded(student) && bySubscription(student)) {
    return (
      <span className="text-xs font-medium text-rose-600 dark:text-rose-400" title="Renew your EPS-TOPIK and JLPT subscription to give them access again">
        Subscription ended
      </span>
    );
  }
  if (!accessEnded(student)) {
    return (
      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400" title="AI marking, full mocks and the tutor">
        Until {shortDate(student.accessUntil ?? null)}
      </span>
    );
  }
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={actions.busy}
      onClick={() => actions.activate(student)}
      className="h-7 rounded-lg border-primary/40 px-2.5 text-xs font-semibold text-primary"
      title={student.accessUntil ? `Ended ${shortDate(student.accessUntil)}. Uses 1 credit.` : 'Uses 1 credit: 30 days of AI marking and full mocks'}
    >
      <Zap className="mr-1 h-3.5 w-3.5" /> {student.accessUntil ? 'Renew' : 'Activate'}
    </Button>
  );
}

/** "today", "3d ago", "5w ago". */
function ago(value: string | null, now: number): string {
  if (!value) return 'Never';
  const days = Math.floor((now - new Date(value).getTime()) / DAY_MS);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 14) return `${days}d ago`;
  if (days < 60) return `${Math.floor(days / 7)}w ago`;
  return shortDate(value);
}

// EPS-TOPIK and JLPT students are covered by the consultancy's subscription, not activated with credits.
const bySubscription = (student: Student) => creditGroupOf(student.exam) === 'epsJlpt';

const creditGroupLabel = (exam: string) => CREDIT_GROUPS.find(g => g.key === creditGroupOf(exam))?.label ?? '';

// A student without a running credit signs in but gets no AI marking until activated.
const activateLabel = (student: Student) => (accessEnded(student) ? 'Activate · 1 credit' : 'Add 30 days · 1 credit');

const isIdle = (student: Student, now: number) =>
  !student.disabled && (!student.usage.lastActiveAt || now - new Date(student.usage.lastActiveAt).getTime() > IDLE_DAYS * DAY_MS);

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase())
    .join('');

const STATUS_TEXT = {
  none: {
    title: 'No credits yet',
    text: 'You can add students now: they sign in and practise reading and listening. Buy a pack of credits from Prepyo to activate them for AI marking and full mocks.',
    tone: 'sky',
  },
  active: { title: 'You have credits', text: `Each activated student gets ${STUDENT_ALLOWANCE}.`, tone: 'emerald' },
  expired: {
    title: 'Your credits are used up',
    text: 'Every activation has ended. Students still sign in for reading and listening; buy a pack from Prepyo to activate them again.',
    tone: 'rose',
  },
} as const;

/** The institution's home: plan and seats, the numbers that matter, and every student in one list, CRM-style. */
export default function StudentsPage({ account, exams }: Props) {
  const { institution } = account;
  const [confirm, confirmDialog] = useConfirm();
  const days = PERIOD_DAYS;
  const [students, setStudents] = useState<Student[] | null>(null);
  // Credits left, kept here so an activation shows at once without reloading the account.
  const [credits, setCredits] = useState(institution.credits ?? { ieltsPte: 0, epsJlpt: 0 });
  const [batches, setBatches] = useState<Batch[]>([]);
  const [fees, setFees] = useState<Map<string, StudentFee> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  // The student whose password is being reset, in its own dialog.
  const [resetting, setResetting] = useState<Student | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [settingTargets, setSettingTargets] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  // Students ticked in the list, to move to another batch together.
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  // The students the "Move to batch" dialog is open for.
  const [moving, setMoving] = useState<Student[] | null>(null);
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  // ?batch=<id> shows one batch, ?batch=none the students without one.
  const [searchParams, setSearchParams] = useSearchParams();
  const batchFilter = searchParams.get('batch') ?? '';
  // ?student=<id> opens that student's details, as a link from a batch does.
  const studentParam = searchParams.get('student');
  useEffect(() => {
    if (studentParam) setOpenId(studentParam);
  }, [studentParam]);
  const now = Date.now();

  // Every consultancy's students and admins sign in on this one page, with their email.
  const loginAddress = window.location.origin + LOGIN_PATH;
  // The student whose sign-in email is being changed.
  const [editingEmail, setEditingEmail] = useState<Student | null>(null);

  const load = useCallback(
    () =>
      Promise.all([
        fetchStudents(days).then(data => setStudents(data.students)),
        // Batches and fees add columns; the list works without them.
        fetchBatches()
          .then(data => setBatches(data.batches ?? []))
          .catch(() => setBatches([])),
        fetchFees()
          .then(data => setFees(data.students ? new Map(data.students.map(fee => [fee.studentId, fee])) : null))
          .catch(() => setFees(null)),
      ]).catch(err => setError(errorMessage(err))),
    [days],
  );

  useEffect(() => {
    void load();
  }, [load]);

  // run does one change, then reloads the list; a failure is shown as a toast.
  const run = async (change: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await change();
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const actions: StudentActions = {
    busy,
    reset: student => setResetting(student),
    editEmail: student => setEditingEmail(student),
    changeExam: async (student, next) => {
      if (next === student.exam) return;
      const ok = await confirm({
        title: `Switch ${student.name} to ${examLabel(next)}?`,
        description:
          creditGroupOf(next) === 'epsJlpt'
            ? 'Their practice moves to the new exam, and the target score they set for themselves is cleared. Your EPS-TOPIK and JLPT subscription covers them while it runs.'
            : creditGroupOf(next) !== creditGroupOf(student.exam) && !accessEnded(student)
            ? `Their practice moves to the new exam, and the target score they set for themselves is cleared. This uses 1 ${creditGroupLabel(next)} credit and gives ${ACCESS_DAYS} days from today.`
            : 'Their practice moves to the new exam, and the target score they set for themselves is cleared.',
        confirmLabel: 'Switch exam',
      });
      if (ok) void run(() => setStudentExam(student.id, next).then(() => undefined));
    },
    changeBatch: (student, batchId) => {
      if (batchId !== (student.batchId ?? '')) void run(() => setStudentBatch(student.id, batchId).then(() => undefined));
    },
    move: student => setMoving([student]),
    toggleDisabled: async student => {
      if (!student.disabled) {
        const ok = await confirm({
          title: `Turn off ${student.name}'s account?`,
          description: 'They are signed out and cannot sign in until you turn it back on. Their data is kept.',
          confirmLabel: 'Turn off',
          tone: 'danger',
        });
        if (!ok) return;
      }
      void run(() => setStudentDisabled(student.id, !student.disabled).then(() => undefined));
    },
    activate: async student => {
      const group = creditGroupOf(student.exam);
      const ok = await confirm({
        title: accessEnded(student) ? `Activate ${student.name}?` : `Add ${ACCESS_DAYS} days for ${student.name}?`,
        description: `This uses 1 ${creditGroupLabel(student.exam)} credit (you have ${credits[group] ?? 0} left) and gives ${ACCESS_DAYS} days of AI marking, full mocks and the tutor.`,
        confirmLabel: 'Use 1 credit',
      });
      if (!ok) return;
      void run(() => activateStudent(student.id).then(() => setCredits(prev => ({ ...prev, [group]: Math.max(0, (prev[group] ?? 0) - 1) }))));
    },
    remove: async student => {
      const ok = await confirm({
        title: `Remove ${student.name}?`,
        description: student.movedIn
          ? 'They get their own Prepyo account back on the free plan. What they did with you and their fee records are deleted. This cannot be undone.'
          : 'Their account, practice history and fee records are deleted. This cannot be undone.',
        confirmLabel: 'Remove student',
        tone: 'danger',
      });
      if (!ok) return;
      void run(async () => {
        await removeStudent(student.id);
        setOpenId(null);
      });
    },
  };

  // Moves students to a batch ('' takes them out of any), one request each, then reloads.
  const moveStudents = async (group: Student[], batchId: string) => {
    if (busy) return;
    const toMove = group.filter(s => (s.batchId ?? '') !== batchId);
    const where = batchId ? `to ${batches.find(b => b.id === batchId)?.name ?? 'the batch'}` : 'out of their batch';
    const who = (n: number) => (n === 1 ? '1 student' : `${n} students`);
    setBusy(true);
    let failed = 0;
    for (const student of toMove) {
      try {
        await setStudentBatch(student.id, batchId);
      } catch {
        failed++;
      }
    }
    await load();
    setBusy(false);
    setMoving(null);
    setSelected(new Set());
    if (failed > 0) {
      toast.error(`${who(failed)} could not be moved, try again`);
    } else if (toMove.length === 0) {
      toast.success('Nothing to move', 'These students are already in that batch.');
    } else {
      toast.success('Students moved', `${who(toMove.length)} moved ${where}.`);
    }
  };

  const filterBy = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('batch', value);
    else next.delete('batch');
    setSearchParams(next, { replace: true });
  };

  const everyone = students ?? [];
  // A filter for a batch that was deleted shows everyone.
  const filterKnown = batchFilter === 'none' || batches.some(b => b.id === batchFilter);
  const inBatch = !batchFilter || !filterKnown ? everyone : everyone.filter(s => (batchFilter === 'none' ? !s.batchId : s.batchId === batchFilter));
  const activeInPeriod = (s: Student) => s.usage.practiceAttempts + s.usage.mocksCompleted + s.usage.aiEvaluations + s.usage.tutorMessages > 0;
  const needle = query.trim().toLowerCase();
  const list = inBatch.filter(s => {
    if (needle && !s.name.toLowerCase().includes(needle) && !(s.email ?? '').toLowerCase().includes(needle)) return false;
    if (status === 'active') return !s.disabled && activeInPeriod(s);
    if (status === 'ready') return isReady(s);
    if (status === 'idle') return isIdle(s, now);
    if (status === 'off') return s.disabled;
    return true;
  });

  // Only ticked students still in view count, so a filter change never moves hidden ones.
  const picked = list.filter(s => selected.has(s.id));
  const allPicked = list.length > 0 && picked.length === list.length;
  const toggle = (id: string) =>
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const toggleAll = () => setSelected(allPicked ? new Set() : new Set(list.map(s => s.id)));
  const openStudent = everyone.find(s => s.id === openId) ?? null;
  const seatsUsed = everyone.length;
  const withAccess = everyone.filter(s => !accessEnded(s)).length;
  const creditsLeft = credits.ieltsPte ?? 0;
  const period = `${PERIOD_DAYS} days`;
  const idleCount = inBatch.filter(s => isIdle(s, now)).length;
  const batchFees = fees ? inBatch.map(s => fees.get(s.id)).filter((f): f is StudentFee => !!f) : [];
  const toCollect = batchFees.reduce((n, f) => n + Math.max(0, f.balanceNpr), 0);
  const collectedThisMonth = batchFees.reduce((n, f) => n + (f.paidThisMonthNpr ?? 0), 0);
  // IELTS/PTE are on credits, EPS-TOPIK and JLPT on the monthly subscription; each card only if the plan has its exams.
  const showCredits = exams.some(e => creditGroupOf(e) === 'ieltsPte') || creditsLeft > 0;
  const showSubscription = exams.some(e => creditGroupOf(e) === 'epsJlpt') || !!institution.epsJlptUntil;
  // Name only the exams this consultancy teaches.
  const groupLabel = (pairs: [string, string][], all: string) => pairs.filter(([e]) => exams.includes(e as ExamCode)).map(([, n]) => n).join(' & ') || all;
  const creditsLabel = `${groupLabel([['IELTS', 'IELTS'], ['PTE', 'PTE']], 'IELTS / PTE')} credits`;
  const subscriptionLabel = groupLabel([['JLPT', 'Japanese'], ['EPS_TOPIK', 'Korean']], 'Japanese & Korean');
  const subscribed = subscriptionRunning(institution.epsJlptUntil);
  const creditStudents = everyone.filter(s => !bySubscription(s) && !accessEnded(s)).length;
  const subscriptionStudents = everyone.filter(bySubscription).length;
  const overdue = batchFees.filter(f => f.overdue).length;
  const batchName = (id: string | null) => batches.find(b => b.id === id)?.name ?? '';

  const activeCount = inBatch.filter(s => !s.disabled && activeInPeriod(s)).length;
  const statusText = STATUS_TEXT[institution.status] ?? STATUS_TEXT.none;
  const shownBatch = filterKnown && batchFilter && batchFilter !== 'none' ? batches.find(b => b.id === batchFilter) : null;
  const targetExams = TARGET_EXAMS.filter(exam => exams.includes(exam));

  const copySignInLink = async () => {
    try {
      await navigator.clipboard.writeText(loginAddress);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the link is in Settings to copy by hand.
    }
  };

  return (
    <div className="space-y-6">
      {institution.status !== 'active' && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm font-medium text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {statusText.text}
        </div>
      )}

      <div className={`grid grid-cols-2 gap-3 ${showCredits && showSubscription ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
        <Kpi
          icon={Users}
          tone="blue"
          label="Students"
          value={students ? seatsUsed : '…'}
          note={`${withAccess} of ${seatsUsed} activated`}
          progress={seatsUsed ? (withAccess / seatsUsed) * 100 : 0}
          action="Add"
          onClick={() => setAdding(true)}
        />
        {showCredits && (
          <Kpi
            icon={Coins}
            tone={creditsLeft === 0 ? 'rose' : 'violet'}
            label={creditsLabel}
            value={`${creditsLeft} left`}
            note={`${creditStudents} using a credit now`}
            progress={creditStudents + creditsLeft ? (creditStudents / (creditStudents + creditsLeft)) * 100 : 0}
            action="Buy"
            to={sectionPath(institution.code, 'subscription')}
          />
        )}
        {showSubscription && (
          <Kpi
            icon={CalendarClock}
            tone={subscribed ? 'green' : 'rose'}
            label={subscriptionLabel}
            value={subscribed ? 'Active' : institution.epsJlptUntil ? 'Ended' : 'Not active'}
            note={
              institution.epsJlptUntil
                ? `${subscribed ? 'Renew by' : 'Ended'} ${shortDate(institution.epsJlptUntil)} · ${subscriptionStudents} students`
                : `${subscriptionStudents} students · monthly subscription`
            }
            action={subscribed ? 'Renew' : 'Subscribe'}
            to={sectionPath(institution.code, 'subscription')}
          />
        )}
        <Kpi
          icon={Wallet}
          tone="violet"
          label="Fees this month"
          value={fees ? rupees(collectedThisMonth) : '—'}
          note={fees ? `Collected · ${rupees(toCollect)} still to collect` : 'Collected this month'}
          action="Open"
          to={sectionPath(institution.code, 'fees')}
        />
      </div>

      <Card className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-base font-semibold text-foreground">
            {shownBatch ? shownBatch.name : batchFilter === 'none' && filterKnown ? 'Students without a batch' : 'Students'}
            {linkCopied && (
              <span role="status" className="ml-2 text-xs font-normal text-emerald-600 dark:text-emerald-400">
                Link copied
              </span>
            )}
          </h2>
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search students"
              placeholder="Search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              className="h-9 pl-9"
            />
          </div>
          <Button size="sm" className="h-9" onClick={() => setAdding(true)}>
            <UserPlus className="mr-1.5 h-4 w-4" /> Add student
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9" aria-label="More actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onSelect={() => void copySignInLink()}>
                <Copy className="mr-2 h-4 w-4" /> Copy sign-in link
              </DropdownMenuItem>
              {targetExams.length > 0 && (
                <DropdownMenuItem onSelect={() => setSettingTargets(true)}>
                  <Target className="mr-2 h-4 w-4" /> Booking targets
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-auto max-w-full">
            <FilterTabs
              label="Filter by status"
              value={status}
              onChange={setStatus}
              options={[
                { id: 'all', label: 'All', count: inBatch.length },
                { id: 'active', label: 'Active', count: activeCount },
                { id: 'ready', label: 'Ready to book', count: inBatch.filter(isReady).length },
                { id: 'idle', label: 'Need attention', count: idleCount },
                { id: 'off', label: 'Turned off', count: inBatch.filter(s => s.disabled).length },
              ]}
            />
          </div>
          {batches.length > 0 && (
            <BatchSelect label="Show batch" value={filterKnown ? batchFilter : ''} batches={batches} onChange={filterBy} disabled={false} allLabel="All batches" withNone />
          )}
        </div>

        {students === null && !error && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading students…
          </p>
        )}

        {students?.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500 text-white">
              <Users className="h-6 w-6" />
            </span>
            <p className="font-display text-lg font-medium text-foreground">No students yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">Add your first student to give them a login for your page.</p>
          </div>
        )}
        {everyone.length > 0 && list.length === 0 && <p className="text-sm text-muted-foreground">No students match these filters.</p>}

        {batches.length > 0 && picked.length > 0 && (
          <div role="region" aria-label="Selected students" className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2">
            <span className="mr-auto text-sm font-medium text-foreground">
              {picked.length === 1 ? '1 student selected' : `${picked.length} students selected`}
            </span>
            <Button size="sm" className="h-8" disabled={busy} onClick={() => setMoving(picked)}>
              <ArrowRightLeft className="mr-1.5 h-4 w-4" /> Move to batch
            </Button>
            <Button size="sm" variant="ghost" className="h-8" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
          </div>
        )}

        {list.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[860px] text-sm">
              <caption className="sr-only">Students and their activity over {period}</caption>
              <thead>
                <tr className="whitespace-nowrap bg-muted/60 text-left text-xs font-medium text-muted-foreground">
                  {batches.length > 0 && (
                    <th className="w-10 py-3 pl-4">
                      <input
                        type="checkbox"
                        aria-label="Select all students shown"
                        checked={allPicked}
                        onChange={toggleAll}
                        className="h-4 w-4 cursor-pointer accent-primary"
                      />
                    </th>
                  )}
                  <th className="w-full px-4 py-3">Student</th>
                  <th className="px-5 py-3">Exam</th>
                  <th className="px-5 py-3">Access</th>
                  {batches.length > 0 && <th className="px-5 py-3">Batch</th>}
                  <th className="px-5 py-3">Latest mock</th>
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">Practice</th>
                  <th className="px-5 py-3">Last active</th>
                  {fees && <th className="px-5 py-3">Fee balance</th>}
                  <th className="py-3 pr-4">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map(student => {
                  const fee = fees?.get(student.id);
                  const idle = isIdle(student, now);
                  return (
                    <tr
                      key={student.id}
                      onClick={() => setOpenId(student.id)}
                      className={`cursor-pointer transition-colors hover:bg-muted/40 ${student.disabled ? 'opacity-60' : ''}`}
                    >
                      {batches.length > 0 && (
                        <td className="py-3 pl-4" onClick={event => event.stopPropagation()}>
                          <input
                            type="checkbox"
                            aria-label={`Select ${student.name}`}
                            checked={selected.has(student.id)}
                            onChange={() => toggle(student.id)}
                            className="h-4 w-4 cursor-pointer accent-primary"
                          />
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <button type="button" className="flex items-center gap-3 text-left" aria-haspopup="dialog">
                          <Avatar name={student.name} exam={student.exam} />
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-foreground">{student.name}</span>
                            <span className="block text-xs text-foreground/60">{student.email || 'No email: cannot sign in'}</span>
                          </span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3" onClick={event => event.stopPropagation()}>
                        <ExamMenu student={student} exams={exams} actions={actions} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3" onClick={event => event.stopPropagation()}>
                        <AccessCell student={student} actions={actions} />
                      </td>
                      {batches.length > 0 && <td className="whitespace-nowrap px-5 py-3 text-foreground/75">{batchName(student.batchId) || '—'}</td>}
                      <td className="whitespace-nowrap px-5 py-3 tabular-nums">
                        {student.latestMock ? (
                          <span title={student.latestMock.title} className="font-medium text-foreground">
                            {scoreOutOf(student.latestMock.exam, student.latestMock.score)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <ReadinessBadge student={student} />
                      </td>
                      <td className="px-5 py-3 tabular-nums text-foreground">{student.usage.practiceAttempts}</td>
                      <td className="whitespace-nowrap px-5 py-3">
                        {student.disabled ? (
                          <Badge variant="outline" className={`normal-case tracking-normal text-xs font-medium ${TONES.rose.soft}`}>
                            Turned off
                          </Badge>
                        ) : (
                          <Badge variant="outline" className={`normal-case tracking-normal text-xs font-medium ${idle ? TONES.amber.soft : TONES.green.soft}`}>
                            {ago(student.usage.lastActiveAt, now)}
                          </Badge>
                        )}
                      </td>
                      {fees && (
                        <td className="whitespace-nowrap px-5 py-3 tabular-nums">
                          <FeeBalance fee={fee} />
                        </td>
                      )}
                      <td className="py-3 pr-4 text-right" onClick={event => event.stopPropagation()}>
                        <RowMenu student={student} actions={actions} onOpen={() => setOpenId(student.id)} canMove={batches.length > 0} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</div>
        )}
      </Card>
      <StudentSheet
        student={openStudent}
        onClose={() => {
          setOpenId(null);
          if (searchParams.has('student')) {
            const next = new URLSearchParams(searchParams);
            next.delete('student');
            setSearchParams(next, { replace: true });
          }
        }}
        exams={exams}
        batches={batches}
        fee={openStudent ? fees?.get(openStudent.id) : undefined}
        days={days}
        period={period}
        code={institution.code}
        actions={actions}
      />

      <Dialog open={resetting !== null} onOpenChange={open => !open && setResetting(null)}>
        {resetting && (
          <ResetPasswordDialog
            student={resetting}
            onDone={password => {
              setCredentials({ name: resetting.name, email: resetting.email ?? '', password });
              setResetting(null);
            }}
          />
        )}
      </Dialog>

      <Dialog open={adding} onOpenChange={open => !open && setAdding(false)}>
        {adding && (
          <AddStudentDialog
            account={account}
            exams={exams}
            batches={batches}
            initialBatch={batchFilter === 'none' || !filterKnown ? '' : batchFilter}
            onAdded={created => {
              setCredentials(created);
              setAdding(false);
              void load();
            }}
          />
        )}
      </Dialog>

      <Dialog open={settingTargets} onOpenChange={open => !open && setSettingTargets(false)}>
        {settingTargets && (
          <TargetsDialog
            exams={targetExams}
            onSaved={() => {
              setSettingTargets(false);
              void load();
            }}
          />
        )}
      </Dialog>

      <Dialog open={!!moving} onOpenChange={open => !open && !busy && setMoving(null)}>
        {moving && <MoveBatchDialog students={moving} batches={batches} busy={busy} onMove={batchId => void moveStudents(moving, batchId)} />}
      </Dialog>

      {confirmDialog}

      <Dialog open={!!credentials} onOpenChange={open => !open && setCredentials(null)}>
        {credentials && <CredentialsDialog credentials={credentials} loginAddress={loginAddress} />}
      </Dialog>

      <Dialog open={!!editingEmail} onOpenChange={open => !open && setEditingEmail(null)}>
        {editingEmail && (
          <EmailDialog
            student={editingEmail}
            onSaved={() => {
              setEditingEmail(null);
              void load();
            }}
          />
        )}
      </Dialog>
    </div>
  );
}

interface StudentActions {
  busy: boolean;
  reset: (student: Student) => void;
  editEmail: (student: Student) => void;
  changeExam: (student: Student, exam: ExamCode) => void;
  changeBatch: (student: Student, batchId: string) => void;
  // Opens the "Move to batch" dialog for one student.
  move: (student: Student) => void;
  toggleDisabled: (student: Student) => void;
  activate: (student: Student) => void;
  remove: (student: Student) => void;
}

const examAccent = (exam: ExamCode) => EXAM_CHOICES.find(c => c.id === exam)?.accent ?? '#64748b';
/** An exam's short name, as the table shows it. */
const examLabel = (exam: ExamCode) => {
  const choice = EXAM_CHOICES.find(c => c.id === exam);
  return exam === 'PTE' || !choice ? exam : choice.name;
};

function Avatar({ name, exam, large }: { name: string; exam: ExamCode; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full border font-semibold ${TONES[EXAM_TONE[exam] ?? 'blue'].soft} ${large ? 'h-14 w-14 text-lg' : 'h-9 w-9 text-sm'}`}
    >
      {initialsOf(name) || '?'}
    </span>
  );
}

function ExamPill({ exam }: { exam: ExamCode }) {
  return (
    <Badge variant="outline" className={`normal-case tracking-normal whitespace-nowrap text-xs font-medium ${TONES[EXAM_TONE[exam] ?? 'blue'].soft}`}>
      {examLabel(exam)}
    </Badge>
  );
}

const NOT_JUDGED: Readiness = { status: 'in_progress', target: null, fullMocks: [] };
const readinessOf = (student: Student): Readiness => student.readiness ?? NOT_JUDGED;
const isReady = (student: Student) => readinessOf(student).status === 'ready';

// Exams with a full mock test; readiness is decided from those.
const HAS_FULL_MOCK: ExamCode[] = ['PTE', 'IELTS'];

/** Why the student is or is not ready to book, in one line. */
function readinessReason(student: Student): string {
  const { target, targetFrom, fullMocks } = readinessOf(student);
  if (!HAS_FULL_MOCK.includes(student.exam)) return `${examLabel(student.exam)} has no full mock test yet, so readiness can't be judged.`;
  if (target === null) return 'No target score yet. Set one for everyone with Booking targets.';
  const goal = scoreOutOf(student.exam, target) + (targetFrom === 'student' ? " (the student's own)" : '');
  if (fullMocks.length < 2) {
    return `Needs 2 full mocks in the last 90 days to judge (has ${fullMocks.length}). Target ${goal}.`;
  }
  const scores = fullMocks.map(score => scoreOutOf(student.exam, score)).join(' and ');
  return isReady(student)
    ? `Last 2 full mocks (${scores}) both met the target ${goal}.`
    : `Last 2 full mocks: ${scores}. Both need to reach ${goal}.`;
}

function ReadinessBadge({ student }: { student: Student }) {
  const ready = isReady(student);
  return (
    <Badge
      variant="outline"
      title={readinessReason(student)}
      className={`normal-case tracking-normal whitespace-nowrap text-xs font-medium ${ready ? TONES.green.soft : 'border-border bg-muted/60 text-foreground/70'}`}
    >
      {ready && <BadgeCheck className="normal-case tracking-normal mr-1 h-3.5 w-3.5" />}
      {ready ? 'Ready to book' : 'In progress'}
    </Badge>
  );
}

function FeeBalance({ fee }: { fee: StudentFee | undefined }) {
  if (!fee || (!fee.set && fee.paidNpr === 0)) return <span className="text-muted-foreground">—</span>;
  if (fee.balanceNpr > 0)
    return (
      <span className={`font-medium ${fee.overdue ? TONES.rose.text : 'text-foreground'}`}>
        {rupees(fee.balanceNpr)}
        {fee.overdue && (
          <Badge variant="outline" className={`normal-case tracking-normal ml-1.5 text-[10px] font-medium ${TONES.rose.soft}`}>
            Overdue
          </Badge>
        )}
      </span>
    );
  return (
    <Badge variant="outline" className={`normal-case tracking-normal text-xs font-medium ${TONES.green.soft}`}>
      Paid
    </Badge>
  );
}

/** The student's exam in the list; click it to switch them to another exam the plan includes. */
function ExamMenu({ student, exams, actions }: { student: Student; exams: ExamCode[]; actions: StudentActions }) {
  const others = exams.filter(exam => exam !== student.exam);
  if (others.length === 0) return <ExamPill exam={student.exam} />;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={actions.busy}>
        <button type="button" aria-label={`Change exam for ${student.name}`} className="inline-flex items-center gap-0.5 rounded-full">
          <ExamPill exam={student.exam} />
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {others.map(exam => (
          <DropdownMenuItem key={exam} onSelect={() => actions.changeExam(student, exam)}>
            Switch to {examLabel(exam)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function RowMenu({ student, actions, onOpen, canMove }: { student: Student; actions: StudentActions; onOpen: () => void; canMove: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={actions.busy}>
        <Button type="button" variant="ghost" size="sm" aria-label={`Actions for ${student.name}`} className="h-8 w-8 p-0">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onSelect={onOpen}>
          <Users className="mr-2 h-3.5 w-3.5" /> Open profile
        </DropdownMenuItem>
        {canMove && (
          <DropdownMenuItem onSelect={() => actions.move(student)}>
            <ArrowRightLeft className="mr-2 h-3.5 w-3.5" /> Move to batch
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => actions.editEmail(student)}>
          <Mail className="mr-2 h-3.5 w-3.5" /> {student.email ? 'Edit email' : 'Add email'}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void actions.reset(student)}>
          <KeyRound className="mr-2 h-3.5 w-3.5" /> New password
        </DropdownMenuItem>
        {!bySubscription(student) && (
          <DropdownMenuItem onSelect={() => actions.activate(student)}>
            <Zap className="mr-2 h-3.5 w-3.5" /> {activateLabel(student)}
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => actions.toggleDisabled(student)}>
          {student.disabled ? <RotateCcw className="mr-2 h-3.5 w-3.5" /> : <Ban className="mr-2 h-3.5 w-3.5" />}
          {student.disabled ? 'Turn on' : 'Turn off'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => actions.remove(student)} className="text-rose-600 focus:text-rose-600 dark:text-rose-400">
          <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A student's profile, sliding in from the right: progress, activity, fees and their account. */
function StudentSheet({
  student,
  onClose,
  exams,
  batches,
  fee,
  days,
  period,
  code,
  actions,
}: {
  student: Student | null;
  onClose: () => void;
  exams: ExamCode[];
  batches: Batch[];
  fee: StudentFee | undefined;
  days: number;
  period: string;
  code: string;
  actions: StudentActions;
}) {
  return (
    <SheetPrimitive.Root open={!!student} onOpenChange={open => !open && onClose()}>
      <SheetPrimitive.Portal>
        <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        {student && (
          <SheetPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[88dvh] min-h-[min(30rem,88dvh)] w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
            {/* A soft band in the brand colour behind the student's name. */}
            <div className="relative bg-primary px-5 pb-4 pt-5 text-primary-foreground">
              <div className="flex items-start gap-4">
                <span
                  aria-hidden
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 font-display text-xl font-semibold text-primary-foreground ring-1 ring-white/25"
                >
                  {initialsOf(student.name) || '?'}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <SheetPrimitive.Title className="break-words font-display text-xl font-semibold leading-tight text-primary-foreground">{student.name}</SheetPrimitive.Title>
                  <SheetPrimitive.Description className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-primary-foreground/80">
                    {student.email && (
                      <a href={`mailto:${student.email}`} className="truncate hover:text-primary-foreground hover:underline">
                        {student.email}
                      </a>
                    )}
                  </SheetPrimitive.Description>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs [&>*:not(:last-child)]:bg-card">
                    <ExamPill exam={student.exam} />
                    <ReadinessBadge student={student} />
                    {student.batchId && (
                      <span className="rounded-md border border-border bg-card/70 px-2 py-0.5 text-muted-foreground">
                        {batches.find(b => b.id === student.batchId)?.name}
                      </span>
                    )}
                    {student.disabled && (
                      <Badge variant="outline" className="normal-case tracking-normal border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400">
                        Turned off
                      </Badge>
                    )}
                    <span className={`text-xs ${accessEnded(student) ? 'font-medium text-primary-foreground' : 'text-primary-foreground/80'}`}>
                      {accessEnded(student) ? (bySubscription(student) ? 'Subscription ended: no AI marking' : 'Not activated: no AI marking') : `Activated until ${shortDate(student.accessUntil ?? null)}`}
                    </span>
                  </div>
                </div>
                <SheetPrimitive.Close className="rounded-full border border-white/30 bg-white/15 p-1.5 text-primary-foreground hover:bg-white/25">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </SheetPrimitive.Close>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 px-5 pt-4">
              {(
                [
                  { label: 'Latest mock', value: student.latestMock ? scoreOutOf(student.latestMock.exam, student.latestMock.score) : '—', icon: Trophy, tone: TONES.violet },
                  { label: `Practice · ${period}`, value: String(student.usage.practiceAttempts), icon: Activity, tone: TONES.blue },
                  { label: 'Last active', value: student.usage.lastActiveAt ? shortDate(student.usage.lastActiveAt) : 'Never', icon: Clock, tone: TONES.green },
                ] as const
              ).map(stat => (
                <div key={stat.label} className={`rounded-xl border p-3 ${stat.tone.card}`}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${stat.tone.icon}`}>
                    <stat.icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="mt-2 font-display text-lg font-semibold tabular-nums leading-none text-foreground">{stat.value}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>

            <Tabs defaultValue="progress" className="mt-4 flex min-h-0 flex-1 flex-col">
              <TabsList className="grid h-auto w-full shrink-0 grid-cols-4 gap-1 rounded-none border-x-0 border-y border-border bg-muted p-1 shadow-none">
                {(
                  [
                    ['progress', 'Progress', LineChart],
                    ['activity', 'Activity', Activity],
                    ['fees', 'Fees', Wallet],
                    ['account', 'Account', UserCog],
                  ] as const
                ).map(([tab, label, Icon]) => (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    className="h-11 gap-2 rounded-none border border-transparent px-2 text-sm font-medium text-muted-foreground shadow-none hover:text-foreground data-[state=active]:border-border data-[state=active]:bg-background data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-sm"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-4 text-sm">
                <TabsContent forceMount value="progress" className="mt-0 data-[state=inactive]:hidden">
                  <StudentProgressPanel id={student.id} />
                </TabsContent>
                <TabsContent forceMount value="activity" className="mt-0 data-[state=inactive]:hidden space-y-6">
                  <UsageSummary student={student} period={period} />
                  <StudentActivityPanel id={student.id} days={days} period={period} />
                </TabsContent>
                <TabsContent value="fees" className="mt-0 space-y-3">
                  {fee && (fee.set || fee.paidNpr > 0) ? (
                    <div className="grid grid-cols-2 gap-2">
                      <MiniStat label="Fee after discount" value={fee.set ? rupees(fee.totalNpr - fee.discountNpr) : 'Not set'} />
                      <MiniStat label="Paid" value={rupees(fee.paidNpr)} />
                      <MiniStat label="Balance" value={<FeeBalance fee={fee} />} />
                      <MiniStat label="Due" value={fee.dueOn ? shortDate(fee.dueOn) : '—'} />
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No fee set for this student yet.</p>
                  )}
                  <Link to={sectionPath(code, 'fees')} className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
                    <Wallet className="h-3.5 w-3.5" /> Record a payment or set the fee
                  </Link>
                </TabsContent>
                <TabsContent value="account" className="mt-0 space-y-4">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-foreground">Exam</p>
                    <ExamSelect label={`Exam for ${student.name}`} value={student.exam} options={exams} disabled={actions.busy} onChange={next => actions.changeExam(student, next)} size="md" />
                    <p className="text-muted-foreground">Switching the exam clears the student's target score.</p>
                  </div>
                  {batches.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="font-semibold text-foreground">Batch</p>
                      <BatchSelect
                        label={`Batch for ${student.name}`}
                        value={student.batchId ?? ''}
                        batches={batches}
                        disabled={actions.busy}
                        onChange={next => actions.changeBatch(student, next)}
                        allLabel="No batch"
                        size="md"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    <Button type="button" variant="outline" size="sm" disabled={actions.busy} onClick={() => void actions.reset(student)} className="rounded-xl text-xs font-medium">
                      <KeyRound className="mr-1.5 h-3.5 w-3.5" /> New password
                    </Button>
                    {!bySubscription(student) && (
                      <Button type="button" size="sm" disabled={actions.busy} onClick={() => actions.activate(student)} className="rounded-xl text-xs font-medium">
                        <Zap className="mr-1.5 h-3.5 w-3.5" /> {activateLabel(student)}
                      </Button>
                    )}
                    <Button type="button" variant="outline" size="sm" disabled={actions.busy} onClick={() => actions.toggleDisabled(student)} className="rounded-xl text-xs font-medium">
                      {student.disabled ? <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> : <Ban className="mr-1.5 h-3.5 w-3.5" />}
                      {student.disabled ? 'Turn on' : 'Turn off'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={actions.busy}
                      onClick={() => actions.remove(student)}
                      className="rounded-xl border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Remove
                    </Button>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </SheetPrimitive.Content>
        )}
      </SheetPrimitive.Portal>
    </SheetPrimitive.Root>
  );
}

// Every field's label in the add-student form.
const FIELD_LABEL = 'text-sm font-medium text-foreground';

// Whole rupees typed in a box: '' counts as 0, anything else that is not digits is NaN.
const amountOf = (value: string) => (value.trim() === '' ? 0 : /^\d+$/.test(value.trim()) ? Number(value.trim()) : NaN);

// The fewest characters a typed student password may have, as the server checks.
const MIN_PASSWORD = 10;
const passwordTooShort = (value: string) => value.length > 0 && value.length < MIN_PASSWORD;

/**
 * An optional student password with a live hint under it, in place of the
 * browser's own length popup. `checked` turns a too-short password red once
 * the form was sent with it.
 */
function PasswordField({
  id,
  value,
  onChange,
  disabled,
  checked,
  autoFocus,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  checked: boolean;
  autoFocus?: boolean;
}) {
  const short = passwordTooShort(value);
  const tone = short ? (checked ? 'text-rose-600 dark:text-rose-400' : 'text-amber-700 dark:text-amber-300') : 'text-muted-foreground';
  return (
    <div className="space-y-1.5">
      <Input
        id={id}
        type="text"
        autoComplete="new-password"
        maxLength={72}
        placeholder="Leave empty to generate one"
        value={value}
        onChange={event => onChange(event.target.value)}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-invalid={short && checked}
        aria-describedby={`${id}-hint`}
        className={`h-10 text-sm ${short && checked ? 'border-rose-500 focus-visible:ring-rose-500/30' : ''}`}
      />
      <p id={`${id}-hint`} className={`flex items-center gap-1.5 text-xs ${tone}`}>
        {value === '' ? (
          <>
            <KeyRound className="h-3.5 w-3.5 shrink-0" /> A password will be generated; they change it at first sign-in.
          </>
        ) : short ? (
          <>
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> At least {MIN_PASSWORD} characters: {MIN_PASSWORD - value.length} more to go.
          </>
        ) : (
          <>
            <Check className="h-3.5 w-3.5 shrink-0" /> Good. They can keep this password.
          </>
        )}
      </p>
    </div>
  );
}

/** Gives a student a new password: one the admin types, or a generated one they must change at next sign-in. */
function ResetPasswordDialog({ student, onDone }: { student: Student; onDone: (password: string) => void }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [checked, setChecked] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (passwordTooShort(password)) return;
    setBusy(true);
    setError(null);
    try {
      const { password: given } = await resetStudentPassword(student.id, password);
      onDone(given);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <DialogContent band className="gap-5 sm:max-w-md">
      <DialogHeader className={`${dialogBand} space-y-1 text-left`}>
        <DialogTitle className="font-sans text-lg font-semibold">New password for {student.name}</DialogTitle>
        <DialogDescription>
          Their current password stops working straight away. Type one, or leave it empty to generate one they must change at their next sign-in.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={save} className="space-y-4">
        <label htmlFor="reset-password" className="sr-only">
          New password
        </label>
        <PasswordField id="reset-password" value={password} onChange={setPassword} disabled={busy} checked={checked} autoFocus />
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
          {password ? 'Set this password' : 'Generate a password'}
        </Button>
      </form>
    </DialogContent>
  );
}

function AddStudentDialog({
  account,
  exams,
  batches,
  initialBatch,
  onAdded,
}: {
  account: InstitutionAccount;
  exams: ExamCode[];
  batches: Batch[];
  initialBatch: string;
  onAdded: (credentials: Credentials) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  // Empty: a password is generated, which the student must change at first sign-in.
  const [password, setPassword] = useState('');
  const [passwordChecked, setPasswordChecked] = useState(false);
  const [exam, setExam] = useState<ExamCode>(exams[0] ?? 'IELTS');
  const [batch, setBatch] = useState(initialBatch);
  const [total, setTotal] = useState('');
  const [discount, setDiscount] = useState('');
  const [paid, setPaid] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalNpr = amountOf(total);
  const discountNpr = amountOf(discount);
  const paidNpr = amountOf(paid);
  // Shown as they type, and blocks Add: what is wrong with the amounts.
  const amountProblem =
    discountNpr > totalNpr
      ? 'The discount cannot be more than the fee.'
      : totalNpr > 0 && paidNpr > totalNpr - discountNpr
        ? 'Paid now cannot be more than the fee after discount.'
        : null;

  const add = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Enter the student's name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter the student's email, like name@example.com. They sign in with it.");
      return;
    }
    if ([totalNpr, discountNpr, paidNpr].some(Number.isNaN)) {
      setError('Enter amounts in whole rupees, like 25000.');
      return;
    }
    if (amountProblem) {
      setError(amountProblem);
      return;
    }
    if (discountNpr > 0 && totalNpr === 0) {
      setError('Enter the course fee first.');
      return;
    }
    setPasswordChecked(true);
    if (passwordTooShort(password)) return;
    setBusy(true);
    setError(null);
    let created: { student: Student; password: string };
    try {
      created = await addStudent(name.trim(), exam, batch, email.trim(), password);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
      return;
    }
    // The student exists now, so a fee or payment that fails is reported, not undone.
    let warning: string | undefined;
    let paymentId: string | undefined;
    try {
      if (totalNpr > 0) await setStudentFee(created.student.id, { totalNpr, discountNpr, dueOn: '' });
      if (paidNpr > 0) paymentId = (await addPayment(created.student.id, { amountNpr: paidNpr, paidOn: today(), method, note: '' })).payment.id;
    } catch (err) {
      warning = `The fee was not saved (${errorMessage(err)}). Set it on the Fees page.`;
    }
    const batchName = batches.find(b => b.id === batch)?.name ?? '';
    const receipt = paymentId ? await emailPaymentReceipt(account, created.student.id, paymentId, batchName) : undefined;
    onAdded({
      name: created.student.name,
      email: created.student.email ?? '',
      password: created.password,
      warning,
      receipt,
      movedIn: created.student.movedIn,
    });
  };

  return (
    <DialogContent band className="max-h-[92vh] gap-5 overflow-y-auto sm:max-w-4xl">
      <DialogHeader className={`${dialogBand} space-y-1 text-left`}>
        <DialogTitle className="font-sans text-lg font-semibold">Add a student</DialogTitle>
        <DialogDescription>
          They sign in with their email and password. Leave the password empty to generate one: they must change it at first sign-in.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={add} className="space-y-5">
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Student</h3>
          <div className="space-y-1.5">
            <label htmlFor="new-student-name" className={FIELD_LABEL}>
              Full name
            </label>
            <Input
              id="new-student-name"
              aria-label="Student name"
              placeholder="e.g. Sita Sharma"
              value={name}
              onChange={event => setName(event.target.value)}
              disabled={busy}
              autoFocus
              className="h-10 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="new-student-email" className={FIELD_LABEL}>
              Email
            </label>
            <Input
              id="new-student-email"
              type="email"
              inputMode="email"
              autoComplete="off"
              placeholder="name@example.com"
              value={email}
              onChange={event => setEmail(event.target.value)}
              disabled={busy}
              className="h-10 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="new-student-password" className={FIELD_LABEL}>
              Password (optional)
            </label>
            <PasswordField id="new-student-password" value={password} onChange={setPassword} disabled={busy} checked={passwordChecked} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <p className={FIELD_LABEL}>Exam</p>
              <ExamSelect label="Exam" value={exam} options={exams} disabled={busy} onChange={setExam} size="md" />
            </div>
            {batches.length > 0 && (
              <div className="space-y-1.5">
                <p className={FIELD_LABEL}>Batch</p>
                <BatchSelect label="Batch" value={batch} batches={batches} disabled={busy} onChange={setBatch} allLabel="No batch" size="md" />
              </div>
            )}
          </div>
        </section>

        <section className="space-y-3 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Fee</h3>
            <span className="text-xs text-muted-foreground">Optional · you can set it later</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <MoneyField id="new-student-fee" label="Course fee" value={total} onChange={setTotal} disabled={busy} placeholder="25000" />
            <MoneyField id="new-student-discount" label="Discount" value={discount} onChange={setDiscount} disabled={busy} placeholder="0" />
            <MoneyField id="new-student-paid" label="Paid now" value={paid} onChange={setPaid} disabled={busy} placeholder="0" />
            <div className="space-y-1.5">
              <label htmlFor="new-student-method" className={FIELD_LABEL}>
                Paid by
              </label>
              <select
                id="new-student-method"
                value={method}
                onChange={event => setMethod(event.target.value as PaymentMethod)}
                disabled={busy || !(paidNpr > 0)}
                className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {PAYMENT_METHODS.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={`rounded-xl border px-4 py-3 text-sm ${amountProblem ? 'border-rose-500/40 bg-rose-500/5' : 'border-border bg-muted/50'}`}>
            <div className="flex justify-between gap-2 text-muted-foreground">
              <span>Fee after discount</span>
              <span className="tabular-nums">{totalNpr > 0 && !Number.isNaN(discountNpr) ? rupees(totalNpr - discountNpr) : '—'}</span>
            </div>
            <div className="mt-1 flex justify-between gap-2 text-muted-foreground">
              <span>Paid now</span>
              <span className="tabular-nums">{paidNpr > 0 ? rupees(paidNpr) : '—'}</span>
            </div>
            <div className="mt-2 flex justify-between gap-2 border-t border-border pt-2 font-semibold text-foreground">
              <span>Left to pay</span>
              <span className={`tabular-nums ${amountProblem ? 'text-rose-600 dark:text-rose-400' : ''}`}>
                {totalNpr > 0 && !Number.isNaN(discountNpr) && !Number.isNaN(paidNpr) ? rupees(totalNpr - discountNpr - paidNpr) : '—'}
              </span>
            </div>
            {amountProblem && <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{amountProblem}</p>}
          </div>
        </section>
        </div>

        <FormError message={error} />
        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <DialogClose asChild>
            <Button type="button" variant="outline" className="h-10" disabled={busy}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" className="h-10" disabled={busy || !!amountProblem}>
            {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <UserPlus className="mr-1.5 h-4 w-4" />}
            Add student
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

/** An amount in whole rupees: digits only, with Rs in front. */
function MoneyField({
  id,
  label,
  value,
  onChange,
  disabled,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  placeholder: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">Rs</span>
        <Input
          id={id}
          inputMode="numeric"
          value={value}
          onChange={event => onChange(event.target.value.replace(/\D/g, ''))}
          disabled={disabled}
          placeholder={placeholder}
          className="h-10 pl-9 text-sm tabular-nums"
        />
      </div>
    </div>
  );
}

const TARGET_SCALE: Record<TargetExam, { max: number; step: number }> = {
  PTE: { max: 90, step: 1 },
  IELTS: { max: 9, step: 0.5 },
};

/** One booking target per exam, for every student on it; an empty box leaves students' own targets. */
function TargetsDialog({ exams, onSaved }: { exams: TargetExam[]; onSaved: () => void }) {
  const [values, setValues] = useState<Partial<Record<TargetExam, string>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const examKey = exams.join(',');

  useEffect(() => {
    fetchTargets()
      .then(data => setValues(Object.fromEntries(exams.map(exam => [exam, data.targets[exam]?.toString() ?? '']))))
      .catch(err => {
        setValues({});
        setError(errorMessage(err));
      });
    // examKey stands for exams: a new array each render, the same names.
  }, [examKey]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!values) return;
    setBusy(true);
    setError(null);
    try {
      await saveTargets(Object.fromEntries(exams.map(exam => [exam, values[exam]?.trim() ? Number(values[exam]) : null])));
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <DialogContent band className="gap-5 sm:max-w-sm">
      <DialogHeader className={`${dialogBand} space-y-1 text-left`}>
        <DialogTitle className="font-sans text-base font-semibold">Booking targets</DialogTitle>
        <DialogDescription className="text-sm">Ready to book when the last 2 full mocks reach this score.</DialogDescription>
      </DialogHeader>
      {values === null ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </p>
      ) : (
        <form onSubmit={save} className="space-y-4">
          <div className="divide-y divide-border rounded-lg border border-border">
            {exams.map(exam => (
              <div key={exam} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <label htmlFor={`target-${exam}`} className="text-sm text-foreground">
                  {examLabel(exam)}
                </label>
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Input
                    id={`target-${exam}`}
                    type="number"
                    inputMode="decimal"
                    min={TARGET_SCALE[exam].step === 1 ? 10 : 1}
                    max={TARGET_SCALE[exam].max}
                    step={TARGET_SCALE[exam].step}
                    placeholder="—"
                    value={values[exam] ?? ''}
                    onChange={event => setValues({ ...values, [exam]: event.target.value })}
                    disabled={busy}
                    className="h-8 w-20 rounded-md text-right text-sm tabular-nums"
                  />
                  <span className="w-8 whitespace-nowrap">/ {TARGET_SCALE[exam].max}</span>
                </span>
              </div>
            ))}
          </div>
          <FormError message={error} />
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" size="sm" disabled={busy}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="sm" disabled={busy}>
              {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      )}
    </DialogContent>
  );
}

function CredentialsDialog({ credentials, loginAddress }: { credentials: Credentials; loginAddress: string }) {
  return (
    <DialogContent band className="sm:max-w-md">
      <DialogHeader className={`${dialogBand} text-left`}>
        <DialogTitle>Sign-in details for {credentials.name}</DialogTitle>
        <DialogDescription>The password is shown this once, so copy it now.</DialogDescription>
      </DialogHeader>
      <dl className="grid gap-1 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm [&_dd:not(:last-child)]:mb-2 [&_dt]:text-xs">
        <dt className="text-muted-foreground">Sign-in page</dt>
        <dd className="break-words font-semibold text-foreground">
          <a href={loginAddress} target="_blank" rel="noreferrer" className="hover:underline">
            {loginAddress}
          </a>
        </dd>
        <dt className="text-muted-foreground">Email</dt>
        <dd className="break-all font-mono font-semibold text-foreground">{credentials.email || 'None yet: add one to let them sign in'}</dd>
        <dt className="text-muted-foreground">Password</dt>
        <dd className="font-mono font-semibold text-foreground">{credentials.password}</dd>
      </dl>
      {credentials.movedIn && (
        <p className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-sm text-sky-800 dark:text-sky-300">
          This email already had a Prepyo account. It is now part of your consultancy, with its practice history. From now on
          they sign in with this email and password, not Google.
        </p>
      )}
      {credentials.warning && (
        <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
          {credentials.warning}
        </p>
      )}
      {credentials.receipt && <p className="text-sm text-muted-foreground">{credentials.receipt}</p>}
      <CopyButton text={`Sign-in page: ${loginAddress}\nEmail: ${credentials.email}\nPassword: ${credentials.password}`} label="Copy details" />
    </DialogContent>
  );
}

/** Changes the email a student signs in with. */
function EmailDialog({ student, onSaved }: { student: Student; onSaved: () => void }) {
  const [email, setEmail] = useState(student.email ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter an email like name@example.com.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await setStudentEmail(student.id, email.trim());
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <DialogContent band className="gap-5 sm:max-w-sm">
      <DialogHeader className={`${dialogBand} space-y-1 text-left`}>
        <DialogTitle className="font-sans text-lg font-semibold">{student.email ? 'Edit email' : 'Add email'}</DialogTitle>
        <DialogDescription>{student.name} signs in with this email and their password.</DialogDescription>
      </DialogHeader>
      <form onSubmit={save} className="space-y-4" noValidate>
        <Input
          type="email"
          inputMode="email"
          aria-label="Student email"
          autoComplete="off"
          placeholder="name@example.com"
          value={email}
          onChange={event => setEmail(event.target.value)}
          disabled={busy}
          autoFocus
          className="h-10 text-sm"
        />
        <FormError message={error} />
        <Button type="submit" disabled={busy} className="w-full">
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save email
        </Button>
      </form>
    </DialogContent>
  );
}

/** What the student used in the period, in plain words, and how much of their AI marking is left. */
function UsageSummary({ student, period }: { student: Student; period: string }) {
  const used = Math.round(student.usage.aiGradingsThisMonth * 10) / 10;
  const share = Math.min(100, (used / AI_GRADINGS_PER_MONTH) * 100);
  const counts = [
    { icon: Trophy, value: student.usage.mocksCompleted, label: 'Mock tests finished', tone: TONES.violet },
    { icon: Sparkles, value: student.usage.aiEvaluations, label: 'Speaking & writing answers marked by AI', tone: TONES.blue },
    { icon: MessageCircle, value: student.usage.tutorMessages, label: 'Questions asked to the AI tutor', tone: TONES.green },
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background">
      <p className="border-b border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">In the last {period}</p>
      <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {counts.map(c => (
          <div key={c.label} className="flex items-center gap-3 px-4 py-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${c.tone.icon}`}>
              <c.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-xl font-semibold leading-none tabular-nums text-foreground">{c.value}</p>
              <p className="mt-1 text-xs leading-snug text-muted-foreground">{c.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-border px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className="font-medium text-foreground">AI marking allowance</p>
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold tabular-nums text-foreground">{used.toLocaleString('en-US')}</span> of{' '}
            {AI_GRADINGS_PER_MONTH.toLocaleString('en-US')} used
            {student.accessUntil ? ` · resets ${formatExamDate(gradingPeriodEnd(student.accessUntil))}` : ' · not activated'}
          </p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className={`h-full rounded-full ${share >= 90 ? 'bg-rose-500' : share >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${share}%` }} />
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-3 py-2.5">
      <p className="text-[11px] font-semibold text-muted-foreground">{label}</p>
      <p className="font-display text-base font-medium tabular-nums text-foreground">{value}</p>
    </div>
  );
}

/**
 * Picks a student's exam from the ones the plan includes. A student already
 * on an exam the plan no longer has keeps it shown, marked, but cannot be
 * moved back to it. With one exam there is nothing to choose, so it is a label.
 */
function ExamSelect({
  label,
  value,
  options,
  onChange,
  disabled,
  size = 'sm',
}: {
  label: string;
  value: ExamCode;
  options: ExamCode[];
  onChange: (exam: ExamCode) => void;
  disabled: boolean;
  size?: 'sm' | 'md';
}) {
  const height = size === 'md' ? 'h-10 text-sm' : 'h-8 text-xs';
  const dot = <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: examAccent(value) }} />;
  if (options.length === 1 && options[0] === value) {
    return (
      <span aria-label={label} className={`inline-flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 font-semibold text-foreground ${height}`}>
        {dot}
        {examLabel(value)}
      </span>
    );
  }
  const outOfPlan = !options.includes(value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <button
          type="button"
          aria-label={label}
          className={`inline-flex w-full min-w-[9rem] items-center justify-between gap-2 rounded-xl border border-input bg-background px-3 font-semibold text-foreground shadow-2xs transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50 data-[state=open]:border-primary ${height}`}
        >
          <span className="flex min-w-0 items-center gap-2">
            {dot}
            <span className="truncate">{examLabel(value)}</span>
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        {outOfPlan && (
          <DropdownMenuItem disabled className="items-start">
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: examAccent(value) }} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{examLabel(value)}</span>
              <span className="block text-[11px] text-muted-foreground">Not in your plan any more</span>
            </span>
          </DropdownMenuItem>
        )}
        {EXAM_CHOICES.filter(choice => options.includes(choice.id)).map(choice => (
          <DropdownMenuItem key={choice.id} onSelect={() => choice.id !== value && onChange(choice.id)} className="items-start">
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: choice.accent }} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-foreground">{examLabel(choice.id)}</span>
              <span className="block text-[11px] leading-snug text-muted-foreground">{choice.detail}</span>
            </span>
            {choice.id === value && <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Picks the batch to move one or more students to. */
function MoveBatchDialog({
  students,
  batches,
  busy,
  onMove,
}: {
  students: Student[];
  batches: Batch[];
  busy: boolean;
  onMove: (batchId: string) => void;
}) {
  // Starts on the batch they share, if they are all in one.
  const first = students[0]?.batchId ?? '';
  const [batch, setBatch] = useState(students.every(s => (s.batchId ?? '') === first) ? first : '');
  const single = students.length === 1 ? students[0] : null;
  return (
    <DialogContent band className="max-w-md">
      <DialogHeader className={dialogBand}>
        <DialogTitle>{single ? `Move ${single.name}` : `Move ${students.length} students`}</DialogTitle>
        <DialogDescription>
          Choose the batch to move {single ? 'them' : 'these students'} to. Their practice, progress and fees stay as they are.
        </DialogDescription>
      </DialogHeader>
      <form
        className="space-y-4"
        onSubmit={event => {
          event.preventDefault();
          onMove(batch);
        }}
      >
        <BatchSelect label="Move to batch" value={batch} batches={batches} disabled={busy} onChange={setBatch} allLabel="No batch" size="md" />
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={busy}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" disabled={busy}>
            {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            Move
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

/** Picks one of the institution's batches; the empty value is allLabel ("No batch" or "All batches"). */
function BatchSelect({
  label,
  value,
  batches,
  onChange,
  disabled,
  allLabel,
  withNone,
  size = 'sm',
}: {
  label: string;
  value: string;
  batches: Batch[];
  onChange: (batchId: string) => void;
  disabled: boolean;
  allLabel: string;
  // Adds "No batch" as a choice of its own, for filtering.
  withNone?: boolean;
  size?: 'sm' | 'md';
}) {
  const height = size === 'md' ? 'h-10 w-full text-sm' : 'h-9 w-48 text-xs';
  const choices = [
    { id: '', name: allLabel, detail: '' },
    ...(withNone ? [{ id: 'none', name: 'No batch', detail: 'Students in no batch' }] : []),
    ...batches.map(b => ({ id: b.id, name: b.name, detail: `${examLabel(b.exam)} · ${b.students} ${b.students === 1 ? 'student' : 'students'}` })),
  ];
  const current = choices.find(c => c.id === value) ?? choices[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <button
          type="button"
          aria-label={label}
          className={`inline-flex items-center justify-between gap-2 rounded-xl border border-input bg-background px-3 font-semibold text-foreground shadow-2xs transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50 data-[state=open]:border-primary ${height}`}
        >
          <span className="truncate">{current.name}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 w-72 overflow-y-auto">
        {choices.map(choice => (
          <DropdownMenuItem key={choice.id} onSelect={() => choice.id !== value && onChange(choice.id)} className="items-start">
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-foreground">{choice.name}</span>
              {choice.detail && <span className="block text-[11px] leading-snug text-muted-foreground">{choice.detail}</span>}
            </span>
            {choice.id === value && <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CopyButton({ text, label, className = '' }: { text: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be refused; the text is on screen to copy by hand.
    }
  };

  return (
    <Button type="button" variant={className ? 'default' : 'outline'} size="sm" onClick={() => void copy()} className={className || 'shrink-0 rounded-xl text-xs font-medium'}>
      {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
      {copied ? 'Copied' : label}
    </Button>
  );
}
