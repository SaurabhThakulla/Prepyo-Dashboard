import { useState, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ChevronRight, History, Loader2, Lock, Trash2, TrendingDown, TrendingUp, Users, XCircle } from 'lucide-react';
import { tefScoreRange } from '@/lib/nclc';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, dialogBand } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { AnswerSubmission, PracticeAttempt, Question } from '@/lib/types';
import { READING_TYPES } from '@/lib/readingTypes';
import ListeningPartResult, { partMarks, type MarkedAnswer, type ResultGroup } from '@/components/listening/ListeningPartResult';
import { OthersAnswer, SCALE } from '../PracticeResultCard';
import PracticeResultDialog from '../PracticeResultDialog';
import { onExamScale, SetResultSummary, TONE, toneFor, type Tone } from '../ResultParts';
import { pastTries, submissionFromDisplay, tryIds, useCommunity, usePracticeHistory, useReviews, type PastTry } from './history';

/** The "My Score" tab under a practice item: this learner's earlier tries at it, each openable to its full result; beside it, Community Score. */
export default function MyScore({ questionIds, bySitting = false, bySet = false, taskType, groups, resultTitle = 'Your result' }: {
  questionIds: string[];
  bySitting?: boolean;
  /** A part or passage as its live result lays it out: a sitting then opens that same card. */
  groups?: ResultGroup[];
  resultTitle?: string;
  /** The questions are one set, submitted together: each submission is one try. */
  bySet?: boolean;
  /** A PTE question's type id, so a past result shows the same skill scores as a fresh one. */
  taskType?: string;
}) {
  const history = usePracticeHistory(questionIds);
  const tries = pastTries(history.data, bySitting, bySet ? questionIds : undefined);
  const [open, setOpen] = useState<PastTry | null>(null);
  // Opened from Community Score: another learner's result, not yours.
  const [othersOpen, setOthersOpen] = useState(false);
  const whose = othersOpen ? "A learner's result" : 'Your result';
  const questions = groups?.flatMap(group => group.questions);
  // A multiple-answer item is worth as many marks as its key has letters; only the review knows.
  const answeredIds = new Set((history.data?.attempts ?? []).map(a => a.questionId));
  const multi = (questions ?? []).filter(q => q.typeId === READING_TYPES.mcqMultiple && answeredIds.has(q.id)).map(q => q.id);
  const multiReviews = useReviews(multi, multi.length > 0).reviews;
  const summaries = tries.map(t => summarise(t, questions, multiReviews));
  const best = summaries.reduce<Summary | null>((b, s) => (s.fraction !== null && (!b || s.fraction > b.fraction!) ? s : b), null);
  const [tab, setTab] = useState<'mine' | 'community'>('mine');
  const community = useCommunity(questionIds, bySitting, bySet ? questionIds : undefined, tab === 'community');
  const communitySummaries = community.tries.map(t => summarise(t, questions));
  const rated = communitySummaries.filter(s => s.value !== null);
  const average = rated.length ? round(rated.reduce((sum, s) => sum + s.value!, 0) / rated.length) : null;
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: (t: PastTry) => api.delete<void>('/practice/history', tryIds(t)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['practice-history'] }),
  });
  const tabClass = (on: boolean) => cn('border-b-2 pb-1.5 text-sm font-bold transition-colors', on ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground');

  return (
    <section aria-labelledby="my-score-tab" className="space-y-3 border-t border-border pt-3">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-1">
        <div role="tablist" className="flex items-end gap-5">
          <button type="button" role="tab" id="my-score-tab" aria-selected={tab === 'mine'} className={tabClass(tab === 'mine')} onClick={() => setTab('mine')}>
            My Score{tries.length > 0 && <span className="ml-1.5 text-xs font-semibold text-muted-foreground">({tries.length})</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'community'} className={tabClass(tab === 'community')} onClick={() => setTab('community')}>
            Community Score
          </button>
        </div>
        {tab === 'community' ? (
          average !== null && (
            <dl className="flex items-center gap-4 pb-1.5 text-xs">
              <Stat label="Average" value={`${average}/${rated[0].outOf}`} />
              <Stat label="Tries" value={String(community.tries.length)} />
            </dl>
          )
        ) : best && (
          <dl className="flex items-center gap-4 pb-1.5 text-xs">
            <Stat label="Best" value={`${best.score}/${best.outOf}`} className={TONE[best.tone].text} />
            <Stat label="Latest" value={`${summaries[0].score}/${summaries[0].outOf}`} className={TONE[summaries[0].tone].text} />
            <Stat label="Tries" value={String(tries.length)} />
          </dl>
        )}
      </div>

      <div className="rounded-xl bg-primary/[0.05] p-3 sm:p-4 dark:bg-primary/[0.06] dark:ring-1 dark:ring-white/5">
        {tab === 'community' ? (
          community.isLoading ? (
            <p className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading community scores…
            </p>
          ) : community.isError ? (
            <p className="py-4 text-center text-sm text-muted-foreground">Community scores could not be loaded.</p>
          ) : community.tries.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 py-5 text-center">
              <Users className="h-5 w-5 text-muted-foreground" aria-hidden />
              <p className="text-sm font-semibold text-foreground">No one else has tried this yet</p>
              <p className="text-xs text-muted-foreground">Other learners' scores and answers will show up here, without their names.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {community.tries.map((t, i) => (
                <ReportRow
                  key={`${t.kind}-${t.id}`}
                  entry={t}
                  summary={communitySummaries[i]}
                  latest={false}
                  learner
                  onOpen={locked(t) ? undefined : () => { setOthersOpen(true); setOpen(t); }}
                />
              ))}
            </ul>
          )
        ) : history.isLoading ? (
          <p className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading your attempts…
          </p>
        ) : history.isError ? (
          <p className="py-4 text-center text-sm text-muted-foreground">Your earlier attempts could not be loaded.</p>
        ) : tries.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 py-5 text-center">
            <History className="h-5 w-5 text-muted-foreground" aria-hidden />
            <p className="text-sm font-semibold text-foreground">No attempts yet</p>
            <p className="text-xs text-muted-foreground">Submit an answer and your score will show up here.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {tries.map((t, i) => (
              <ReportRow
                key={`${t.kind}-${t.id}`}
                entry={t}
                summary={summaries[i]}
                previous={summaries[i + 1]}
                latest={i === 0 && tries.length > 1}
                onOpen={() => { setOthersOpen(false); setOpen(t); }}
                onDelete={() => remove.mutateAsync(t)}
              />
            ))}
          </ul>
        )}
      </div>

      {open && open.kind !== 'sitting' && (
        <OthersAnswer.Provider value={othersOpen}>
        <PracticeResultDialog
          title={`${whose} · ${when(open.at)}`}
          description={othersOpen ? "How another learner's answer was marked, with their recording if they spoke. Their name is never shown." : undefined}
          result={open.kind === 'attempt' ? { attempt: open.attempt, xpAwarded: 0 } : { evaluation: open.evaluation, xpAwarded: 0 }}
          recording={null}
          taskType={taskType}
          open
          onOpenChange={o => !o && setOpen(null)}
        />
        </OthersAnswer.Provider>
      )}
      {open?.kind === 'sitting' && (groups ? (
        <PastPartResult entry={open} groups={groups} title={`${othersOpen ? whose : resultTitle} · ${when(open.at)}`} onClose={() => setOpen(null)} />
      ) : (
        <SittingDialog entry={open} questionIds={questionIds} title={whose} onClose={() => setOpen(null)} />
      ))}
    </section>
  );
}

