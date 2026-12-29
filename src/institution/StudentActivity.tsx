import React, { useEffect, useState } from 'react';
import { BookOpen, Check, ChevronDown, ChevronRight, Headphones, Layers, Loader2, Mic, SquarePen, Trophy, X } from 'lucide-react';
import { errorMessage } from '@/lib/api';
import { onExamScale } from '@/components/practice/ResultParts';
import { cdsSetLink } from '@/cds/cdsShared';
import { EXAM_LABELS, type ExamType } from '@/lib/types';
import { fetchStudentActivity, LearnerBase, StudentActivity } from './api';
import StudentAnswerDialog from './StudentAnswerDialog';

type Item = StudentActivity['recent'][number];

/** One line of the activity list: a single answer, a passage or listening part, a submitted set, or a mock. */
export interface Entry {
  key: string;
  kind: 'practice' | 'mock';
  title: string;
  exam: string;
  skill: string;
  task: string;
  at: string;
  /** The answers in it, in the order they were given; one for a single answer or a mock. */
  items: Item[];
  /** A submitted EPS-TOPIK or JLPT set counts questions right; a passage or part adds up its marks. */
  isSet: boolean;
}

const PAGE = 15;
// A passage is checked in one go, so its answers land within moments of each other (as in the student's history).
const SITTING_GAP_MS = 10 * 60_000;

const SKILL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  reading: BookOpen,
  listening: Headphones,
  writing: SquarePen,
  speaking: Mic,
};

const SKILL_TILES: Record<string, string> = {
  reading: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  listening: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  writing: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  speaking: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  mock: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
};

