import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, Award, BookOpen, CheckCircle2, Clock, Headphones, ListChecks, RotateCcw, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/ui/card';
import { ScoreRing, TONE, toneFor } from '@/components/practice/ResultParts';
import { EXAM_LABELS, EXAM_MAX_SCORE, MOCK_SCALES, MockAttempt, MockSubmitOutcome, isCdsSchemaExam } from '@/lib/types';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import MockAnswerReview from '@/components/mocks/MockAnswerReview';
import IeltsTestReport from '@/components/mocks/ielts/IeltsTestReport';
import CdsTestReport from '@/cds/CdsTestReport';

interface ScoreReportProps {
  attempt: MockAttempt;
  /**
   * Only present right after submitting. Reviewing an old attempt from the
   * reports list has no outcome, so the XP line and the "what wasn't graded"
   * note are hidden.
   */
  outcome?: MockSubmitOutcome;
  onBack: () => void;
  /** Starts a fresh attempt through the mock's normal start. */
  onRedo?: () => void;
}

/** The scorecard shown after finishing a mock, and when reviewing an old one. */
export default function ScoreReport({ attempt, outcome, onBack, onRedo }: ScoreReportProps) {
  const { user } = useApp();
  const [reviewing, setReviewing] = useState(false);
  // JFT-Basic's score card adds its four sections, counted from the same answers as the review.
  const isJFT = attempt.examVersionId === 'jft-basic-2026-01';
  const { data: review } = useQuery({
    queryKey: ['mock-review', attempt.id],
    queryFn: () => api.get<{ items: { section: string; isCorrect: boolean }[] }>(`/mocks/attempts/${attempt.id}/review`),
    enabled: isJFT,
    retry: false,
  });
  // IELTS gets its Test Report Form and the question-by-question review.
  if (attempt.exam === 'IELTS') {
    return <IeltsTestReport attemptId={attempt.id} xpAwarded={outcome?.xpAwarded} onBack={onBack} onRedo={onRedo} />;
  }
  // CDS has its net marks after negative marking, and every answer.
  if (isCdsSchemaExam(attempt.exam)) {
    return <CdsTestReport attemptId={attempt.id} onBack={onBack} onRedo={onRedo} />;
  }
  const skillScores = Object.entries(attempt.skillScores ?? {});
  // An SSW skill test or JFT-Basic is a JLPT learner's paper on its own scale, with one pass mark.
  const ssw = MOCK_SCALES[attempt.examVersionId];
  const isJLPT = attempt.exam === 'JLPT' && !ssw;
  const jlptPassOverall = attempt.examVersionId === 'jlpt-n4-2026-01' ? 90 : 80;
  const jlptReading = attempt.skillScores?.reading ?? 0;
  const jlptListening = attempt.skillScores?.listening ?? 0;
  const n4 = attempt.examVersionId === 'jlpt-n4-2026-01';
  const testName = user?.natTest ? `NAT-TEST ${n4 ? '4Q' : '5Q'}` : `JLPT ${n4 ? 'N4' : 'N5'}`;
  const jlptPassed =
    isJLPT &&
    Math.round(attempt.userScore) >= jlptPassOverall &&
    Math.round(jlptReading) >= 38 &&
    Math.round(jlptListening) >= 19;

  const name = ssw ? ssw.name : isJLPT ? testName : EXAM_LABELS[attempt.exam];
  const score = Math.round(attempt.userScore);
  const max = ssw ? ssw.max : EXAM_MAX_SCORE[attempt.exam];
  const fraction = score / max;
  const hasPassMark = isJLPT || Boolean(ssw);
  const passed = ssw ? score >= ssw.pass : jlptPassed;
  // Pass or fail colours a JLPT or SSW score; the others by how much of the scale it is.
  const tone = hasPassMark ? (passed ? 'good' : 'poor') : toneFor(fraction);
  const accuracy = attempt.totalQuestions > 0 ? Math.round((attempt.totalCorrect / attempt.totalQuestions) * 100) : null;
  const minutes = Math.round(attempt.durationSeconds / 60);
  // A fixed paper, whose answers are kept with the attempt.
  const canReview = attempt.exam === 'JLPT' || attempt.exam === 'EPS_TOPIK';

  const jftSections = [...new Set((review?.items ?? []).map(item => item.section))].map(name => {
    const inSection = review!.items.filter(item => item.section === name);
    return { skill: name, label: name, score: inSection.filter(item => item.isCorrect).length, max: inSection.length, min: null, icon: /listening/i.test(name) ? Headphones : BookOpen };
  });
  const sections = isJFT ? jftSections : ssw ? [] : [...skillScores].sort(([a], [b]) => b.localeCompare(a)).map(([skill, value]) => ({
    skill,
    label: isJLPT && skill === 'reading' ? 'Knowledge & Reading' : skill.charAt(0).toUpperCase() + skill.slice(1),
    score: Math.round(value),
    max: isJLPT ? (skill === 'reading' ? 120 : 60) : max,
    // Each JLPT section has its own minimum, whatever the total.
    min: isJLPT ? (skill === 'reading' ? 38 : 19) : null,
    icon: skill === 'listening' ? Headphones : BookOpen,
  }));

  return (
    <div className="mx-4 my-6 space-y-5 sm:mx-6 lg:mx-8">
      <Card className="overflow-hidden p-0">
        <div className="flex flex-col gap-4 bg-gradient-to-r from-primary to-primary/75 px-5 py-4 text-white sm:px-7 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:flex">
              <Award className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold leading-tight sm:text-2xl">Score Report</h2>
              <p className="text-xs text-white/80">
                {name} · {new Date(attempt.completedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
              </p>
            </div>
          </div>
          {/* Long SSW test names wrap beside the buttons, so the buttons go under the title until lg. */}
          <div className="flex flex-wrap gap-2 lg:shrink-0">
            {canReview && (
              <Button size="sm" aria-pressed={reviewing} onClick={() => setReviewing(r => !r)} className="gap-1.5 bg-white font-bold text-blue-900 hover:bg-white/90">
                <ListChecks className="h-3.5 w-3.5" />
                <span>{reviewing ? 'Hide answers' : 'Review answers'}</span>
              </Button>
            )}
            {onRedo && (
              <Button size="sm" variant="ghost" onClick={onRedo} className="gap-1.5 bg-white/15 font-bold text-white hover:bg-white/25 hover:text-white">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Redo</span>
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={onBack} className="gap-1.5 bg-white/15 font-bold text-white hover:bg-white/25 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back<span className="hidden sm:inline"> to Mock Center</span></span>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-8">
          <div className="flex items-center gap-5">
            <ScoreRing fraction={fraction} tone={tone} className="h-32 w-32">
              <span className="font-display text-4xl font-black leading-none tabular-nums text-foreground">{score}</span>
              <span className="mt-1 text-xs font-semibold text-muted-foreground">of {max}</span>
            </ScoreRing>
            <div className="min-w-0 space-y-1.5">
              {hasPassMark && (
                <span className={cn('inline-block rounded-full px-3 py-1 text-sm font-bold', TONE[tone].badge)}>{passed ? 'Pass' : 'Below pass'}</span>
              )}
              {hasPassMark && <p className="text-sm text-foreground">Pass mark {ssw ? ssw.pass : jlptPassOverall} of {max}</p>}
              <p className="text-xs text-muted-foreground">Practice estimate</p>
              {outcome && <p className="text-xs font-semibold text-primary">+{outcome.xpAwarded} XP awarded</p>}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {/* A writing paper is rated, not counted, so it has no correct-answer tally. */}
            {accuracy !== null && <Fact icon={CheckCircle2} label="Correct" value={String(attempt.totalCorrect)} unit={`of ${attempt.totalQuestions}`} />}
            {accuracy !== null && <Fact icon={Target} label="Accuracy" value={`${accuracy}%`} />}
            <Fact icon={Clock} label="Time" value={minutes < 1 ? '<1' : String(minutes)} unit="min" />
          </dl>
        </div>

        {sections.length > 0 && (
          <div className="grid gap-3 border-t border-border px-5 py-5 sm:grid-cols-2 sm:px-7">
            {sections.map(({ skill, label, score: value, max: top, min, icon: Icon }) => {
              const sectionTone = min !== null ? (value >= min ? 'good' : 'poor') : toneFor(value / top);
              return (
                <div key={skill} className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" aria-hidden /></span>
                    <p className="min-w-0 flex-1 text-sm font-semibold text-foreground">{label}</p>
                    <p className="font-display text-xl font-black tabular-nums text-foreground">
                      {value}<span className="text-xs font-medium text-muted-foreground"> / {top}</span>
                    </p>
                  </div>
                  <div className="relative mt-3 h-2 rounded-full bg-muted">
                    <div className={cn('h-full rounded-full', TONE[sectionTone].bar)} style={{ width: `${Math.min(100, (value / top) * 100)}%` }} />
                    {min !== null && <span className="absolute -top-1 h-4 w-0.5 rounded bg-foreground/60" style={{ left: `${(min / top) * 100}%` }} aria-hidden />}
                  </div>
                  {min !== null && (
                    <p className={cn('mt-2 text-xs', TONE[sectionTone].text)}>{value >= min ? `Above the ${min} needed to pass` : `Needs ${min} to pass`}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* The API is explicit about what the score does and does not cover. */}
        {outcome && outcome.ungradedQuestions > 0 && (
          <div className="mx-5 mb-5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-[11px] font-medium text-amber-700 sm:mx-7 dark:text-amber-400">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              This score covers {outcome.scoredQuestions} auto-graded question
              {outcome.scoredQuestions === 1 ? '' : 's'}. {outcome.ungradedQuestions} speaking/writing question
              {outcome.ungradedQuestions === 1 ? ' was' : 's were'} left out rather than guessed at.
              Confidence: {outcome.scoreConfidence}.
            </span>
          </div>
        )}
      </Card>

      {reviewing && <MockAnswerReview attemptId={attempt.id} />}
    </div>
  );
}

function Fact({ icon: Icon, label, value, unit }: { icon: typeof Clock; label: string; value: string; unit?: string }) {
  return (
    <div className="flex flex-col justify-center gap-1 rounded-xl border border-border bg-muted/20 p-3 sm:p-4">
      <dt className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Icon className="hidden h-3.5 w-3.5 shrink-0 text-primary sm:block" aria-hidden /> {label}
      </dt>
      <dd className="font-display text-2xl font-black leading-none tabular-nums text-foreground sm:text-3xl">
        {value} {unit && <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">{unit}</span>}
      </dd>
    </div>
  );
}
