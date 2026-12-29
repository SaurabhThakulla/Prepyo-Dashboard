import React, { useState } from 'react';
import { Award, Clock, Layers, ListChecks, Play, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { frenchSkill } from '@/components/mocks/frenchSkills';
import { useApp } from '@/context/AppContext';
import { CEFR_LEVELS, FRENCH_LEVELS, FrenchLevel, frenchTestLabel, Mock, MockAttempt } from '@/lib/types';

interface FrenchMockCatalogProps {
  tabs: React.ReactNode;
  mocks: Mock[];
  attempts: MockAttempt[];
  isLoading: boolean;
  startingMockId?: string | null;
  onStart: (mock: Mock) => void;
  onReview: (attempt: MockAttempt) => void;
}

/** The level a mock is set at, from its id: mock-tcf-<level>-… (migration 000354); the others climb from A1 to C2 (000397). */
const levelOfMock = (mock: Mock) => FRENCH_LEVELS.find(l => mock.id.includes(`-${l.id}-`))?.id ?? 'climb';
const LEVELS = [{ id: 'climb' as const, label: 'All levels', cefr: 'A1–C2' }, ...FRENCH_LEVELS];
const KINDS = [['full', 'Full mocks'], ['listening', 'Listening'], ['reading', 'Reading'], ['writing', 'Writing'], ['speaking', 'Speaking']] as const;
const kindOfMock = (mock: Mock) => (mock.sections.length > 1 ? 'full' : mock.sections[0]?.skill);
/** The tabs already say the test and the level, so a card's title leaves them out. */
const shortTitle = (title: string) => title.replace(/^T[CE]F Canada /, '').replace(/ · .*$/, '');

/**
 * The TCF Canada or TEF Canada mock catalogue: full mocks and mocks of each section,
 * one kind at a time, set at one level or climbing from A1 to C2 as the test does.
 * Every paper goes from easier to harder. The learner's own level opens first.
 */
export default function FrenchMockCatalog({ tabs, mocks, attempts, isLoading, startingMockId, onStart, onReview }: FrenchMockCatalogProps) {
  const { user } = useApp();
  const [level, setLevel] = useState<FrenchLevel | 'climb'>(user?.frenchLevel ?? 'beginner');
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>('full');
  const test = frenchTestLabel(user?.frenchTest);
  const listed = mocks.filter(m => !m.isDiagnostic);
  const taken = new Set(attempts.map(a => a.mockId));
  const atLevel = listed.filter(m => levelOfMock(m) === level);
  const shown = atLevel.filter(m => kindOfMock(m) === kind);
  const doneHere = shown.filter(m => taken.has(m.id)).length;
  // The first one not sat yet stands out, so a long list has one clear next step.
  const nextId = shown.find(m => !taken.has(m.id))?.id;

  const card = (mock: Mock) => {
    const latest = attempts
      .filter(a => a.mockId === mock.id)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())[0];
    const full = mock.sections.length > 1;
    const skill = frenchSkill(mock.sections[0]?.skill);
    const Icon = full ? Layers : skill.icon;
    const tasks = mock.sections.every(s => s.skill === 'writing' || s.skill === 'speaking');
    const isNext = mock.id === nextId;
    return (
      <li key={mock.id} className={`flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5 ${isNext ? 'border-primary ring-1 ring-primary' : 'border-border'}`}>
        <div className="flex items-start gap-3">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${full ? 'bg-primary/10 text-primary' : skill.tint}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold leading-snug text-foreground">{shortTitle(mock.title)}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{mock.totalDurationMinutes} min</span>
              <span className="inline-flex items-center gap-1"><ListChecks className="h-3 w-3" />{mock.totalQuestions} {tasks ? 'tasks' : full ? 'questions and tasks' : 'questions'}</span>
            </p>
          </div>
          {latest ? (
            <span className="shrink-0 rounded-lg bg-emerald-500/10 px-2 py-1 text-center text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span className="sr-only">Last result: </span>{CEFR_LEVELS[Math.round(latest.userScore)] ?? '—'}
            </span>
          ) : isNext && (
            <span className="shrink-0 rounded-lg bg-primary/10 px-2 py-1 text-xs font-bold text-primary">Up next</span>
          )}
        </div>
        {full && (
          <ul className="grid grid-cols-4 gap-1.5 max-sm:hidden">
            {mock.sections.map(section => {
              const { en, icon: SectionIcon, tint } = frenchSkill(section.skill);
              return (
                <li key={section.id} className={`flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 ${tint}`}>
                  <SectionIcon className="h-4 w-4" aria-hidden />
                  <span className="text-[11px] font-semibold">{en}</span>
                  <span className="text-[11px] tabular-nums text-muted-foreground">{section.durationMinutes} min</span>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-auto flex gap-2">
          <Button
            variant={isNext ? 'default' : 'outline'}
            className="h-10 flex-1 gap-1.5 rounded-full text-sm font-bold"
            disabled={startingMockId === mock.id}
            aria-label={`${latest ? 'Retake' : 'Start'} ${mock.title}`}
            onClick={() => onStart(mock)}
          >
            {latest ? <RefreshCw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {startingMockId === mock.id ? 'Opening…' : latest ? 'Retake' : 'Start'}
          </Button>
          {latest && (
            <Button variant="outline" className="h-10 flex-1 rounded-full text-sm font-bold" onClick={() => onReview(latest)}>Review</Button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="w-full pb-10">
      <div className="relative flex items-center overflow-hidden bg-gradient-to-r from-primary to-indigo-600 px-4 py-5 text-white sm:min-h-48 sm:px-6 sm:py-10 lg:px-8">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex items-center gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:flex">
            <Award className="h-6 w-6" />
          </span>
          <div className="space-y-1">
            <h1 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">{test} Mock Tests</h1>
            <p className="hidden text-sm text-white/85 sm:block">
              Full tests and single sections, from easy to hardest, in the official order and timing. Writing and speaking are rated by AI; each skill gets a CEFR level.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {tabs && <div className="flex justify-end">{tabs}</div>}

        <div role="tablist" aria-label="Level" className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {LEVELS.map(l => {
            const all = listed.filter(m => levelOfMock(m) === l.id);
            const done = all.filter(m => taken.has(m.id)).length;
            const on = level === l.id;
            return (
              <button
                key={l.id}
                role="tab"
                aria-selected={on}
                onClick={() => setLevel(l.id)}
                className={`rounded-2xl border-2 p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:p-4 ${on ? 'border-primary bg-primary/[0.06]' : 'border-border bg-card hover:border-primary/40'}`}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className={`text-sm font-bold sm:text-base ${on ? 'text-primary' : 'text-foreground'}`}>{l.label}</span>
                  <span className="text-xs font-semibold text-muted-foreground">{l.cefr}</span>
                </span>
                {!isLoading && <span className="mt-1 block text-xs text-muted-foreground">{done} of {all.length} done</span>}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Mock type" className="flex w-full items-center rounded-full sm:w-auto sm:gap-1 border border-border bg-card p-1 shadow-sm">
            {KINDS.map(([id, label]) => {
              const Icon = id === 'full' ? Layers : frenchSkill(id).icon;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={kind === id}
                  onClick={() => setKind(id)}
                  className={`inline-flex flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1.5 py-2 text-[11px] font-bold sm:px-3.5 sm:text-xs transition-colors ${kind === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <Icon className="h-3.5 w-3.5 max-sm:hidden" aria-hidden />
                  {label}
                </button>
              );
            })}
          </div>
          {!isLoading && shown.length > 0 && <p className="text-xs font-semibold text-muted-foreground">{doneHere} of {shown.length} done</p>}
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading mock tests…</p>
        ) : shown.length === 0 ? (
          <p className="text-sm text-muted-foreground">No {kind === 'full' ? 'full' : kind} mocks at this level yet.</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{shown.map(card)}</ul>
        )}
      </div>
    </div>
  );
}
