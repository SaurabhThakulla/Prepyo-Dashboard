import React, { useEffect, useState } from 'react';
import { ClipboardList, LineChart, Loader2 } from 'lucide-react';
import { errorMessage } from '@/lib/api';
import { EXAM_LABELS, EXAM_MAX_SCORE } from '@/lib/types';
import { ExamCode, fetchStudentProgress, LearnerBase, StudentProgress } from './api';

/** A score on its exam's own scale: 6.5 / 9, 72 / 90. */
export function scoreOutOf(exam: ExamCode, score: number): string {
  const rounded = Math.round(score * 10) / 10;
  return `${rounded} / ${EXAM_MAX_SCORE[exam] ?? 100}`;
}

const shortDay = (value: string) => new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });

// The chart shows this many of the latest mocks, so the bars stay readable; the list shows the newest few.
const CHART_MOCKS = 12;
const LIST_MOCKS = 5;

type Mock = StudentProgress['mocks'][number];

/** Latest, best and target at a glance, the scores on the exam's scale with the target line, and the newest mocks by name. */
function MockScores({ mocks, exam, target, max }: { mocks: Mock[]; exam: ExamCode; target: number | null; max: number }) {
  const latest = mocks[mocks.length - 1];
  const best = Math.max(...mocks.map(m => m.score));
  const shown = mocks.slice(-CHART_MOCKS);
  const pct = (score: number) => `${Math.min(100, Math.max(0, (score / max) * 100))}%`;
  // Green when it reaches the target, amber when not; the brand colour when there is no target.
  const barColor = (score: number) => (target === null ? 'bg-primary' : score >= target ? 'bg-emerald-500' : 'bg-amber-500');
  const stats = [
    { label: 'Latest', value: scoreOutOf(exam, latest.score), hint: shortDay(latest.at) },
    { label: 'Best', value: scoreOutOf(exam, best) },
    { label: 'Mocks taken', value: String(mocks.length) },
    { label: 'Target', value: target === null ? 'Not set' : scoreOutOf(exam, target) },
  ];

  return (
    <div className="space-y-4 rounded-xl border border-border bg-background p-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(s => (
          <div key={s.label} className="rounded-lg bg-muted/40 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{s.label}</p>
            <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-foreground">{s.value}</p>
            {s.hint && <p className="text-[11px] text-muted-foreground">{s.hint}</p>}
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <div className="flex h-40 w-7 shrink-0 flex-col justify-between text-right text-[10px] tabular-nums text-muted-foreground" aria-hidden>
          <span className="-translate-y-1/2">{max}</span>
          <span>{max / 2}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-40 border-b border-l border-border">
            <div className="absolute inset-x-0 top-0 border-t border-dashed border-border/70" aria-hidden />
            <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-border/70" aria-hidden />
            {target !== null && (
              <div className="absolute inset-x-0 border-t-2 border-dashed border-emerald-500/70" style={{ bottom: pct(target) }} aria-hidden>
                <span className="absolute -top-2.5 right-1 rounded bg-background px-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                  Target {Math.round(target * 10) / 10}
                </span>
              </div>
            )}
            <div className="absolute inset-0 flex items-end justify-center gap-3 px-3" role="list" aria-label="Mock scores, oldest first">
              {shown.map((m, i) => (
                <div key={i} role="listitem" className="flex h-full w-10 flex-col items-center justify-end" title={`${m.title || 'Mock test'} · ${shortDay(m.at)} · ${scoreOutOf(exam, m.score)}`}>
                  <span className="mb-1 text-[11px] font-semibold tabular-nums text-foreground">{Math.round(m.score * 10) / 10}</span>
                  <div className={`w-full rounded-t-md ${barColor(m.score)}`} style={{ height: pct(m.score), minHeight: 4 }} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center gap-3 px-3 pt-1.5" aria-hidden>
            {shown.map((m, i) => (
              <span key={i} className="w-10 text-center text-[10px] text-muted-foreground">{shortDay(m.at)}</span>
            ))}
          </div>
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Recent mocks</p>
        <ul className="divide-y divide-border rounded-lg border border-border">
          {[...mocks].reverse().slice(0, LIST_MOCKS).map((m, i) => (
            <li key={i} className="flex items-center gap-3 px-3 py-2">
              <span className={`h-2 w-2 shrink-0 rounded-full ${barColor(m.score)}`} aria-hidden />
              <span className="min-w-0 flex-1 truncate font-medium text-foreground">{m.title || 'Mock test'}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{shortDay(m.at)}</span>
              <span className="w-16 shrink-0 text-right font-semibold tabular-nums text-foreground">{scoreOutOf(exam, m.score)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** One student's mock scores over time and their practice in each of the last 12 weeks. */
export default function StudentProgressPanel({ id, base }: { id: string; base?: LearnerBase }) {
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    setProgress(null);
    fetchStudentProgress(id, base)
      .then(data => current && (setProgress(data), setError(null)))
      .catch(err => current && setError(errorMessage(err)));
    return () => {
      current = false;
    };
  }, [id, base]);

  if (error) return <p className="text-rose-600 dark:text-rose-400">{error}</p>;
  if (!progress) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;

  // Mocks on the student's current exam; they may have switched exams since older ones.
  const mocks = progress.mocks.filter(mock => mock.exam === progress.exam);
  const max = EXAM_MAX_SCORE[progress.exam] ?? 100;
  const busiestWeek = Math.max(1, ...progress.weeks.map(week => week.answers));
  const first = mocks[0];
  const last = mocks[mocks.length - 1];
  const change = first && last && mocks.length > 1 ? Math.round((last.score - first.score) * 10) / 10 : null;

  // Nothing to chart yet: one friendly card instead of empty charts.
  if (mocks.length === 0 && progress.weeks.every(week => week.answers === 0)) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-10 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LineChart className="h-6 w-6" />
        </span>
        <div>
          <p className="font-display text-base font-semibold text-foreground">No activity yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Charts appear after their first practice or mock test.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display font-semibold text-foreground">Mock scores · {EXAM_LABELS[progress.exam] ?? progress.exam}</p>
          <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
            {change !== null && (
              <span className={change >= 0 ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'font-semibold text-rose-600 dark:text-rose-400'}>
                {change >= 0 ? '+' : ''}
                {change} since first mock
              </span>
            )}
          </div>
        </div>
        {mocks.length === 0 ? (
          <p className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3 py-3 text-muted-foreground">
            <ClipboardList className="h-4 w-4 shrink-0" /> {['CDS', 'NCC'].includes(progress.exam) ? 'Finished papers are listed under Activity' : 'No mock tests yet'}
          </p>
        ) : (
          <MockScores mocks={mocks} exam={progress.exam} target={progress.targetScore} max={max} />
        )}
      </div>

      <div className="space-y-2">
        <p className="font-display font-semibold text-foreground">Practice · last 12 weeks</p>
        <div className="rounded-lg border border-border bg-background p-3">
          <div className="flex items-end gap-1" role="list" aria-label="Practice answers per week, oldest first">
            {progress.weeks.map(week => (
              <div
                key={week.weekStart}
                role="listitem"
                className="flex flex-1 flex-col items-center gap-1"
                title={`Week of ${shortDay(week.weekStart)}: ${week.answers} answers${week.averageAccuracy !== null ? `, ${Math.round(week.averageAccuracy)}% average` : ''}`}
              >
                <span className="text-[10px] tabular-nums text-muted-foreground">{week.answers || ''}</span>
                <div className="flex h-16 w-full items-end">
                  <div
                    className={`w-full rounded-t ${week.answers ? 'bg-emerald-500/80' : 'bg-muted'}`}
                    style={{ height: week.answers ? `${Math.max(6, (week.answers / busiestWeek) * 100)}%` : '3px' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
            <span>{progress.weeks[0] && shortDay(progress.weeks[0].weekStart)}</span>
            <span>This week</span>
          </div>
        </div>
      </div>
    </div>
  );
}
