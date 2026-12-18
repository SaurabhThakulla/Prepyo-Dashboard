import React, { useState } from 'react';
import { Award, BookOpen, Clock, Headphones, Layers, Mic, PenLine, Play, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { CEFR_LEVELS, FRENCH_LEVELS, FrenchLevel, frenchTestLabel, Mock, MockAttempt, SkillType } from '@/lib/types';

interface FrenchMockCatalogProps {
  tabs: React.ReactNode;
  mocks: Mock[];
  attempts: MockAttempt[];
  isLoading: boolean;
  startingMockId?: string | null;
  onStart: (mock: Mock) => void;
  onReview: (attempt: MockAttempt) => void;
}

const SECTION_ICON: Record<string, typeof BookOpen> = { listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic };
/** The level a mock is set at, from its id: mock-tcf-<level>-… (migration 000354). */
const levelOfMock = (mock: Mock) => FRENCH_LEVELS.find(l => mock.id.includes(`-${l.id}-`))?.id;

/**
 * The TCF Canada or TEF Canada mock catalogue: at each level two full mocks and two
 * of each section. The learner's own level opens first.
 */
export default function FrenchMockCatalog({ tabs, mocks, attempts, isLoading, startingMockId, onStart, onReview }: FrenchMockCatalogProps) {
  const { user } = useApp();
  const [level, setLevel] = useState<FrenchLevel>(user?.frenchLevel ?? 'beginner');
  const test = frenchTestLabel(user?.frenchTest);
  const atLevel = mocks.filter(m => !m.isDiagnostic && levelOfMock(m) === level);
  const full = atLevel.filter(m => m.sections.length > 1);
  const sections = atLevel.filter(m => m.sections.length === 1);

  const row = (mock: Mock) => {
    const done = attempts
      .filter(a => a.mockId === mock.id)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    const latest = done[0];
    const Icon = mock.sections.length > 1 ? Layers : SECTION_ICON[mock.sections[0]?.skill as SkillType] ?? BookOpen;
    const tasks = mock.sections.every(s => s.skill === 'writing' || s.skill === 'speaking');
    return (
      <li key={mock.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-foreground">{mock.title}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{mock.totalDurationMinutes} min</span>
            <span>·</span>
            <span>{mock.totalQuestions} {tasks ? 'tasks' : mock.sections.length > 1 ? 'questions and tasks' : 'questions'}</span>
            {latest && <><span>·</span><span className="font-semibold text-foreground">Last: {CEFR_LEVELS[Math.round(latest.userScore)] ?? '—'}</span></>}
          </p>
        </div>
        <div className="flex gap-2">
          {latest && (
            <Button size="sm" variant="outline" className="font-bold text-xs" onClick={() => onReview(latest)}>Review</Button>
          )}
          <Button size="sm" className="gap-1.5 font-bold text-xs" disabled={startingMockId === mock.id} onClick={() => onStart(mock)}>
            {latest ? <RefreshCw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {latest ? 'Retake' : 'Start'}
          </Button>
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
              Full tests and single sections in the official order and timing. Writing and speaking are rated by AI; each skill gets a CEFR level.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Level" className="flex items-center gap-1 rounded-xl border border-border bg-card p-1 shadow-sm">
            {FRENCH_LEVELS.map(l => (
              <button
                key={l.id}
                role="tab"
                aria-selected={level === l.id}
                onClick={() => setLevel(l.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${level === l.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {l.label} <span className="font-medium opacity-75">{l.cefr}</span>
              </button>
            ))}
          </div>
          {tabs}
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading mock tests…</p>
        ) : atLevel.length === 0 ? (
          <p className="text-sm text-muted-foreground">No mock tests at this level yet.</p>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="font-display text-base font-bold text-foreground">Full mock tests</h2>
              <ul className="space-y-2">{full.map(row)}</ul>
            </section>
            <section className="space-y-2">
              <h2 className="font-display text-base font-bold text-foreground">Section tests</h2>
              <ul className="grid gap-2 lg:grid-cols-2">{sections.map(row)}</ul>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