const TONES = {
  good: { bar: 'bg-emerald-500', pill: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20' },
  mid: { bar: 'bg-amber-500', pill: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-amber-500/20' },
  bad: { bar: 'bg-rose-500', pill: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 ring-rose-500/20' },
  none: { bar: 'bg-border', pill: 'bg-muted text-muted-foreground ring-border' },
} as const;

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const ms = (at: string) => Date.parse(at);
const isCdsSet = (it: Item) => it.kind === 'practice' && !it.questionId && (it.exam === 'CDS' || it.exam === 'NCC');

/**
 * Groups answers the way the student's own history does: a reading passage or
 * listening part answered in one sitting is one entry, and so is an EPS-TOPIK or
 * JLPT set (saved by one submit, so its answers share one instant). Newest first.
 */
export function groupActivity(recent: Item[]): Entry[] {
  const entries: Entry[] = [];
  const bySet = new Map<string, Item[]>();
  const bySubmit = new Map<string, Item[]>();
  const single = (it: Item, i: number): Entry => ({
    key: `${it.kind}-${it.at}-${i}`,
    kind: it.kind,
    // A CDS or NCC set comes with its question type's key as the task.
    title: it.title || (isCdsSet(it) ? cdsSetLink(it.task, 1, '').name : it.task) || 'Practice',
    exam: it.exam,
    skill: it.kind === 'mock' ? 'mock' : it.skill,
    task: isCdsSet(it) ? '' : it.task,
    at: it.at,
    items: [it],
    isSet: false,
  });

  recent.forEach((it, i) => {
    if (it.kind === 'practice' && it.setId) bySet.set(it.setId, [...(bySet.get(it.setId) ?? []), it]);
    else if (it.kind === 'practice' && (it.exam === 'EPS_TOPIK' || it.exam === 'JLPT')) bySubmit.set(it.at, [...(bySubmit.get(it.at) ?? []), it]);
    else entries.push(single(it, i));
  });

  const group = (items: Item[], title: string, isSet: boolean): Entry => ({
    key: `${isSet ? 'set' : 'part'}-${items[0].setId ?? ''}-${items[0].at}`,
    kind: 'practice',
    title,
    exam: items[0].exam,
    skill: items[0].skill,
    task: [...new Set(items.map(it => it.task).filter(Boolean))].join(', '),
    at: items[items.length - 1].at,
    items,
    isSet,
  });

  for (const answers of bySet.values()) {
    const oldestFirst = [...answers].sort((a, b) => ms(a.at) - ms(b.at));
    const sittings: Item[][] = [];
    for (const it of oldestFirst) {
      const last = sittings[sittings.length - 1];
      const prev = last?.[last.length - 1];
      const same = prev && ms(it.at) - ms(prev.at) < SITTING_GAP_MS && !last.some(x => x.questionId === it.questionId);
      if (same) last.push(it);
      else sittings.push([it]);
    }
    for (const s of sittings) entries.push(group(s, s[0].setTitle || s[0].title || 'Passage', false));
  }
  for (const answers of bySubmit.values()) {
    // One answer on its own stays its own entry.
    if (answers.length === 1) entries.push(single(answers[0], -1));
    else entries.push(group([...answers].reverse(), `${answers[0].task || 'Practice'} · set of ${answers.length}`, true));
  }
  return entries.sort((a, b) => ms(b.at) - ms(a.at));
}

/** How the entry went: a fraction from 0 to 1 when it was marked, and the text its pill shows. */
export function outcome(e: Entry): { ratio: number | null; text: string; detail?: string } {
  if (e.kind === 'mock') {
    const { score: s, maxScore: max } = e.items[0];
    const marks = (n: number) => Math.round(n * 10) / 10;
    // Only a CDS or NCC paper comes with its full marks; other mocks are on their exam's scale.
    return { ratio: null, text: s === null ? '—' : max ? `${marks(s)}/${marks(max)}` : String(marks(s)) };
  }
  if (e.items.length > 1) {
    const right = e.items.filter(it => it.isCorrect).length;
    const detail = `${right} of ${e.items.length} right`;
    if (e.isSet) return { ratio: right / e.items.length, text: `${right}/${e.items.length}`, detail };
    const score = e.items.reduce((n, it) => n + (it.score ?? 0), 0);
    const max = e.items.reduce((n, it) => n + (it.maxScore ?? 0), 0);
    if (max <= 0) return { ratio: right / e.items.length, text: `${right}/${e.items.length}`, detail };
    return { ratio: score / max, ...onScale(e.exam, score, max), detail };
  }
  const it = e.items[0];
  if (it.score !== null && it.maxScore) return { ratio: it.score / it.maxScore, ...onScale(e.exam, it.score, it.maxScore) };
  if (it.accuracy !== null) return { ratio: it.accuracy / 100, text: `${it.accuracy}%` };
  if (it.isCorrect !== null) return { ratio: it.isCorrect ? 1 : 0, text: it.isCorrect ? 'Correct' : 'Wrong' };
  return { ratio: null, text: '—' };
}

// PTE out of 90 and IELTS out of 9, as the student sees it; other exams keep their marks.
function onScale(exam: string, score: number, max: number) {
  const scaled = onExamScale(exam as ExamType, score / max);
  const round = (n: number) => Math.round(n * 10) / 10;
  return { text: scaled ? `${scaled.score}/${scaled.max}` : `${round(score)}/${round(max)}` };
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function byDay(entries: Entry[]) {
  const today = startOfDay(new Date());
  const days: { label: string; entries: Entry[] }[] = [];
  for (const e of entries) {
    const date = new Date(e.at);
    const diff = Math.round((today - startOfDay(date)) / 86_400_000);
    const label = diff === 0 ? 'Today' : diff === 1 ? 'Yesterday' : date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    const last = days[days.length - 1];
    if (last?.label === label) last.entries.push(e);
    else days.push({ label, entries: [e] });
  }
  return days;
}

const timeOf = (at: string) => new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/** One student's practice by skill over the period, and everything they did in it, grouped as their history shows it. */
export default function StudentActivityPanel({ id, days, period, base }: { id: string; days: number; period: string; base?: LearnerBase }) {
  const [activity, setActivity] = useState<StudentActivity | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE);
  const [opened, setOpened] = useState<Item | null>(null);

  useEffect(() => {
    let current = true;
    setActivity(null);
    setVisible(PAGE);
    fetchStudentActivity(id, days, base)
      .then(data => current && (setActivity(data), setError(null)))
      .catch(err => current && setError(errorMessage(err)));
    return () => {
      current = false;
    };
  }, [id, days, base]);

  const entries = React.useMemo(() => (activity ? groupActivity(activity.recent) : []), [activity]);

  if (error) return <p className="text-rose-600 dark:text-rose-400">{error}</p>;
  if (!activity) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;

  return (
    <div className="space-y-6">

      <section className="space-y-3">
        <h3 className="font-semibold text-foreground">
          Activity <span className="font-normal text-muted-foreground">· {period} · {entries.length} {entries.length === 1 ? 'entry' : 'entries'}</span>
        </h3>
        {entries.length === 0 ? (
          <p className="text-muted-foreground">Nothing in this period.</p>
        ) : (
          <div className="space-y-5">
            {byDay(entries.slice(0, visible)).map(day => (
              <div key={day.label} className="space-y-2">
                <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <span className="shrink-0">{day.label}</span>
                  <span className="h-px flex-1 bg-border/70" aria-hidden="true" />
                </p>
                {day.entries.map(e => <EntryCard key={e.key} entry={e} onOpen={setOpened} />)}
              </div>
            ))}
            {entries.length > visible && (
              <div className="flex flex-col items-center gap-1 pt-1">
                <button
                  type="button"
                  onClick={() => setVisible(v => v + PAGE)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 font-semibold text-foreground hover:border-primary/40 hover:bg-primary/5"
                >
                  Show {Math.min(PAGE, entries.length - visible)} more <ChevronDown className="h-4 w-4" />
                </button>
                <p className="text-xs tabular-nums text-muted-foreground">Showing {visible} of {entries.length}</p>
              </div>
            )}
          </div>
        )}
      </section>
      {opened && <StudentAnswerDialog studentId={id} item={opened} onClose={() => setOpened(null)} base={base} />}
    </div>
  );
}

function tone(ratio: number | null) {
  if (ratio === null) return TONES.none;
  return ratio >= 0.7 ? TONES.good : ratio > 0 ? TONES.mid : TONES.bad;
}

function EntryCard({ entry: e, onOpen }: { entry: Entry; onOpen: (item: Item) => void }) {
  const [open, setOpen] = useState(false);
  const Icon = e.kind === 'mock' ? Trophy : SKILL_ICONS[e.skill] ?? Layers;
  const result = outcome(e);
  const t = tone(result.ratio);
  const many = e.items.length > 1;
  const meta = [
    e.exam && (EXAM_LABELS[e.exam as ExamType] ?? e.exam),
    e.kind === 'mock' ? 'Mock test' : e.skill && capital(e.skill),
    timeOf(e.at),
    many && `${e.items.length} questions`,
  ].filter(Boolean);

  const body = (
    <>
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${t.bar}`} />
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${SKILL_TILES[e.skill] ?? 'bg-muted text-muted-foreground'}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug text-foreground line-clamp-2 break-words">{e.title}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {e.task && e.kind !== 'mock' && (
            <span className="max-w-[16rem] truncate rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium">{e.task}</span>
          )}
          <span>{meta.join(' · ')}</span>
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5">
        <span className={`rounded-lg px-2.5 py-1 font-display text-sm font-bold tabular-nums ring-1 ring-inset ${t.pill}`}>{result.text}</span>
        {result.detail && <span className="text-[11px] tabular-nums text-muted-foreground">{result.detail}</span>}
      </span>
    </>
  );

  const card = 'relative flex w-full items-center gap-3 overflow-hidden rounded-xl border border-border/70 bg-background py-3 pl-4 pr-3 text-left';
  if (!many) {
    const it = e.items[0];
    if (e.kind !== 'practice' || !it.questionId) return <div className={card}>{body}</div>;
    return (
      <button type="button" onClick={() => onOpen(it)} className={`${card} hover:border-primary/40 hover:bg-muted/40`}>
        {body}
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-background">
      <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)} className={`${card} rounded-none border-0 hover:bg-muted/40`}>
        {body}
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ol className="divide-y divide-border/60 border-t border-border/70 bg-muted/20">
          {e.items.map((it, i) => {
            const mark = it.score !== null && it.maxScore ? `${Math.round(it.score * 10) / 10}/${it.maxScore}` : it.accuracy !== null ? `${it.accuracy}%` : null;
            return (
              <li key={i}>
                <button type="button" disabled={!it.questionId} onClick={() => onOpen(it)} className="flex w-full items-center gap-3 px-4 py-2 text-left text-xs hover:bg-muted/60 disabled:hover:bg-transparent">
                <span className="w-5 shrink-0 text-right tabular-nums text-muted-foreground">{i + 1}.</span>
                {it.isCorrect ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Right" />
                ) : (
                  <X className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" aria-label="Wrong" />
                )}
                {/* A passage's questions share its title, so the task type tells them apart. */}
                <span className="min-w-0 flex-1 truncate text-foreground">{it.task || it.title}</span>
                {mark && <span className="w-12 shrink-0 text-right font-semibold tabular-nums text-foreground">{mark}</span>}
                {it.questionId && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
