import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Check, ChevronRight, ClipboardCheck, Headphones, Loader2, Lock, Mic, Pencil, PenTool, Play, Plus, Search, Shuffle, Sparkles, Square, Trash2, Users, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { errorMessage } from '@/lib/api';
import {
  BankQuestion,
  Batch,
  createInstituteMock,
  deleteInstituteMock,
  fetchBatches,
  fetchInstituteMock,
  fetchInstituteMocks,
  fetchMockReview,
  fetchQuestionBank,
  fetchStudents,
  fillInstituteMock,
  shuffleInstituteMock,
  fetchReadyPapers,
  putReadyPaper,
  ReadyPaper,
  MockModule,
  InstituteMockDetail,
  InstituteMockExam,
  InstituteMockKind,
  instituteMockKinds,
  isSetPaper,
  japaneseTestName,
  mockExamName,
  InstituteMockSummary,
  InstitutionAccount,
  MockAttemptRow,
  MockRosterRow,
  MockReview,
  MockSlot,
  MockState,
  mockRecordingUrl,
  PaperItem,
  publishInstituteMock,
  releaseMockResult,
  ReviewItem,
  saveInstituteMock,
  saveMockReview,
  Student,
  accessEnded,
} from './api';
import { FormError } from './FormField';
import IeltsReviewScreen, { bandText } from './IeltsReview';
import PteReportForm from '@/components/pteMock/PteReportForm';
import { EXAM_TONE, HERO, PageHero, TONES, useConfirm } from './ui';
import SetResultCard from '@/components/mocks/SetResultCard';

// ---------------------------------------------------------------- shared bits

const STATE_LABEL: Record<MockState, { label: string; tone: string }> = {
  draft: { label: 'Draft', tone: 'border-border bg-muted text-muted-foreground' },
  scheduled: { label: 'Scheduled', tone: TONES.blue.soft },
  open: { label: 'Open', tone: TONES.green.soft },
  closed: { label: 'Closed', tone: 'border-border bg-muted text-muted-foreground' },
};

/** Each kind of mock keeps one icon in the list. */
const KIND_ICON: Record<InstituteMockKind, typeof Mic> = { full: ClipboardCheck, speaking: Mic, writing: PenTool, reading: BookOpen, listening: Headphones };

const ATTEMPT_LABEL: Record<MockAttemptRow['status'], { label: string; tone: string }> = {
  in_progress: { label: 'Taking it', tone: TONES.blue.soft },
  submitted: { label: 'To review', tone: TONES.amber.soft },
  released: { label: 'Released', tone: TONES.green.soft },
};

// The teacher's levels, as a share of an item's marks.
const LEVEL_NAMES: [number, string][] = [
  [1, 'Excellent'],
  [0.75, 'Good'],
  [0.5, 'Fair'],
  [0.25, 'Weak'],
  [0, 'None'],
];

const levelName = (share: number | null) => {
  if (share === null) return 'Not marked';
  let best = LEVEL_NAMES[0];
  for (const l of LEVEL_NAMES) if (Math.abs(l[0] - share) < Math.abs(best[0] - share)) best = l;
  return best[1];
};

const day = (value: string | null) =>
  value ? new Date(value).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';

/** A released score on its exam's scale: PTE out of 90, an IELTS band, JLPT out of 180, EPS-TOPIK out of 200. */
const finalScoreText = (exam: InstituteMockExam, score: number | null) =>
  score == null ? '—' : exam === 'IELTS' ? bandText(score) : `${Math.round(score)} / ${exam === 'JLPT' ? 180 : exam === 'EPS_TOPIK' ? 200 : 90}`;

/** The words for what a paper is made of: PTE questions; whole tests for the others. */
const unitWord = (exam: InstituteMockExam, n = 2) => (exam !== 'PTE' ? (n === 1 ? 'test' : 'tests') : n === 1 ? 'question' : 'questions');

// <input type="datetime-local"> works in local time without a zone.
const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);

/** Institute Mocks: the list, one mock's page (?mock=), and one student's review (?mock=&attempt=). */
export default function InstituteMocksSection({ account }: { account: InstitutionAccount }) {
  const [params, setParams] = useSearchParams();
  const mockId = params.get('mock');
  const attemptId = params.get('attempt');
  const go = (next: Record<string, string>) => setParams(next);

  if (mockId && attemptId)
    return <ReviewScreen account={account} mockId={mockId} attemptId={attemptId} onBack={() => go({ mock: mockId, tab: 'results' })} />;
  if (mockId)
    return (
      <MockEditor
        mockId={mockId}
        initialTab={(params.get('tab') as EditorTab) || undefined}
        onBack={() => go({})}
        onReview={attempt => go({ mock: mockId, attempt })}
      />
    );
  return <MocksList account={account} onOpen={id => go({ mock: id })} />;
}

// ---------------------------------------------------------------- the list

function MocksList({ account, onOpen }: { account: InstitutionAccount; onOpen: (id: string) => void }) {
  const [mocks, setMocks] = useState<InstituteMockSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchInstituteMocks()
      .then(data => setMocks(data.mocks))
      .catch(err => setError(errorMessage(err)));
  }, []);

  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Tests"
        eyebrowIcon={ClipboardCheck}
        title="Institute Mocks"
        subtitle="Tests you set, the AI marks, and you review before students see the score."
        actions={
          <Button size="sm" variant="secondary" className="h-9 bg-white text-primary hover:bg-white/90" onClick={() => setCreating(true)}>
            <Plus className="mr-1.5 h-4 w-4" /> New mock
          </Button>
        }
      />
      <Card className="space-y-5 p-4 sm:p-6">
        <FormError message={error} />
        {mocks === null && !error && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </p>
        )}
        {mocks?.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ClipboardCheck className="h-6 w-6" />
            </span>
            <p className="font-display text-base font-semibold text-foreground">No Institute Mocks yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">Create one, choose its questions, and set it for a batch.</p>
          </div>
        )}
        {mocks && mocks.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="whitespace-nowrap border-b border-border bg-muted/40 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="w-full py-3 pl-5 pr-4">Mock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Paper</th>
                  <th className="px-4 py-3 text-right">Students</th>
                  <th className="px-4 py-3 text-right">To review</th>
                  <th className="px-4 py-3 text-right">Released</th>
                  <th className="w-10 py-3 pr-4" aria-hidden />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mocks.map(m => {
                  const KindIcon = KIND_ICON[m.kind] ?? ClipboardCheck;
                  const full = m.needed > 0 && m.questions >= m.needed;
                  return (
                    <tr
                      key={m.id}
                      tabIndex={0}
                      role="link"
                      aria-label={`Open ${m.name}`}
                      onClick={() => onOpen(m.id)}
                      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(m.id))}
                      className="group cursor-pointer transition-colors hover:bg-primary/[0.04] focus-visible:bg-primary/[0.06] focus-visible:outline-none"
                    >
                      <td className="border-l-[3px] border-l-transparent py-3.5 pl-[17px] pr-4 transition-colors group-hover:border-l-primary group-focus-visible:border-l-primary">
                        <div className="flex items-center gap-3">
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${TONES[EXAM_TONE[m.exam] ?? 'blue'].soft}`}>
                            <KindIcon className="h-[18px] w-[18px]" aria-hidden />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-foreground transition-colors group-hover:text-primary">{m.name}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {m.exam === 'JLPT' ? `${japaneseTestName(m.module)} Full Mock Test` : m.title}
                              {m.exam === 'IELTS' && ' · Academic'}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <Badge variant="outline" className={`normal-case tracking-normal text-xs font-medium ${STATE_LABEL[m.state].tone}`}>
                          {STATE_LABEL[m.state].label}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="tabular-nums text-foreground">
                          {m.questions} / {m.needed} <span className="text-muted-foreground">{unitWord(m.exam, m.needed)}</span>
                        </span>
                        <span className="mt-1.5 block h-1 w-28 overflow-hidden rounded-full bg-muted">
                          <span
                            className={`block h-full rounded-full ${full ? 'bg-emerald-500' : 'bg-primary'}`}
                            style={{ width: `${m.needed ? Math.min(100, (m.questions / m.needed) * 100) : 0}%` }}
                          />
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="inline-flex items-center gap-1.5 tabular-nums text-foreground">
                          <Users className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                          {m.students}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        {m.waiting > 0 ? (
                          <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums ${TONES.amber.soft}`}>
                            {m.waiting} to review
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums">
                        {m.released > 0 ? <span className="font-medium text-foreground">{m.released}</span> : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="py-3.5 pr-4 text-right">
                        <ChevronRight
                          className="ml-auto h-4 w-4 text-muted-foreground/60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-primary"
                          aria-hidden
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Dialog open={creating} onOpenChange={open => !open && setCreating(false)}>
          {creating && <CreateDialog exams={mockExams(account)} onCreated={id => onOpen(id)} />}
        </Dialog>
      </Card>
    </div>
  );
}

