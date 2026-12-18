import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Headphones, Mic, PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { CEFR_LEVELS, FRENCH_LEVEL_CHECK_ID, FRENCH_LEVELS, Mock, MockAttempt, MockSubmitOutcome, SkillType } from '@/lib/types';
import { DEFAULT_NCLC_TARGET, nclcLabel, reachesNclc } from '@/lib/nclc';

/** Each skill keeps its own colour across the report. */
const SKILLS: { skill: SkillType; en: string; icon: typeof BookOpen; tint: string; bar: string }[] = [
  { skill: 'reading', en: 'Reading', icon: BookOpen, tint: 'bg-blue-500/10 text-blue-600 dark:text-blue-400', bar: 'bg-blue-500' },
  { skill: 'listening', en: 'Listening', icon: Headphones, tint: 'bg-violet-500/10 text-violet-600 dark:text-violet-400', bar: 'bg-violet-500' },
  { skill: 'writing', en: 'Writing', icon: PenLine, tint: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
  { skill: 'speaking', en: 'Speaking', icon: Mic, tint: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
];
const STEPS = CEFR_LEVELS.slice(1);
const NAMES: Record<string, string> = {
  'Pre-A1': 'Starting out', A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Mastery',
};
const reachedOf = (level?: string) => CEFR_LEVELS.indexOf(level as (typeof CEFR_LEVELS)[number]);

/** The level as six cells, A1 to C2, filled up to it. */
function Scale({ level, bar }: { level?: string; bar: string }) {
  const reached = reachedOf(level);
  return (
    <div className="grid grid-cols-6 gap-1" aria-hidden>
      {STEPS.map((step, i) => (
        <span key={step} className={`h-3 rounded-full ${i < reached ? bar : 'bg-muted'}`} />
      ))}
    </div>
  );
}

/**
 * The report of the free French level check or a TCF / TEF mock: a CEFR level for
 * each skill the paper has, laid out as a test centre's score report. A report
 * opened later has no AI comments.
 */
export default function FrenchLevelReport({ attempt, mock, outcome, onBack }: { attempt: MockAttempt; mock?: Mock; outcome?: MockSubmitOutcome; onBack: () => void }) {
  const { user } = useApp();
  const levelCheck = attempt.mockId === FRENCH_LEVEL_CHECK_ID;
  const skills = SKILLS.filter(s => !mock || mock.sections.some(section => section.skill === s.skill));
  const result = outcome?.frenchLevel;
  const levelOf = (skill: SkillType) =>
    result ? result.skills[skill] : attempt.skillScores[skill] != null ? CEFR_LEVELS[attempt.skillScores[skill]!] : undefined;
  const overall = result?.overall ?? CEFR_LEVELS[Math.round(attempt.userScore)] ?? 'Pre-A1';
  const plan = FRENCH_LEVELS.find(l => l.id === (result?.frenchLevel ?? (attempt.userScore >= 5 ? 'advanced' : attempt.userScore >= 3 ? 'intermediate' : 'beginner')));
  const date = new Date(attempt.completedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const comments = skills.filter(s => result?.feedback?.[s.skill]?.summary);
  const reached = reachedOf(overall);
  const target = user?.targetScore ?? DEFAULT_NCLC_TARGET;
  const rated = skills.filter(s => levelOf(s.skill));
  const atTarget = rated.filter(s => reachesNclc(levelOf(s.skill), target)).length;

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-3 py-4 sm:px-6 sm:py-6 pb-12 sm:px-6">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 gap-1.5 font-bold text-xs">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to mocks
      </Button>

      <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl sm:rounded-3xl shadow-primary/5">
        <header className="relative overflow-clip bg-gradient-to-br from-[color:var(--brand-from,#2a56cf)] via-primary to-[color:var(--brand-to,#132e7d)] px-5 pb-7 pt-5 text-white sm:pb-8 sm:pt-6 dark:from-blue-900 dark:via-blue-950 dark:to-slate-950 sm:px-10">
          <span aria-hidden className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border-[32px] border-white/10" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">Score report</p>
              <h1 className="font-display text-xl font-black sm:text-3xl">{levelCheck ? 'TCF Canada · Level check' : mock?.title ?? 'Mock test'}</h1>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-1 text-xs sm:text-right sm:text-sm">
              <dt className="text-white/60">Candidate</dt>
              <dd className="font-semibold">{user?.name ?? '—'}</dd>
              <dt className="text-white/60">Date</dt>
              <dd className="font-semibold">{date}</dd>
              <dt className="text-white/60">Ref.</dt>
              <dd className="font-mono font-semibold">{attempt.id.slice(0, 8).toUpperCase()}</dd>
            </dl>
          </div>

          <div className="relative mt-6 flex flex-wrap items-center gap-5 sm:mt-8 sm:gap-7">
            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl sm:h-36 sm:w-36 sm:rounded-3xl bg-white text-primary shadow-lg">
              <span className="font-display text-4xl font-black leading-none sm:text-6xl">{overall}</span>
              <span className="mt-1.5 text-[10px] font-bold uppercase tracking-widest sm:mt-2 sm:text-xs text-primary/60">Overall</span>
            </div>
            <div className="min-w-[12rem] flex-1 space-y-3 sm:space-y-4">
              <div>
                <p className="font-display text-2xl font-black leading-tight sm:text-4xl">{NAMES[overall]}</p>
                {rated.length > 0 && (
                  <p className="mt-1 text-sm font-semibold text-white/80">
                    ≈ {nclcLabel(overall)} · NCLC {target} reached in {atTarget} of {rated.length} {rated.length === 1 ? 'skill' : 'skills'}
                  </p>
                )}
              </div>
              <div className="max-w-md">
                <div className="grid grid-cols-6 gap-1">
                  {STEPS.map((step, i) => (
                    <span key={step} className={`h-2.5 rounded-full ${i < reached ? 'bg-white' : 'bg-white/20'}`} />
                  ))}
                </div>
                <div className="mt-1.5 grid grid-cols-6 text-center text-xs font-bold">
                  {STEPS.map(step => <span key={step} className={step === overall ? 'text-white' : 'text-white/50'}>{step}</span>)}
                </div>
              </div>
            </div>
          </div>
        </header>

        <table className="w-full text-base">
          <thead>
            <tr className="border-b border-border text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3 font-bold sm:px-10 sm:py-4">Section</th>
              <th className="hidden w-56 px-2 py-4 md:table-cell lg:w-72">
                <div className="grid grid-cols-6 text-center font-bold">{STEPS.map(s => <span key={s}>{s}</span>)}</div>
              </th>
              <th className="w-24 px-4 py-3 text-right font-bold sm:w-32 sm:px-10 sm:py-4">Level</th>
            </tr>
          </thead>
          <tbody>
            {skills.map(({ skill, en, icon: Icon, tint, bar }) => {
              const level = levelOf(skill);
              return (
                <tr key={skill} className="border-b border-border last:border-0">
                  <td className="px-4 py-4 sm:px-10 sm:py-6">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${tint}`}>
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                      </span>
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className="text-base font-bold text-foreground sm:text-lg">{en}</p>
                        <div className="mt-2.5 md:hidden"><Scale level={level} bar={bar} /></div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-2 py-6 md:table-cell"><Scale level={level} bar={bar} /></td>
                  <td className="px-4 py-4 text-right align-middle sm:px-10 sm:py-6">
                    {level ? (
                      <div className="inline-flex flex-col items-end gap-1">
                        <span className={`inline-flex min-w-[3.5rem] justify-center rounded-xl px-2.5 py-1 font-display text-xl font-black sm:min-w-[4.5rem] sm:px-3 sm:py-1.5 sm:text-2xl ${tint}`}>{level}</span>
                        <span className={`whitespace-nowrap text-xs font-bold ${reachesNclc(level, target) ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}`}>
                          {nclcLabel(level)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-semibold text-muted-foreground">Not rated</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {comments.length > 0 && (
          <details className="border-t border-border px-4 py-4 text-base sm:px-10">
            <summary className="cursor-pointer select-none text-sm font-bold text-primary">Examiner's comments</summary>
            <dl className="mt-3 space-y-3">
              {comments.map(({ skill, en }) => {
                const feedback = result!.feedback![skill]!;
                return (
                  <div key={skill}>
                    <dt className="text-sm font-bold text-foreground">{en}</dt>
                    <dd className="text-sm leading-relaxed text-muted-foreground">
                      {feedback.summary}
                      {feedback.tips.length > 0 && (
                        <ul className="mt-1 list-disc pl-4">{feedback.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </details>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-4 text-sm text-muted-foreground sm:px-10 sm:py-5">
          <span>
            {levelCheck && plan && <>Course set to <span className="font-semibold text-foreground">{plan.label} ({plan.cefr})</span> · </>}
            CEFR levels and estimated NCLC, not an official {mock?.id.startsWith('mock-tef-') ? 'TEF' : 'TCF'} score
          </span>
          <Button asChild size="sm" className="h-10 rounded-full px-5 font-bold text-sm">
            <Link to="/dashboard">Go to Home</Link>
          </Button>
        </footer>
      </article>
    </div>
  );
}