function Stat({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn('font-bold tabular-nums text-foreground', className)}>{value}</dd>
    </div>
  );
}

/** One try: a score ring, when, the change since the try before, and the way into the full result. A learner's row is someone else's; without onOpen it is locked. */
function ReportRow({ entry, summary: s, previous, latest, learner = false, onOpen, onDelete }: {
  entry: PastTry;
  summary: Summary;
  previous?: Summary;
  latest: boolean;
  learner?: boolean;
  onOpen?: () => void;
  onDelete?: () => Promise<unknown>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);
  const delta = previous && s.value !== null && previous.value !== null && previous.outOf === s.outOf ? round(s.value - previous.value) : null;
  const body = (
    <>
      <MiniRing fraction={s.fraction ?? 0} tone={s.tone}>
        <span className={cn('font-display text-xl font-black leading-none tabular-nums', TONE[s.tone].text)}>{s.score}</span>
        <span className="text-[10px] font-semibold leading-none text-muted-foreground">of {s.outOf}</span>
      </MiniRing>

      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {learner && <span className="text-sm font-semibold text-foreground">A learner ·</span>}
          <span className={cn('text-sm font-semibold', learner ? 'text-muted-foreground' : 'text-foreground')}>{when(entry.at)}</span>
          {latest && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">Latest</span>}
          {delta !== null && delta !== 0 && (
            <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums', delta > 0 ? TONE.good.badge : TONE.poor.badge)}>
              {delta > 0 ? <TrendingUp className="h-3 w-3" aria-hidden /> : <TrendingDown className="h-3 w-3" aria-hidden />}
              {delta > 0 ? '+' : ''}{delta} since last try
            </span>
          )}
        </div>
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {s.breakdown.map(b => <span key={b}>{b}</span>)}
          {learner && !onOpen && (
            <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" aria-hidden /> Try it yourself to see their answer</span>
          )}
        </p>
      </div>
    </>
  );
  const card = 'rounded-2xl border border-border bg-card shadow-sm dark:border-white/10 dark:bg-card';
  if (!onOpen) return <li className={cn(card, 'flex items-center gap-4 p-3.5 sm:gap-5 sm:p-4')}>{body}</li>;

  const confirmDelete = async () => {
    setDeleting(true);
    setFailed(false);
    try {
      await onDelete?.();
    } catch {
      setFailed(true);
      setDeleting(false);
    }
  };
  return (
    <li className={cn(card, 'transition-all hover:border-primary/40 hover:shadow-md dark:hover:border-white/30')}>
      <div className="flex items-center gap-2 pr-3 sm:pr-4">
        <button
          type="button"
          onClick={onOpen}
          className="group flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:gap-5 sm:p-4"
        >
          {body}
          <span className="hidden shrink-0 items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-bold text-foreground dark:border-white/20 dark:bg-white/5 transition-colors group-hover:border-primary/40 group-hover:bg-primary/10 group-hover:text-primary sm:inline-flex">
            View result <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground sm:hidden" aria-hidden />
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Delete your score from ${when(entry.at)}`}
            title="Delete this score"
            className="shrink-0 rounded-xl border border-border p-2 text-muted-foreground transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:border-white/20"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
      {confirming && (
        <div role="alertdialog" aria-label="Confirm delete" className="flex flex-wrap items-center justify-between gap-3 border-t border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 rounded-b-2xl">
          <p className="text-xs text-foreground">
            <span className="font-bold">Delete this score?</span> It is removed from your history and progress for good. This can't be undone.
            {failed && <span className="ml-1 font-semibold text-rose-600">Could not delete; try again.</span>}
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" className="h-8 rounded-lg px-3 text-xs font-bold" disabled={deleting} onClick={() => setConfirming(false)}>Cancel</Button>
            <Button variant="destructive" size="sm" className="h-8 rounded-lg px-3 text-xs font-bold" disabled={deleting} onClick={confirmDelete} autoFocus>
              {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Trash2 className="h-3.5 w-3.5" aria-hidden />} Delete
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

function MiniRing({ fraction, tone, children }: { fraction: number; tone: Tone; children: ReactNode }) {
  const radius = 28;
  const length = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, fraction));
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="5" className="stroke-muted dark:stroke-white/10" />
        {clamped > 0 && (
          <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="5" strokeLinecap="round" stroke="currentColor" className={TONE[tone].ring} strokeDasharray={`${clamped * length} ${length}`} />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">{children}</div>
    </div>
  );
}

interface Summary {
  score: string;
  /** The score as a number, for the change since the last try; null when not rated. */
  value: number | null;
  outOf: number;
  fraction: number | null;
  tone: Tone;
  breakdown: string[];
}

export function summarise(entry: PastTry, questions?: Question[], reviews: Record<string, Question> = {}): Summary {
  if (entry.kind === 'evaluation') {
    const e = entry.evaluation;
    const scale = SCALE[e.exam] ?? SCALE.PTE;
    const score = e.estimatedScore;
    const criteria = e.criteria ?? [];
    // French, as its result card shows it: the TCF mark (the four /5 marks added, out of 20), NCLC under it.
    // A TEF task shows the NCLC level and IRCC's TEF score range for it instead.
    const tef = e.exam === 'FRENCH' && score !== null ? tefScoreRange(e.questionId, score) : undefined;
    if (tef && score !== null) {
      return { score: String(score), value: score, outOf: 10, fraction: score / 10, tone: toneFor(score / 10), breakdown: [`NCLC level · est. TEF ${tef} / 450`] };
    }
    if (e.exam === 'FRENCH' && score !== null && criteria.length > 0) {
      const mark = criteria.reduce((sum, c) => sum + c.score, 0);
      return { score: String(mark), value: mark, outOf: 20, fraction: mark / 20, tone: toneFor(mark / 20), breakdown: [`TCF mark · NCLC ${score}`] };
    }
    const fraction = score === null ? null : (score - scale.min) / (scale.max - scale.min);
    return {
      score: score === null ? '—' : String(score),
      value: score,
      outOf: scale.max,
      fraction,
      tone: toneFor(fraction),
      breakdown: [score === null ? 'Not rated' : scale.label],
    };
  }
  // Each score as its full result shows it: PTE /90 and IELTS /9, other exams in raw marks.
  const on = (fraction: number | null, raw: { score: number; max: number }, scaled: { score: number; max: number } | null, breakdown: string[]): Summary => {
    const shown = scaled ?? { score: round(raw.score), max: round(raw.max) };
    return { score: String(shown.score), value: shown.score, outOf: shown.max, fraction, tone: toneFor(fraction), breakdown };
  };
  if (entry.kind === 'attempt') {
    const a = entry.attempt;
    const fraction = a.maxScore > 0 ? a.score / a.maxScore : a.isCorrect ? 1 : 0;
    return on(fraction, { score: a.score, max: a.maxScore }, onExamScale(a.exam, fraction), [verdict(a), `${a.accuracyPercentage}% accuracy`]);
  }
  const accuracy = (fraction: number | null) => `${Math.round((fraction ?? 0) * 100)}% accuracy`;
  if (questions) {
    // A part: its marks, counted as its result card counts them.
    const marked = Object.fromEntries(entry.attempts.map(a => [a.questionId, { attempt: a, review: reviews[a.questionId] }]));
    const { correct, total, scaled } = partMarks(questions, marked);
    const fraction = total ? correct / total : null;
    return on(fraction, { score: correct, max: total }, scaled, [`${correct} of ${total} marks`, accuracy(fraction)]);
  }
  // A set: questions right of those dealt, as its live score counts them.
  const right = entry.attempts.filter(a => a.isCorrect).length;
  const total = Math.max(entry.attempts.length, entry.total ?? 0);
  const fraction = total ? right / total : null;
  // EPS-TOPIK and JLPT sets have no part scale: raw, as live.
  return on(fraction, { score: right, max: total }, null, [`${right} of ${total} questions right`, accuracy(fraction)]);
}

/** A part or passage reopened from My Score: the very card its live result showed, keys loaded as the single result's are. */
function PastPartResult({ entry, groups, title, onClose }: { entry: Extract<PastTry, { kind: 'sitting' }>; groups: ResultGroup[]; title: string; onClose: () => void }) {
  const { reviews, loading } = useReviews(entry.attempts.map(a => a.questionId));
  if (loading) return null;
  const questions = new Map(groups.flatMap(group => group.questions).map(q => [q.id, q]));
  const answers: Record<string, AnswerSubmission> = {};
  const marked: Record<string, MarkedAnswer> = {};
  for (const a of entry.attempts) {
    const question = questions.get(a.questionId);
    if (!question) continue;
    answers[a.questionId] = submissionFromDisplay(question, a.userResponse);
    marked[a.questionId] = { attempt: a, review: reviews[a.questionId] ?? question };
  }
  return <ListeningPartResult open onOpenChange={o => !o && onClose()} title={title} groups={groups} answers={answers} marked={marked} />;
}

/**
 * A sitting opened where its part's questions are not on screen (Practice history):
 * the same card, its groups rebuilt from the reviews, one a run of a task type, in the
 * order the answers were sent (the order on the page).
 * shortcut: a reading question left blank sent no attempt, so it is missing here; pass the passage's questions to count it.
 */
export function PastSittingResult({ attempts, title, onClose }: { attempts: PracticeAttempt[]; title: string; onClose: () => void }) {
  const { reviews, loading } = useReviews(attempts.map(a => a.questionId));
  if (loading) return null;
  const groups: ResultGroup[] = [];
  for (const a of attempts) {
    const q = reviews[a.questionId];
    if (!q) continue;
    const last = groups[groups.length - 1];
    if (last?.typeId === q.typeId) last.questions.push(q);
    else groups.push({ id: q.id, heading: q.typeName, typeId: q.typeId, firstNumber: last ? last.firstNumber + last.questions.length : 1, questions: [q] });
  }
  if (groups.length === 0) return null;
  const at = attempts[attempts.length - 1].createdAt;
  return <PastPartResult entry={{ kind: 'sitting', id: attempts[0].id, at, attempts }} groups={groups} title={`${title} · ${when(at)}`} onClose={onClose} />;
}

/** An EPS-TOPIK or JLPT set opened from Practice history: the same card My Score opens for it. */
export function PastSetResult({ attempts, title, onClose }: { attempts: PracticeAttempt[]; title: string; onClose: () => void }) {
  const at = attempts[attempts.length - 1].createdAt;
  return <SittingDialog entry={{ kind: 'sitting', id: attempts[0].id, at, attempts }} questionIds={attempts.map(a => a.questionId)} title={title} onClose={onClose} />;
}

/**
 * A sitting (a reading passage, a listening part): one result, not a card per
 * question. The score on a ring, then a row for each question with the learner's
 * answer, right or wrong. No answer key: history never carries one.
 */
function SittingDialog({ entry, questionIds, title, onClose }: { entry: Extract<PastTry, { kind: 'sitting' }>; questionIds: string[]; title: string; onClose: () => void }) {
  const right = entry.attempts.filter(a => a.isCorrect).length;
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent band className="max-h-[90vh] max-w-3xl gap-5 overflow-y-auto">
        <div className={cn('space-y-1', dialogBand)}>
          <DialogTitle className="text-lg font-semibold">{title} · {when(entry.at)}</DialogTitle>
          <DialogDescription className="text-sm">How the questions you answered in this sitting were marked.</DialogDescription>
        </div>
        <div className="rounded-2xl border border-border p-4">
          <SetResultSummary right={right} wrong={entry.attempts.length - right} total={Math.max(entry.attempts.length, entry.total ?? 0)} />
        </div>
        <ol className="divide-y divide-border rounded-2xl border border-border">
          {entry.attempts.map((a: PracticeAttempt, i: number) => (
            <li key={a.id} className="flex items-start gap-3 px-4 py-3 text-sm">
              {a.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label="Correct" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-label="Wrong" />
              )}
              <span className="w-6 shrink-0 font-bold tabular-nums text-foreground">{entry.total ? questionIds.indexOf(a.questionId) + 1 : i + 1}</span>
              <span className="min-w-0 flex-1 space-y-0.5">
                {a.prompt && <span className="block text-foreground line-clamp-2">{a.prompt.replace(/_{2,}|\[\[b?\d+\]\]/g, '_____')}</span>}
                <span className="block text-xs text-muted-foreground">
                  Your answer: <span className={cn('font-semibold', a.isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400')}>{shown(a.userResponse)}</span>
                </span>
              </span>
            </li>
          ))}
        </ol>
        {(entry.total ?? 0) > entry.attempts.length && (
          <p className="text-xs text-muted-foreground">{entry.total! - entry.attempts.length} not answered</p>
        )}
        <div className="flex justify-end ml-2 border-t border-border pt-4">
          <Button variant="ghost" className="h-10 rounded-xl px-5 text-xs font-bold" onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const verdict = (a: PracticeAttempt) => (a.isCorrect ? 'Correct' : a.score > 0 ? 'Partly right' : 'Not quite');
/** An answer as the learner saw it: NOT_GIVEN as "Not given", nothing as "Not answered". */
const shown = (response?: string) => {
  const r = (response ?? '').trim();
  if (!r) return 'Not answered';
  return /^[A-Z_]{2,}$/.test(r) ? r.replace(/_/g, ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase()) : r;
};
/** A community try whose answer stays hidden until the learner has tried the question. */
const locked = (t: PastTry) => {
  const parts = (t.kind === 'evaluation' ? [t.evaluation] : t.kind === 'attempt' ? [t.attempt] : t.attempts) as { locked?: boolean }[];
  return parts.some(p => p.locked);
};
const round = (n: number) => Math.round(n * 100) / 100;
/** "Today, 8:10 PM", "Yesterday, 4:59 PM", or the full date for anything older. */
const when = (at: string) => {
  const d = new Date(at);
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const days = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86_400_000);
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return d.toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