/** What an Institute Mock can be for: an exam, and for JLPT its level. */
interface MockChoice {
  id: string;
  label: string;
  exam: InstituteMockExam;
  module?: MockModule;
}

const MOCK_CHOICES: MockChoice[] = [
  { id: 'PTE', label: 'PTE', exam: 'PTE' },
  { id: 'IELTS', label: 'IELTS', exam: 'IELTS', module: 'academic' },
  { id: 'N5', label: 'Japanese N5', exam: 'JLPT', module: 'n5' },
  { id: 'N4', label: 'Japanese N4', exam: 'JLPT', module: 'n4' },
  { id: '5Q', label: 'NAT-TEST 5Q', exam: 'JLPT', module: '5q' },
  { id: '4Q', label: 'NAT-TEST 4Q', exam: 'JLPT', module: '4q' },
  { id: 'EPS_TOPIK', label: 'EPS-TOPIK', exam: 'EPS_TOPIK' },
];

/** The exams the institution can set Institute Mocks for, as far as its plan goes. */
function mockExams(account: InstitutionAccount): MockChoice[] {
  const plan = account.institution.planExams ?? account.institution.profile.exams ?? [];
  const choices = MOCK_CHOICES.filter(c => (plan as string[]).includes(c.exam));
  return choices.length ? choices : MOCK_CHOICES.slice(0, 1);
}

function CreateDialog({ exams, onCreated }: { exams: MockChoice[]; onCreated: (id: string) => void }) {
  const [name, setName] = useState('');
  const [choice, setChoice] = useState(exams[0]);
  const { exam, module } = choice;
  const [kind, setKind] = useState<InstituteMockKind>('full');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { mock } = await createInstituteMock({ name: name.trim(), exam, kind, ...(module ? { module } : {}) });
      onCreated(mock.id);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <DialogContent className="gap-5 sm:max-w-md">
      <DialogHeader className="space-y-1 text-left">
        <DialogTitle className="font-sans text-base font-semibold">New Institute Mock</DialogTitle>
        <DialogDescription>You choose its paper next.</DialogDescription>
      </DialogHeader>
      <form onSubmit={create} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="mock-name" className="text-sm font-medium text-foreground">
            Name
          </label>
          <Input
            id="mock-name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={`e.g. Week 4 ${choice.label} full test`}
            className="h-10"
            autoFocus
          />
        </div>
        {exams.length > 1 && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">Exam</p>
            <div role="radiogroup" aria-label="Exam" className="grid grid-cols-2 gap-2">
              {exams.map(e => (
                <button
                  key={e.id}
                  type="button"
                  role="radio"
                  aria-checked={choice.id === e.id}
                  onClick={() => {
                    setChoice(e);
                    if (isSetPaper(e.exam)) setKind('full');
                  }}
                  className={`h-10 rounded-md border text-sm font-medium transition-colors ${
                    choice.id === e.id ? 'border-primary bg-primary/10 text-foreground' : 'border-input text-muted-foreground hover:bg-muted/60'
                  }`}
                >
                  {e.label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="mock-kind" className="text-sm font-medium text-foreground">
            Test
          </label>
          <select
            id="mock-kind"
            value={kind}
            onChange={e => setKind(e.target.value as InstituteMockKind)}
            className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground"
          >
            {instituteMockKinds(exam).map(k => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
        </div>
        <FormError message={error} />
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button type="button" variant="outline" className="h-9">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" className="h-9" disabled={busy || name.trim().length < 2}>
            {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            Create
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

// ---------------------------------------------------------------- one mock

type EditorTab = 'paper' | 'students' | 'results';

function MockEditor({
  mockId,
  initialTab,
  onBack,
  onReview,
}: {
  mockId: string;
  initialTab?: EditorTab;
  onBack: () => void;
  onReview: (attemptId: string) => void;
}) {
  const [mock, setMock] = useState<InstituteMockDetail | null>(null);
  const [name, setName] = useState('');
  const [opensAt, setOpensAt] = useState('');
  const [closesAt, setClosesAt] = useState('');
  const [studentIds, setStudentIds] = useState<string[]>([]);
  const [items, setItems] = useState<PaperItem[]>([]);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<EditorTab>(initialTab ?? 'paper');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [confirm, confirmDialog] = useConfirm();

  const take = useCallback((m: InstituteMockDetail) => {
    setMock(m);
    setName(m.name);
    setOpensAt(toLocalInput(m.opensAt));
    setClosesAt(toLocalInput(m.closesAt));
    setStudentIds(m.studentIds);
    setItems(m.items.map(i => ({ questionId: i.questionId, task: i.task })));
    setDirty(false);
  }, []);

  useEffect(() => {
    fetchInstituteMock(mockId)
      .then(data => {
        take(data.mock);
        if (!initialTab && data.mock.started > 0) setTab('results');
      })
      .catch(err => setError(errorMessage(err)));
    fetchStudents(30)
      .then(data => setStudents(data.students))
      .catch(() => setStudents([]));
    fetchBatches()
      .then(data => setBatches(data.batches))
      .catch(() => setBatches([]));
  }, [mockId, take, initialTab]);

  const form = () => ({
    name,
    kind: mock!.kind,
    opensAt: fromLocalInput(opensAt),
    closesAt: fromLocalInput(closesAt),
    studentIds,
    items,
  });

  const run = async (change: () => Promise<{ mock: InstituteMockDetail } | void>, done?: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await change();
      if (result) take(result.mock);
      if (done) setNotice(done);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const save = () => run(() => saveInstituteMock(mockId, form()), 'Saved.');

  const fill = () =>
    run(async () => {
      if (dirty) await saveInstituteMock(mockId, form());
      return fillInstituteMock(mockId);
    }, mock && mock.exam !== 'PTE' ? 'The empty sections are filled with Prepyo tests.' : 'The empty places are filled from our question bank.');

  // A whole new paper, picked at random; asks first when it would replace chosen questions.
  const shuffle = async () => {
    if (items.length > 0) {
      const ok = await confirm({
        title: 'Shuffle all questions?',
        description: 'Every section gets a new random set, different from the questions on the paper now. Questions you picked by hand are replaced too.',
        confirmLabel: 'Shuffle questions',
      });
      if (!ok) return;
    }
    await run(async () => {
      if (dirty) await saveInstituteMock(mockId, form());
      return shuffleInstituteMock(mockId);
    }, 'New questions picked. Shuffle again for another set.');
  };

  // Puts one of Prepyo's numbered tests on the mock; asks first when it would replace a paper.
  const takeReadyPaper = async (number: number) => {
    if (items.length > 0) {
      const ok = await confirm({
        title: `Use Test ${number}?`,
        description: 'It replaces every question on the paper now, including ones you picked by hand.',
        confirmLabel: `Use Test ${number}`,
      });
      if (!ok) return;
    }
    await run(async () => {
      if (dirty) await saveInstituteMock(mockId, form());
      return putReadyPaper(mockId, number);
    }, `Test ${number} is on the paper.`);
  };

  const publish = async () => {
    const ok = await confirm({
      title: `Publish "${name}"?`,
      description: 'The chosen students see it and can start it while it is open. Its paper cannot change once someone starts.',
      confirmLabel: 'Publish',
    });
    if (!ok) return;
    void run(async () => {
      await saveInstituteMock(mockId, form());
      return publishInstituteMock(mockId);
    }, 'Published. Your students can see it now.');
  };

  const remove = async () => {
    const ok = await confirm({
      title: `Delete "${name}"?`,
      description: 'The mock and its paper are deleted. This cannot be undone.',
      confirmLabel: 'Delete mock',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await deleteInstituteMock(mockId);
      onBack();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!mock) {
    return (
      <Card className="p-6">
        {error ? <FormError message={error} /> : <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </Card>
    );
  }

  const locked = mock.started > 0;
  const chosen = items.length;
  const needed = mock.slots.reduce((n, s) => n + s.count, 0);

  return (
    <div className="space-y-4">
      <header className={`${HERO} space-y-5`}>
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <button type="button" onClick={onBack} className="relative inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Institute Mocks
        </button>
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            {/* The name reads as a title and edits in place. */}
            <div className="group relative max-w-xl">
              <Input
                aria-label="Mock name"
                value={name}
                onChange={e => (setName(e.target.value), setDirty(true))}
                className="h-11 border-transparent bg-transparent px-2 -mx-2 pr-8 font-display text-xl font-bold text-white shadow-none hover:border-white/40 focus-visible:border-white/60 focus-visible:bg-white/10 focus-visible:ring-white/40 sm:text-2xl"
              />
              <Pencil className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-white/80">
              <Badge variant="outline" className="border-white/30 bg-white/15 normal-case tracking-normal text-xs font-medium text-white">
                {STATE_LABEL[mock.state].label}
              </Badge>
              <span>{mock.exam === 'JLPT' ? `${japaneseTestName(mock.module)} Full Mock Test` : mock.title}</span>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" aria-hidden /> {studentIds.length} student{studentIds.length === 1 ? '' : 's'}
              </span>
              {dirty && (
                <>
                  <span aria-hidden>·</span>
                  <span className="font-medium text-amber-200">Unsaved changes</span>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {mock.started === 0 && (
              <Button variant="ghost" size="sm" className="h-9 text-white/90 hover:bg-rose-500/25 hover:text-white" onClick={() => void remove()}>
                <Trash2 className="mr-1.5 h-4 w-4" /> Delete
              </Button>
            )}
            <Button variant="outline" size="sm" className="h-9 border-white/40 bg-white/10 px-4 text-white hover:bg-white/20 hover:text-white" onClick={() => void save()} disabled={busy || !dirty}>
              Save
            </Button>
            {!mock.publishedAt && (
              <Button size="sm" className="h-9 bg-white px-5 text-primary hover:bg-white/90" onClick={() => void publish()} disabled={busy}>
                {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Publish
              </Button>
            )}
          </div>
        </div>

        {/* How full the paper is, at a glance. */}
        <div className="relative space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-white">Paper</span>
            <span className="tabular-nums text-white/80">
              {chosen} of {needed} {unitWord(mock.exam, needed)} chosen
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
            <div
              className={`h-full rounded-full transition-all ${chosen >= needed ? 'bg-emerald-400' : 'bg-white'}`}
              style={{ width: `${needed ? Math.min(100, (chosen / needed) * 100) : 0}%` }}
            />
          </div>
        </div>

      </header>

      <FormError message={error} />
      {notice && (
        <p className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          <Check className="h-4 w-4" aria-hidden /> {notice}
        </p>
      )}

      <Card className="px-4 py-0 sm:px-6">
        <div role="tablist" className="flex gap-6 overflow-x-auto">
          {(
            [
              ['paper', 'Paper', `${chosen}/${needed}`],
              ['students', 'Students & time', String(studentIds.length)],
              ['results', 'Results', mock.waiting ? `${mock.waiting} to review` : ''],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 py-3.5 text-sm font-medium transition-colors ${tab === id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              {label}
              {count && (
                <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${tab === id ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      </Card>

      {tab === 'paper' && (
        <PaperBuilder
          mock={mock}
          items={items}
          locked={locked}
          busy={busy}
          onChange={next => (setItems(next), setDirty(true))}
          onFill={() => void fill()}
          onShuffle={() => void shuffle()}
          onUseReadyPaper={number => void takeReadyPaper(number)}
        />
      )}
      {tab === 'students' && (
        <StudentsPicker
          exam={mock.exam}
          students={students}
          batches={batches}
          selected={studentIds}
          opensAt={opensAt}
          closesAt={closesAt}
          onSelect={next => (setStudentIds(next), setDirty(true))}
          onOpensAt={v => (setOpensAt(v), setDirty(true))}
          onClosesAt={v => (setClosesAt(v), setDirty(true))}
        />
      )}
      {tab === 'results' && <ResultsTable mock={mock} onReview={onReview} />}
      {confirmDialog}
    </div>
  );
}

// ---------------------------------------------------------------- the paper builder

function PaperBuilder({
  mock,
  items,
  locked,
  busy,
  onChange,
  onFill,
  onShuffle,
  onUseReadyPaper,
}: {
  mock: InstituteMockDetail;
  items: PaperItem[];
  locked: boolean;
  busy: boolean;
  onChange: (items: PaperItem[]) => void;
  onFill: () => void;
  /** Replaces the whole paper with a new random set. */
  onShuffle: () => void;
  /** Puts one of Prepyo's numbered tests on the mock. */
  onUseReadyPaper: (number: number) => void;
}) {
  const [task, setTask] = useState(mock.slots[0]?.task ?? '');
  const [search, setSearch] = useState('');
  const [hideSeen, setHideSeen] = useState(false);
  // Which list is shown: the bank to choose from, or what is selected for this task.
  const [view, setView] = useState<'bank' | 'selected'>('bank');
  // Prebuilt: take one of Prepyo's numbered tests whole. Custom: build it task by task.
  const [mode, setMode] = useState<'prebuilt' | 'custom'>(SHOW_CUSTOM && items.length > 0 ? 'custom' : 'prebuilt');
  const [papers, setPapers] = useState<ReadyPaper[] | null>(null);
  const [papersError, setPapersError] = useState<string | null>(null);
  const [bank, setBank] = useState<BankQuestion[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // Previews of questions on the paper, from the mock and from the bank as it is browsed.
  const [known, setKnown] = useState<Record<string, BankQuestion>>(() =>
    Object.fromEntries(mock.items.filter(i => i.question).map(i => [i.questionId, i.question!])),
  );

  const ielts = mock.exam === 'IELTS';
  const slot = mock.slots.find(s => s.task === task);
  const chosenHere = items.filter(i => i.task === task);
  const countOf = (t: string) => items.filter(i => i.task === t).length;

  const load = useCallback(
    (offset: number) => {
      if (!task) return;
      setError(null);
      fetchQuestionBank(task, search.trim(), '', offset, mock.module ?? '')
        .then(data => {
          setBank(prev => (offset === 0 ? data.questions : [...(prev ?? []), ...data.questions]));
          setTotal(data.total);
          setKnown(prev => ({ ...prev, ...Object.fromEntries(data.questions.map(q => [q.id, q])) }));
        })
        .catch(err => setError(errorMessage(err)));
    },
    [task, search, mock.module],
  );

  useEffect(() => {
    setBank(null);
    const timer = window.setTimeout(() => load(0), 250);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    fetchReadyPapers(mock.id)
      .then(data => {
        setPapers(data.papers);
        // A mock that is exactly one of the ready tests opens on Prebuilt.
        const ids = new Set(mock.items.map(i => i.questionId));
        if (data.papers.some(p => p.itemIds.length === ids.size && p.itemIds.every(id => ids.has(id)))) setMode('prebuilt');
      })
      .catch(err => setPapersError(errorMessage(err)));
    // Once per mock: the tab chosen on opening is not changed by later edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mock.id]);
  // The ready test the paper is now, if it is exactly one.
  const onPaper = new Set(items.map(i => i.questionId));
  const current = papers?.find(p => p.itemIds.length === items.length && p.itemIds.every(id => onPaper.has(id))) ?? null;

  const toggle = (q: BankQuestion) => {
    if (locked) return;
    if (items.some(i => i.questionId === q.id)) onChange(items.filter(i => i.questionId !== q.id));
    else if (slot && chosenHere.length < slot.count) {
      // Keep the paper in the test's order: by task, then as chosen.
      const order = mock.slots.map(s => s.task);
      onChange([...items, { questionId: q.id, task }].sort((a, b) => order.indexOf(a.task) - order.indexOf(b.task)));
    }
  };

  const shown = (bank ?? []).filter(q => !hideSeen || q.seenBy === 0);
  const full = !!slot && chosenHere.length >= slot.count;
  // Several tasks share a part in PTE, so the list is headed by part there.
  const groups = mock.slots.reduce<{ part: string; slots: MockSlot[] }[]>((acc, s) => {
    const last = acc[acc.length - 1];
    if (last && last.part === s.part) last.slots.push(s);
    else acc.push({ part: s.part, slots: [s] });
    return acc;
  }, []);
  const showParts = groups.some(g => g.slots.length > 1);

  return (
    <Card className="overflow-hidden p-0">
      <div className={SHOW_CUSTOM ? 'grid md:grid-cols-[17rem_1fr]' : ''}>
        {SHOW_CUSTOM && (
        <nav aria-label={ielts ? 'Sections' : 'Tasks'} className="border-b border-border bg-muted/30 p-3 md:border-b-0 md:border-r">
          <div className="space-y-4 md:sticky md:top-4">
            <div role="tablist" aria-label="How to build the paper" className="grid grid-cols-2 rounded-xl border border-border bg-background p-1">
              {(
                [
                  ['prebuilt', 'Prebuilt'],
                  ['custom', 'Custom'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  onClick={() => setMode(id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    mode === id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {mode === 'prebuilt' && (
              <p className="px-1 text-xs leading-relaxed text-muted-foreground">
                Ready-made tests, the same ones as in the Mock Test section. Switch to Custom to choose{' '}
                {ielts ? 'each section yourself' : 'questions task by task'}.
              </p>
            )}
            {mode === 'custom' && groups.map(g => (
              <div key={g.part} className="space-y-0.5">
                {showParts && (
                  <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {PART_NAMES[g.part] ?? g.part}
                  </p>
                )}
                {g.slots.map(s => {
                  const n = countOf(s.task);
                  const done = n >= s.count;
                  const active = task === s.task;
                  return (
                    <button
                      key={s.task}
                      type="button"
                      onClick={() => setTask(s.task)}
                      aria-current={active ? 'true' : undefined}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        active ? 'bg-background font-medium text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:bg-background/70 hover:text-foreground'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                            done ? 'bg-emerald-500 text-white' : n > 0 ? 'border-2 border-primary' : 'border border-muted-foreground/40'
                          }`}
                        >
                          {done && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
                        </span>
                        <span className="truncate" title={s.name}>{s.name}</span>
                      </span>
                      <span className={`shrink-0 tabular-nums text-xs ${done ? 'text-emerald-600 dark:text-emerald-400' : ''}`}>
                        {n}/{s.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </nav>
        )}

        {mode === 'prebuilt' && (
          <ReadyPapersList
            title={mock.title}
            papers={papers}
            error={papersError}
            current={current?.number ?? null}
            locked={locked}
            busy={busy}
            onUse={onUseReadyPaper}
          />
        )}
        {mode === 'custom' && (
        <div className="min-w-0 space-y-6 p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-foreground">{slot?.name}</h3>
              <p className="text-sm text-muted-foreground">
                Choose {slot?.count} {unitWord(mock.exam, slot?.count)} ·{' '}
                <span className={full ? 'font-medium text-emerald-600 dark:text-emerald-400' : 'font-medium text-foreground'}>
                  {chosenHere.length} chosen
                </span>
              </p>
            </div>
            {!locked && (
              <div className="flex flex-wrap items-center gap-2">
                {chosenHere.length > 0 && (
                  <Button variant="ghost" size="sm" className="h-9 text-muted-foreground" onClick={() => onChange(items.filter(i => i.task !== task))} disabled={busy}>
                    <X className="mr-1.5 h-4 w-4" /> Unselect all
                  </Button>
                )}
                <Button variant="outline" size="sm" className="h-9" onClick={onFill} disabled={busy}>
                  <Sparkles className="mr-1.5 h-4 w-4 text-primary" /> Fill the rest for me
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9"
                  onClick={onShuffle}
                  disabled={busy}
                  title="Replace every section with a new random set of questions"
                >
                  <Shuffle className="mr-1.5 h-4 w-4 text-primary" /> Shuffle questions
                </Button>
              </div>
            )}
          </div>

          {locked && (
            <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4 shrink-0" aria-hidden /> The paper is locked because students have started.
            </p>
          )}

          {/* Two lists, one shown at a time: the bank to choose from, and what is selected. A locked paper shows only what is selected. */}
          {!locked && (
            <div role="tablist" aria-label="Show" className="inline-flex rounded-xl border border-border bg-muted/50 p-1">
              {(
                [
                  ['bank', ielts ? 'Tests' : 'Questions', bank !== null ? total : null],
                  ['selected', ielts ? 'Selected test' : 'Selected questions', chosenHere.length],
                ] as const
              ).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={view === id}
                  onClick={() => setView(id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    view === id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label}
                  {count !== null && (
                    <span className={`rounded-full px-1.5 text-xs tabular-nums ${view === id ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {(locked || view === 'selected') && (
          <section className="space-y-2">
            {chosenHere.length === 0 ? (
              <div className="space-y-2 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                <p>Nothing selected yet.</p>
                {!locked && (
                  <Button variant="outline" size="sm" onClick={() => setView('bank')}>
                    Choose from {ielts ? 'tests' : 'questions'}
                  </Button>
                )}
              </div>
            ) : (
              <ol className="space-y-2.5">
                {chosenHere.map((i, n) => {
                  const q = known[i.questionId];
                  return (
                    <li key={i.questionId} className="flex items-start gap-4 rounded-xl border border-border bg-background p-4 shadow-2xs transition-shadow hover:shadow-sm sm:px-5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold tabular-nums text-primary">
                        {n + 1}
                      </span>
                      <QuestionSummary q={q} fallback={i.questionId} />
                      {!locked && (
                        <button
                          type="button"
                          aria-label="Take it off the paper"
                          title="Take it off the paper"
                          onClick={() => onChange(items.filter(x => x.questionId !== i.questionId))}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
          )}

          {!locked && view === 'bank' && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-end gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <input type="checkbox" checked={hideSeen} onChange={e => setHideSeen(e.target.checked)} className="h-4 w-4 accent-primary" />
                  {ielts ? 'Hide tests my students have sat' : 'Hide ones my students have practised'}
                </label>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label={ielts ? 'Search tests' : 'Search questions'}
                  placeholder={ielts ? 'Search tests' : 'Search questions'}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="h-10 pl-9"
                />
              </div>
              {full && (
                <p className="text-xs text-muted-foreground">
                  This task is full. Untick one, or remove it under{' '}
                  <button type="button" className="font-medium text-primary underline-offset-2 hover:underline" onClick={() => setView('selected')}>
                    {ielts ? 'Selected test' : 'Selected questions'}
                  </button>
                  , to choose another.
                </p>
              )}
              <FormError message={error} />
              {bank === null && !error && (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              )}
              {bank !== null && shown.length === 0 && (
                <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                  No {unitWord(mock.exam)} match.
                </p>
              )}
              {shown.length > 0 && (
                <ul className="space-y-2.5">
                  {shown.map(q => {
                    const on = items.some(i => i.questionId === q.id);
                    const blocked = !on && full;
                    return (
                      <li key={q.id}>
                        <label
                          className={`flex items-start gap-4 rounded-xl border p-4 text-sm transition-colors sm:px-5 ${
                            on
                              ? 'border-primary/40 bg-primary/5'
                              : blocked
                                ? 'cursor-not-allowed border-border opacity-50'
                                : 'cursor-pointer border-border bg-background hover:border-primary/30 hover:bg-muted/30'
                          }`}
                        >
                          <input
                            type="checkbox"
                            aria-label={`Choose ${q.title || q.preview.slice(0, 40)}`}
                            checked={on}
                            disabled={blocked}
                            onChange={() => toggle(q)}
                            className="mt-1 h-[18px] w-[18px] shrink-0 accent-primary"
                          />
                          <QuestionSummary q={q} />
                          {q.seenBy > 0 && (
                            <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-300">
                              {ielts ? 'Sat by' : 'Practised by'} {q.seenBy}
                            </span>
                          )}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
              {bank !== null && bank.length < total && (
                <div className="flex justify-center">
                  <Button variant="outline" size="sm" onClick={() => load(bank.length)}>
                    Show more ({total - bank.length} left)
                  </Button>
                </div>
              )}
            </section>
          )}
        </div>
        )}
      </div>
    </Card>
  );
}

/** Prepyo's numbered tests for this kind of mock, to take one whole. */
// shortcut: building a mock by hand (the Custom tab) is hidden until it is reworked; set true to bring it back.
const SHOW_CUSTOM = false;

function ReadyPapersList({
  title,
  papers,
  error,
  current,
  locked,
  busy,
  onUse,
}: {
  title: string;
  papers: ReadyPaper[] | null;
  error: string | null;
  current: number | null;
  locked: boolean;
  busy: boolean;
  onUse: (number: number) => void;
}) {
  return (
    <div className="min-w-0 space-y-4 p-4 sm:p-6">
      <div className="space-y-1">
        <h3 className="font-display text-lg font-bold text-foreground">Prebuilt tests</h3>
        <p className="text-sm text-muted-foreground">
          Choose a complete {title}. {current ? `Test ${current} is on the paper now.` : 'It replaces whatever is on the paper.'}
        </p>
      </div>
      {locked && (
        <p className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          <Lock className="h-4 w-4 shrink-0" aria-hidden /> The paper is locked because students have started.
        </p>
      )}
      <FormError message={error} />
      {papers === null && !error && (
        <div className="flex justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      )}
      {papers !== null && papers.length === 0 && (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          There are no prebuilt tests for this kind of mock yet.
        </p>
      )}
      {papers !== null && papers.length > 0 && (
        <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {papers.map(p => {
            const on = p.number === current;
            const name = (
              <div className="min-w-0">
                <p className="font-medium text-foreground">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  {p.itemIds.length === 1 ? 'Complete test' : `${p.itemIds.length} parts`}
                </p>
              </div>
            );
            return (
              <li key={p.number}>
                {on || locked ? (
                  <div
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${on ? 'border-primary/40 bg-primary/5' : 'border-border bg-background'}`}
                  >
                    {name}
                    {on && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        <Check className="h-3.5 w-3.5" /> On the paper
                      </span>
                    )}
                  </div>
                ) : (
                  // The whole card puts the test on the paper, not only its button.
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onUse(p.number)}
                    aria-label={`Use ${p.title}`}
                    className="group flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-background p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/[0.03] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0 active:shadow-sm disabled:pointer-events-none disabled:opacity-60"
                  >
                    {name}
                    <span className="inline-flex h-8 shrink-0 items-center rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground shadow-sm transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                      Use this test
                    </span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const PART_NAMES: Record<string, string> = {
  speaking_writing: 'Speaking & Writing',
  speaking: 'Speaking',
  writing: 'Writing',
  reading: 'Reading',
  listening: 'Listening',
};

// A title that is really an id (no spaces, e.g. "pte-b3-rs-037") tells the teacher nothing.
const readable = (text?: string) => (text && /\s/.test(text.trim()) ? text.trim() : '');

// Only one recording plays at a time across the page.
let playing: HTMLAudioElement | null = null;

/** A small round play/stop button, so a list of recordings stays one line a row. */
function PlayButton({ src }: { src: string }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => () => ref.current?.pause(), []);

  const toggle = (event: React.MouseEvent) => {
    // The button sits inside a row's label: do not tick the row.
    event.preventDefault();
    event.stopPropagation();
    if (!ref.current) {
      ref.current = new Audio(src);
      ref.current.onended = ref.current.onpause = () => setOn(false);
      ref.current.onplay = () => setOn(true);
    }
    const audio = ref.current;
    if (on) {
      audio.pause();
      audio.currentTime = 0;
      return;
    }
    if (playing && playing !== audio) playing.pause();
    playing = audio;
    void audio.play().catch(() => setOn(false));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={on ? 'Stop the recording' : 'Play the recording'}
      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
        on ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary hover:bg-primary/20'
      }`}
    >
      {on ? <Square className="h-3 w-3 fill-current" /> : <Play className="h-3 w-3 fill-current" />}
      {on ? 'Stop' : 'Listen'}
    </button>
  );
}

/** One question as a teacher scans it: a picture, a title and one line of its text, and a play button for a recording. */
function QuestionSummary({ q, fallback }: { q?: BankQuestion; fallback?: string }) {
  const title = readable(q?.title);
  const preview = q?.preview?.trim() ?? '';
  const heading = title || preview || (q?.audioUrl ? 'Audio question' : q?.title || fallback);
  const sub = title ? preview : '';
  return (
    <span className="flex min-w-0 flex-1 items-start gap-4">
      {q?.imageUrl && <img src={q.imageUrl} alt="" className="h-14 w-20 shrink-0 rounded-lg border border-border object-cover" />}
      <span className="min-w-0 flex-1 space-y-1">
        <span className={`line-clamp-2 block text-[15px] leading-snug text-foreground ${title ? 'font-semibold' : ''}`}>{heading}</span>
        {sub && <span className="line-clamp-2 block max-w-3xl text-sm leading-relaxed text-muted-foreground">{sub}</span>}
      </span>
      {q?.audioUrl && <PlayButton src={q.audioUrl} />}
    </span>
  );
}

// ---------------------------------------------------------------- students and time

function StudentsPicker({
  exam,
  students,
  batches,
  selected,
  opensAt,
  closesAt,
  onSelect,
  onOpensAt,
  onClosesAt,
}: {
  exam: InstituteMockExam;
  students: Student[];
  batches: Batch[];
  selected: string[];
  opensAt: string;
  closesAt: string;
  onSelect: (ids: string[]) => void;
  onOpensAt: (v: string) => void;
  onClosesAt: (v: string) => void;
}) {
  const pte = useMemo(() => students.filter(s => s.exam === exam && !s.disabled && !accessEnded(s)), [students, exam]);
  const others = students.filter(s => s.exam !== exam);
  const toggle = (id: string) => onSelect(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);
  const addAll = (ids: string[]) => onSelect([...new Set([...selected, ...ids])]);

  return (
    <Card className="space-y-5 p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="mock-opens" className="text-sm font-medium text-foreground">
            Opens
          </label>
          <Input id="mock-opens" type="datetime-local" value={opensAt} onChange={e => onOpensAt(e.target.value)} className="h-10" />
          <p className="text-xs text-muted-foreground">Leave empty to open as soon as you publish.</p>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="mock-closes" className="text-sm font-medium text-foreground">
            Closes
          </label>
          <Input id="mock-closes" type="datetime-local" value={closesAt} onChange={e => onClosesAt(e.target.value)} className="h-10" />
          <p className="text-xs text-muted-foreground">Leave empty to keep it open.</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-auto text-sm font-medium text-foreground">Who takes it</p>
          <Button variant="outline" size="sm" onClick={() => addAll(pte.map(s => s.id))}>
            All {mockExamName(exam)} students
          </Button>
          {batches
            .filter(b => b.exam === exam)
            .map(b => (
              <Button key={b.id} variant="outline" size="sm" onClick={() => addAll(pte.filter(s => s.batchId === b.id).map(s => s.id))}>
                + {b.name}
              </Button>
            ))}
          {selected.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => onSelect([])}>
              Clear
            </Button>
          )}
        </div>
        {pte.length === 0 && <p className="text-sm text-muted-foreground">None of your students is preparing for {mockExamName(exam)} yet.</p>}
        <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {pte.map(s => (
            <li key={s.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted/40">
                <input type="checkbox" checked={selected.includes(s.id)} onChange={() => toggle(s.id)} className="h-4 w-4" />
                <span className="min-w-0">
                  <span className="block truncate text-foreground">{s.name}</span>
                  <span className="block truncate font-mono text-xs text-muted-foreground">{s.username}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {others.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {others.length} student{others.length === 1 ? ' is' : 's are'} on another exam and cannot take an {mockExamName(exam)} mock.
          </p>
        )}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------- results

function ResultsTable({ mock, onReview }: { mock: InstituteMockDetail; onReview: (attemptId: string) => void }) {
  const [filter, setFilter] = useState<RosterFilter>('all');
  // Older servers send only the sittings; the roster then is those.
  const roster: MockRosterRow[] =
    mock.roster ??
    mock.attempts.map(a => ({ userId: a.userId, name: a.name, username: a.username, attemptId: a.id, status: a.status, submittedAt: a.submittedAt, finalScore: a.finalScore }));
  const count = (f: RosterFilter) => roster.filter(r => ROSTER_FILTERS[f].match(r.status)).length;
  const shown = roster.filter(r => ROSTER_FILTERS[filter].match(r.status));

  return (
    <Card className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" data-testid="results-summary">
          {(
            [
              ['Students', roster.length, 'border-border bg-muted/40 text-foreground'],
              ['Started', mock.attempts.length, TONES.blue.soft],
              ['To review', mock.waiting, mock.waiting > 0 ? TONES.amber.soft : 'border-border bg-muted/40 text-muted-foreground'],
              ['Released', mock.released, TONES.green.soft],
            ] as const
          ).map(([label, value, tone]) => (
            <span key={label} className={`inline-flex items-baseline gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${tone}`}>
              <span className="text-base font-bold tabular-nums">{value}</span> {label}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1 text-xs font-semibold" role="group" aria-label="Show">
          {(Object.keys(ROSTER_FILTERS) as RosterFilter[]).map(f => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-2.5 py-1 ${filter === f ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}
            >
              {ROSTER_FILTERS[f].label} <span className="tabular-nums opacity-70">{count(f)}</span>
            </button>
          ))}
        </div>
      </div>

      {roster.length === 0 ? (
        <p className="text-sm text-muted-foreground">No students are given this mock yet.</p>
      ) : shown.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">No students here.</p>
      ) : (
        <ul className="space-y-2" data-testid="mock-roster">
          {shown.map(r => {
            const label = r.status === 'not_started' ? NOT_STARTED : ATTEMPT_LABEL[r.status];
            const canOpen = Boolean(r.attemptId) && (r.status === 'submitted' || r.status === 'released');
            const open = () => r.attemptId && onReview(r.attemptId);
            const accent = ROW_ACCENT[r.status] ?? ROW_ACCENT.not_started;
            return (
              <li
                key={r.userId}
                {...(canOpen
                  ? {
                      role: 'button',
                      tabIndex: 0,
                      onClick: open,
                      onKeyDown: (e: React.KeyboardEvent) => {
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          open();
                        }
                      },
                    }
                  : {})}
                className={`group flex items-center gap-3 rounded-xl border px-4 py-3 transition-all duration-200 ${
                  canOpen
                    ? 'cursor-pointer border-border bg-card shadow-sm hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/[0.03] hover:shadow-md hover:shadow-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
                    : 'border-border/70 bg-muted/20'
                }`}
                data-testid="roster-row"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-transform duration-200 group-hover:scale-105 ${accent.avatar}`}>
                  {(r.name.trim()[0] ?? '?').toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-semibold transition-colors ${canOpen ? 'text-foreground group-hover:text-primary' : 'text-foreground/80'}`}>{r.name}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">@{r.username}</p>
                </div>
                <div className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
                  {r.submittedAt && <span>Handed in {day(r.submittedAt)}</span>}
                  {r.finalScore != null && (
                    <span className="rounded-md bg-muted px-2 py-0.5 text-sm font-bold tabular-nums text-foreground">{finalScoreText(mock.exam, r.finalScore)}</span>
                  )}
                </div>
                <Badge variant="outline" className={`shrink-0 normal-case tracking-normal text-xs font-medium ${label.tone}`}>
                  {label.label}
                </Badge>
                {canOpen && (
                  <Button
                    size="sm"
                    variant={r.status === 'submitted' ? 'default' : 'outline'}
                    tabIndex={-1}
                    className="h-8 shrink-0 text-xs group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                  >
                    {r.status === 'submitted' ? 'Review' : 'View'}
                    <ChevronRight className="ml-0.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

type RosterFilter = 'all' | 'review' | 'released' | 'waiting';

/** The Results tab's filters, by what a student's sitting is at. */
const ROSTER_FILTERS: Record<RosterFilter, { label: string; match: (status: MockRosterRow['status']) => boolean }> = {
  all: { label: 'All', match: () => true },
  review: { label: 'To review', match: status => status === 'submitted' },
  released: { label: 'Released', match: status => status === 'released' },
  waiting: { label: 'Not handed in', match: status => status === 'not_started' || status === 'in_progress' },
};

const NOT_STARTED = { label: 'Not started', tone: 'border-border bg-muted text-muted-foreground' };

/** A roster row's avatar colour, by where the student's sitting is. */
const ROW_ACCENT: Record<MockRosterRow['status'], { avatar: string }> = {
  not_started: { avatar: 'bg-muted text-muted-foreground' },
  in_progress: { avatar: 'bg-sky-500/10 text-sky-700 dark:text-sky-300' },
  submitted: { avatar: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  released: { avatar: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
};

function ReviewScreen({
  account,
  mockId,
  attemptId,
  onBack,
}: {
  account: InstitutionAccount;
  mockId: string;
  attemptId: string;
  onBack: () => void;
}) {
  const [review, setReview] = useState<MockReview | null>(null);
  const [marks, setMarks] = useState<Record<number, { level: number | null; comment: string }>>({});
  const [comment, setComment] = useState('');
  const [reviewer, setReviewer] = useState(account.admin.name);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  const take = (r: MockReview) => {
    setReview(r);
    setMarks(Object.fromEntries(r.items.map(i => [i.position, { level: i.level, comment: i.comment }])));
    setComment(r.comment);
    if (r.reviewerName) setReviewer(r.reviewerName);
    setDirty(false);
  };

  useEffect(() => {
    fetchMockReview(mockId, attemptId)
      .then(data => take(data.review))
      .catch(err => setError(errorMessage(err)));
  }, [mockId, attemptId]);

  if (!review) {
    return <Card className="p-6">{error ? <FormError message={error} /> : <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}</Card>;
  }
  if (review.exam === 'IELTS') {
    return <IeltsReviewScreen account={account} initial={review} mockId={mockId} attemptId={attemptId} onBack={onBack} />;
  }

  const released = review.status === 'released';
  const marked = review.items.filter(i => i.marking !== 'key');
  const keyed = review.items.filter(i => i.marking === 'key');
  const keyRight = keyed.filter(i => i.aiScore !== null && i.aiScore >= 1).length;
  const needs = marked.filter(i => i.status === 'answered' && i.aiScore === null && marks[i.position]?.level == null).length;
  const setPaper = isSetPaper(review.exam);
  // The score card shows the released result, or the AI's first marking until then.
  const shown = released ? review.finalResult : review.aiResult;

  const formMarks = () => marked.map(i => ({ position: i.position, level: marks[i.position]?.level ?? null, comment: marks[i.position]?.comment ?? '' }));

  const save = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      take((await saveMockReview(mockId, attemptId, { marks: formMarks(), comment })).review);
      setNotice('Saved.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const release = async () => {
    const ok = await confirm({
      title: `Release ${review.studentName}'s result?`,
      description: `They see their score and your comments straight away. Their answers and recordings are deleted ${7} days after release.`,
      confirmLabel: 'Release result',
    });
    if (!ok) return;
    setBusy(true);
    setError(null);
    try {
      await saveMockReview(mockId, attemptId, { marks: formMarks(), comment });
      take((await releaseMockResult(mockId, attemptId, reviewer.trim())).review);
      setNotice('Released. The student can see their result now.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const setMark = (position: number, change: Partial<{ level: number | null; comment: string }>) => {
    setMarks(prev => ({ ...prev, [position]: { level: prev[position]?.level ?? null, comment: prev[position]?.comment ?? '', ...change } }));
    setDirty(true);
  };

  return (
    <div className="space-y-4 font-report">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {review.mockName}
        </button>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>
            <span className="font-mono">@{review.username}</span> · handed in {day(review.submittedAt)}
          </span>
          <Badge variant="outline" className={`normal-case tracking-normal text-xs font-medium ${released ? TONES.green.soft : TONES.amber.soft}`}>
            {released ? 'Released' : 'To review'}
          </Badge>
        </div>
      </div>

      {setPaper ? (
        <SetResultCard
          title={`${review.studentName} · ${review.exam === 'JLPT' ? japaneseTestName(review.module) : mockExamName(review.exam)}`}
          result={review.setFinal ?? review.setResult ?? null}
        />
      ) : (
        <PteReportForm
          candidateName={review.studentName}
          testDate={review.submittedAt ?? ''}
          reportId={attemptId}
          testType={pteTestType(review.kind)}
          overall={shown?.overall ?? (released ? review.finalScore : null)}
          skills={pteSkills(review.kind, shown?.skills)}
        />
      )}

      <p className={`rounded-lg px-3 py-2 text-sm ${released ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' : 'bg-primary/[0.06] text-foreground'}`}>
        {released ? (
          <>
            Released by {review.reviewerName || 'your institution'} on {day(review.releasedAt)}.{' '}
            {review.purgedAt ? `Answers were deleted on ${day(review.purgedAt)}.` : `Answers are kept until ${day(review.purgeAfter)}.`}
          </>
        ) : setPaper ? (
          <>The answer key marked this test. Add a comment if you like, then release it for {review.studentName} to see.</>
        ) : (
          <>This is the AI's first marking. Release works the score out again from your marks below, and that is what {review.studentName} sees.</>
        )}
      </p>

      {keyed.length > 0 && <KeyedAnswers items={keyed} right={keyRight} />}

      {marked.map(item => (
        <ReviewCard
          key={item.position}
          item={item}
          mockId={mockId}
          attemptId={attemptId}
          mark={marks[item.position] ?? { level: null, comment: '' }}
          readOnly={released}
          onChange={change => setMark(item.position, change)}
        />
      ))}

      {/* The comment and the name sit with the review; only the actions follow the page. */}
      <Card className="space-y-3 p-4 sm:p-6">
        <div className="grid gap-3 md:grid-cols-[1fr_16rem]">
          <div className="space-y-1.5">
            <label htmlFor="review-comment" className="text-sm font-medium text-foreground">
              Overall comment for the student
            </label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={e => (setComment(e.target.value), setDirty(true))}
              readOnly={released}
              rows={2}
              placeholder="What went well, and what to work on next"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="review-name" className="text-sm font-medium text-foreground">
              Reviewed by
            </label>
            <Input id="review-name" value={reviewer} onChange={e => setReviewer(e.target.value)} readOnly={released} className="h-10" />
          </div>
        </div>
      </Card>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/95 px-4 py-2.5 shadow-lg backdrop-blur">
        <div className="mr-auto min-w-0 text-sm">
          <FormError message={error} />
          {notice && <p className="text-emerald-700 dark:text-emerald-300">{notice}</p>}
          {!released && !notice && !error && (
            <p className={needs > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-muted-foreground'}>
              {needs > 0 ? `${needs} answer${needs === 1 ? '' : 's'} need${needs === 1 ? 's' : ''} your mark before you release.` : 'Every answer has a mark. Release when you are happy with it.'}
            </p>
          )}
        </div>
        {!released && (
          <>
            <Button variant="outline" className="h-9" onClick={() => void save()} disabled={busy || !dirty}>
              Save
            </Button>
            <Button className="h-9" onClick={() => void release()} disabled={busy || needs > 0}>
              {busy && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Release result
            </Button>
          </>
        )}
      </div>
      {confirmDialog}
    </div>
  );
}

function ReviewCard({
  item,
  mockId,
  attemptId,
  mark,
  readOnly,
  onChange,
}: {
  item: ReviewItem;
  mockId: string;
  attemptId: string;
  mark: { level: number | null; comment: string };
  readOnly: boolean;
  onChange: (change: Partial<{ level: number | null; comment: string }>) => void;
}) {
  const skipped = item.status !== 'answered';
  const needs = item.status === 'answered' && item.aiScore === null && mark.level === null;
  const Icon = item.marking === 'spoken' ? Mic : PenTool;
  return (
    <section
      className={`space-y-4 rounded-xl border bg-card p-4 shadow-sm transition-colors sm:p-5 ${
        needs ? 'border-amber-500/60 ring-1 ring-amber-500/30' : 'border-border hover:border-primary'
      }`}
      data-testid="pte-marked-item"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </span>
        <p className="min-w-0 flex-1 font-semibold text-foreground">
          {item.taskName} <span className="text-sm font-normal text-muted-foreground">· question {item.position}</span>
        </p>
        {skipped && (
          <Badge variant="outline" className="normal-case tracking-normal border-border bg-muted text-xs font-medium text-muted-foreground">
            Not answered
          </Badge>
        )}
        {needs && (
          <Badge variant="outline" className={`normal-case tracking-normal text-xs font-medium ${TONES.amber.soft}`}>
            Needs your mark
          </Badge>
        )}
      </div>

      <details className="group/q rounded-xl border border-border bg-muted/30">
        <summary className="cursor-pointer select-none px-4 py-2.5 text-sm font-semibold text-foreground hover:text-primary">The question</summary>
        <div className="space-y-3 border-t border-border px-4 py-4">
          {item.title && <p className="text-base font-semibold text-foreground">{item.title}</p>}
          {item.prompt && <p className="whitespace-pre-wrap text-[15px] font-medium leading-7 text-foreground">{item.prompt}</p>}
          {item.passage && (
            <p className="max-w-[72ch] whitespace-pre-wrap rounded-lg bg-card px-4 py-3 text-[15px] leading-8 text-foreground">{item.passage}</p>
          )}
          {item.imageUrl && <img src={item.imageUrl} alt="" className="max-h-72 rounded border border-border bg-white" />}
          {item.audioUrl && <audio controls preload="none" src={item.audioUrl} className="h-9 w-full max-w-md" />}
        </div>
      </details>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Student's answer</p>
        {item.marking === 'spoken' && item.hasRecording && (
          <audio controls preload="none" src={mockRecordingUrl(mockId, attemptId, item.position)} className="h-9 w-full max-w-md" />
        )}
        {item.marking === 'spoken' && (
          <p className="max-w-[72ch] whitespace-pre-wrap rounded-lg border border-primary/20 bg-primary/[0.03] px-4 py-3 text-[15px] leading-8 text-foreground">
            {item.transcript || <span className="text-muted-foreground">Nothing was heard.</span>}
          </p>
        )}
        {item.marking === 'written' && (
          <p className="max-w-[72ch] whitespace-pre-wrap rounded-lg border border-primary/20 bg-primary/[0.03] px-4 py-3 text-[15px] leading-8 text-foreground">
            {item.response || <span className="text-muted-foreground">Nothing was written.</span>}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">AI's mark</p>
          <p className="text-base font-semibold text-foreground">{levelName(item.aiScore)}</p>
          {item.feedback && <p className="text-sm leading-6 text-foreground/80">{item.feedback}</p>}
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Your mark</p>
          <div className="flex flex-wrap gap-1.5">
            <LevelButton active={mark.level === null} disabled={readOnly} onClick={() => onChange({ level: null })}>
              Keep AI's
            </LevelButton>
            {LEVEL_NAMES.map(([value, label]) => (
              <LevelButton key={value} active={mark.level === value} disabled={readOnly} onClick={() => onChange({ level: value })}>
                {label}
              </LevelButton>
            ))}
          </div>
        </div>
      </div>
      <Textarea
        aria-label={`Comment on question ${item.position}`}
        value={mark.comment}
        onChange={e => onChange({ comment: e.target.value })}
        readOnly={readOnly}
        rows={2}
        placeholder="A comment for the student on this answer (optional)"
      />
    </section>
  );
}

/**
 * The skills a PTE paper scores, with the scores so far: every skill for a
 * full test, the section's own for a sectional one, even before it has a score.
 */
function pteSkills(kind: string, scores: Record<string, number> | undefined): Record<string, number | null> {
  const skills = kind === 'full' ? ['listening', 'reading', 'speaking', 'writing'] : [kind];
  const out: Record<string, number | null> = {};
  for (const skill of [...skills, ...Object.keys(scores ?? {})]) out[skill] = scores?.[skill] ?? null;
  return out;
}

/** The kind of PTE paper, as the score card's test type. */
function pteTestType(kind: string): string {
  if (kind === 'full') return 'Full mock test';
  return `${kind.charAt(0).toUpperCase()}${kind.slice(1)} sectional`;
}

/** Reading and listening items marked by the answer key: a count, and each answer on request. */
function KeyedAnswers({ items, right }: { items: ReviewItem[]; right: number }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">Marked by the answer key</p>
          <p className="text-sm text-muted-foreground">
            {right} of {items.length} fully right. These need no review.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setOpen(o => !o)}>
          {open ? 'Hide answers' : 'Show answers'}
        </Button>
      </div>
      {open && (
        <ul className="space-y-2">
          {items.map(item => {
            const full = item.aiScore != null && item.aiScore >= 1;
            const none = !item.response?.trim();
            return (
              <li
                key={item.position}
                className={`flex items-start gap-3 rounded-xl border border-l-4 border-border bg-background px-3 py-2.5 text-sm transition-colors hover:border-primary ${
                  full ? 'border-l-emerald-500' : none ? 'border-l-muted-foreground/40' : 'border-l-rose-500'
                }`}
                data-testid="pte-keyed-item"
              >
                <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md bg-muted px-1 text-xs font-bold tabular-nums">{item.position}</span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate font-medium text-foreground">{item.title || item.taskName}</p>
                  <p className="text-xs text-muted-foreground">
                    Answer:{' '}
                    <strong className={full ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{item.response || '—'}</strong>
                    {!full && item.correct && (
                      <>
                        {' '}
                        · Key: <strong className="text-emerald-700 dark:text-emerald-400">{item.correct}</strong>
                      </>
                    )}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                  {item.aiScore == null ? '—' : `${Math.round(item.aiScore * 100)}%`}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function LevelButton({ active, disabled, onClick, children }: { active: boolean; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:cursor-default ${
        active ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-foreground hover:bg-muted disabled:hover:bg-transparent'
      }`}
    >
      {children}
    </button>
  );
}
