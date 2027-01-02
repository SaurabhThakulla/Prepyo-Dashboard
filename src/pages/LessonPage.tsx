import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, Heart, Lock, RotateCcw, Star, Target, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { findLesson, lessonHref, type Exercise } from '@/data/learnKorean';
import ProudDanfe from '@/components/learn/ProudDanfe';
import { ChoiceCard, MatchCard, TaskIntroCard, TeachCard } from '@/components/learn/exercises';
import { Nepali, NepaliHelpButton, NepaliHelpProvider } from '@/components/learn/NepaliHelp';
import { useLearnProgress } from '@/lib/hooks/useLearnProgress';
import { useLearnCourse } from '@/lib/learn/course';
import { lessonState, prerequisite, starsFor, unitDoneCount } from '@/lib/learn/progress';
import { buildUnitTest, UNIT_TEST_LIVES } from '@/lib/learn/unitTest';
import { stopSpeech, useLearnVoice } from '@/lib/learn/speech';
import { layoutFor, lengthFor, sceneImage } from '@/lib/learn/world';
import { UNIT_STORY } from '@/data/learnStory';
import { playSfx } from '@/lib/learn/sfx';
import { tellLessonNews } from '@/components/onboarding/tourSteps';

type Phase = 'answer' | 'checked';

/**
 * One lesson, one exercise at a time. A wrong answer goes back into the queue
 * and comes round again at the end, so a lesson is finished only once every
 * question has been answered right.
 */
export default function LessonPage() {
  const { unitId, lessonId } = useParams();
  const course = useLearnCourse();
  const found = findLesson(unitId, lessonId, course.units);
  const { progress } = useLearnProgress();

  if (!found) {
    return (
      <Centered>
        <p className="text-lg font-semibold">That lesson doesn't exist.</p>
        <Button asChild><Link to="/learn">Back to the path</Link></Button>
      </Centered>
    );
  }

  const { unit, lesson, index } = found;
  const needed = prerequisite(unit, index, course.units);
  if (needed && lessonState(progress, unit, index, course.units) === 'locked') {
    const isTest = needed.lesson.test;
    return (
      <Centered>
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted"><Lock className="h-7 w-7 text-muted-foreground" /></div>
        <p className="text-lg font-semibold">{lesson.title} is locked</p>
        <p className="text-sm text-muted-foreground max-w-sm">
          {isTest
            ? `Pass the Unit ${needed.unit.number} test (${needed.unit.title}) first. Each unit opens once the one before it is passed.`
            : `Finish “${needed.lesson.title}” first. Lessons in a unit open one after another.`}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link to="/learn">Back to the path</Link></Button>
          <Button asChild>
            <Link to={lessonHref(needed.unit.id, needed.lesson.id)}>{isTest ? `Go to the Unit ${needed.unit.number} test` : `Go to ${needed.lesson.title}`}</Link>
          </Button>
        </div>
      </Centered>
    );
  }

  // Keyed so moving to the next lesson starts a fresh run.
  return (
    <NepaliHelpProvider>
      <LessonRun key={`${unit.id}/${lesson.id}`} unitId={unit.id} lessonId={lesson.id} />
    </NepaliHelpProvider>
  );
}

function LessonRun({ unitId, lessonId }: { unitId: string; lessonId: string }) {
  const navigate = useNavigate();
  const course = useLearnCourse();
  const { unit, lesson, index } = findLesson(unitId, lessonId, course.units)!;
  const { progress, streak, finishLesson } = useLearnProgress();
  const voice = useLearnVoice(course);

  // A unit test deals fresh questions each attempt; a lesson plays its own exercises.
  const deal = (): Exercise[] => (lesson.test ? buildUnitTest(unit, course.language) : lesson.exercises);
  const [queue, setQueue] = useState<Exercise[]>(deal);
  const [failed, setFailed] = useState(false);
  const [position, setPosition] = useState(0);
  const [phase, setPhase] = useState<Phase>('answer');
  const [selected, setSelected] = useState<number | null>(null);
  const [matchDone, setMatchDone] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [result, setResult] = useState<{ earned: number; firstTime: boolean } | null>(null);

  useEffect(() => stopSpeech, []);

  const exercise = queue[position];
  const total = lesson.test ? queue.length : lesson.exercises.length;
  const livesLeft = UNIT_TEST_LIVES - mistakes;
  // Progress counts first-time exercises passed; re-queued ones do not move it back.
  const done = Math.min(total, position + (phase === 'checked' ? 1 : 0));
  const correct = exercise?.kind === 'choice' && selected === exercise.answer;
  const isChoice = exercise?.kind === 'choice';
  const canCheck = isChoice && phase === 'answer' && selected !== null;
  const canContinue = (!isChoice && (exercise?.kind !== 'match' || matchDone)) || phase === 'checked';
  const next = unit.lessons[index + 1];

  const advance = () => {
    stopSpeech();
    if (lesson.test && livesLeft <= 0) {
      setFailed(true);
      return;
    }
    if (position + 1 >= queue.length) {
      const firstTime = lessonState(progress, unit, index, course.units) !== 'done';
      setResult({ earned: finishLesson(unit.id, lesson.id, mistakes), firstTime });
      tellLessonNews('done');
      return;
    }
    setPosition(p => p + 1);
    setPhase('answer');
    setSelected(null);
    setMatchDone(false);
  };

  const check = () => {
    if (exercise.kind !== 'choice' || selected === null) return;
    setPhase('checked');
    playSfx(selected === exercise.answer ? 'right' : 'wrong');
    tellLessonNews(selected === exercise.answer ? 'right' : 'wrong');
    if (selected !== exercise.answer) {
      setMistakes(m => m + 1);
      // In a lesson a miss comes round again; in a test it only costs a life.
      if (!lesson.test) setQueue(q => [...q, exercise]);
    }
  };

  const restart = () => {
    stopSpeech();
    setQueue(deal());
    setPosition(0);
    setPhase('answer');
    setSelected(null);
    setMistakes(0);
    setFailed(false);
  };

  // Enter checks or moves on, as the button in the footer does, even while an
  // option still has focus; the focused button's own click is held back so
  // one key press is one step.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || result || failed || event.repeat) return;
      // The leave button, and anything outside the lesson, keeps its own Enter.
      const target = event.target as HTMLElement | null;
      if (target !== document.body && !target?.closest('[data-lesson-keys]')) return;
      if (canContinue) {
        event.preventDefault();
        advance();
      } else if (canCheck) {
        event.preventDefault();
        check();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (failed) {
    return (
      <Centered unitId={unit.id}>
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-950">
          <Heart className="h-10 w-10 text-rose-500" />
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Out of lives</h1>
          <p className="text-sm text-muted-foreground">
            {UNIT_TEST_LIVES} mistakes in {lesson.title.toLowerCase()} for {unit.title}. Start again with new questions.
          </p>
        </div>
        <div className="flex w-full max-w-sm flex-col gap-2">
          <Button size="lg" onClick={restart} className="gap-2"><RotateCcw className="h-4 w-4" /> Restart the test</Button>
          <Button size="lg" variant="outline" asChild><Link to={`/learn?unit=${unit.id}`}>Back to the path</Link></Button>
        </div>
      </Centered>
    );
  }

  if (result) {
    // A unit test ends its chapter; the exam tasks have no test, so theirs ends with the last lesson left.
    const chapterDone = lesson.test || (unit.anyOrder && unitDoneCount(progress, unit) === unit.lessons.length);
    const nextUnit = chapterDone ? course.units[course.units.indexOf(unit) + 1] : undefined;
    const nextStage = nextUnit && UNIT_STORY[nextUnit.id].stage;
    return (
      <Finished
        unitId={unit.id}
        title={lesson.title}
        earned={result.earned}
        mistakes={mistakes}
        streak={streak}
        nextHref={next ? lessonHref(unit.id, next.id) : undefined}
        nextTitle={next?.title}
        ending={chapterDone && result.firstTime ? UNIT_STORY[unit.id].ending : undefined}
        newStage={lesson.test && result.firstTime && nextStage !== UNIT_STORY[unit.id].stage ? nextStage : undefined}
        nextChapter={nextUnit && { href: `/learn?unit=${nextUnit.id}`, title: UNIT_STORY[nextUnit.id].title }}
        practiceHref={lesson.practice ? `/practice?skill=${lesson.practice.skill}&type=${lesson.practice.typeKey}` : undefined}
        practiceCode={lesson.practice?.code}
      />
    );
  }

  return (
    <div className="relative isolate flex flex-1 flex-col">
      <UnitBackdrop unitId={unit.id} />
      <header className="sticky top-0 z-10 mb-4 bg-background/95 backdrop-blur border-b border-border/60">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => navigate(`/learn?unit=${unit.id}`)}
            aria-label="Leave lesson"
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
            <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${(done / total) * 100}%` }} />
          </div>
          <span className="text-xs font-bold text-muted-foreground tabular-nums">{done}/{total}</span>
          {lesson.test && (
            <span className="flex items-center gap-1 text-sm font-bold text-rose-500 tabular-nums" aria-label={`${livesLeft} mistakes left`}>
              <Heart className="h-4 w-4 fill-current" /> {livesLeft}
            </span>
          )}
        </div>
      </header>

      <main data-lesson-keys className="mx-auto my-auto w-[calc(100%-1rem)] max-w-2xl rounded-3xl border border-white/50 bg-card/65 p-4 shadow-lg backdrop-blur-md dark:border-white/10 sm:p-6">
        <NepaliHelpButton />
        {voice === 'none' && exercise.kind === 'teach' && (
          <p className="mb-4 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
            This device has no {course.language} voice, so audio is off. Open Prepyo in Chrome or Edge, or add {course.language} in your device's speech settings, to hear the words.
          </p>
        )}
        {exercise.kind === 'teach' && <TeachCard key={position} ex={exercise} voice={voice} />}
        {exercise.kind === 'choice' && (
          <ChoiceCard
            key={position}
            ex={exercise}
            voice={voice}
            selected={selected}
            checked={phase === 'checked'}
            onSelect={setSelected}
          />
        )}
        {exercise.kind === 'match' && (
          <MatchCard
            key={position}
            ex={exercise}
            onDone={wrong => {
              setMistakes(m => m + wrong);
              setMatchDone(true);
              tellLessonNews('right');
            }}
          />
        )}
        {exercise.kind === 'taskIntro' && lesson.practice && (
          <TaskIntroCard ex={exercise} practice={lesson.practice} voice={voice} />
        )}
      </main>

      <footer
        data-lesson-keys
        // Frosted glass over the lesson's scene, not a solid slab; tinted green or red once checked.
        className={`sticky bottom-0 mt-4 border-t backdrop-blur-md ${
          phase === 'checked'
            ? correct
              ? 'border-emerald-300/60 bg-emerald-50/80 dark:border-emerald-800/60 dark:bg-emerald-950/60'
              : 'border-rose-300/60 bg-rose-50/80 dark:border-rose-800/60 dark:bg-rose-950/60'
            : 'border-white/40 bg-white/20 dark:border-white/10 dark:bg-black/25'
        }`}
      >
        <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:flex-row sm:items-center sm:justify-between">
          {/* A wrong answer needs no "Answer:" line, the right tile is already marked green, but keeps its explanation. */}
          {!(phase === 'checked' && !correct) ? (
            <div className="max-sm:empty:hidden">
              {phase === 'checked' && exercise.kind === 'choice' && (
                <div className="flex gap-2.5">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-bold text-emerald-800 dark:text-emerald-200">Correct!</p>
                    {exercise.explain && <p className="text-sm text-foreground/80">{exercise.explain}<Nepali of={exercise.explain} /></p>}
                  </div>
                </div>
              )}
            </div>
          ) : (
            exercise.kind === 'choice' && exercise.explain && (
              <p className="text-sm text-rose-900 dark:text-rose-100">{exercise.explain}<Nepali of={exercise.explain} /></p>
            )
          )}
          {phase === 'answer' && isChoice ? (
            <Button
              onClick={check}
              disabled={!canCheck}
              size="lg"
              className="h-12 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-10 font-bold uppercase tracking-wide text-white hover:bg-emerald-600 disabled:border-muted disabled:bg-muted disabled:text-muted-foreground sm:w-auto"
            >
              Check
            </Button>
          ) : (
            <Button
              onClick={advance}
              disabled={!canContinue}
              size="lg"
              className={`h-12 rounded-2xl border-b-4 px-10 font-bold uppercase tracking-wide text-white sm:w-auto ${
                phase === 'checked' && !correct
                  ? 'border-rose-700 bg-rose-500 hover:bg-rose-600'
                  : 'border-emerald-700 bg-emerald-500 hover:bg-emerald-600'
              } disabled:border-muted disabled:bg-muted disabled:text-muted-foreground`}
            >
              {exercise.kind === 'taskIntro' ? 'Got it' : 'Continue'}
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}

/** The unit's own world behind the lesson, as on its stretch of the map, softened so the cards stay easy to read. */
function UnitBackdrop({ unitId }: { unitId: string }) {
  const { units } = useLearnCourse();
  const { scene } = UNIT_STORY[unitId];
  const length = lengthFor(scene, units.find(u => u.id === unitId)!.lessons.length);
  return (
    <>
      <img aria-hidden src={sceneImage(scene, layoutFor(window.innerWidth), length)} alt="" className="pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover object-top" />
      <div aria-hidden className="lesson-veil pointer-events-none fixed inset-0 -z-10" />
    </>
  );
}

function Finished({
  unitId,
  title,
  earned,
  mistakes,
  streak,
  nextHref,
  nextTitle,
  ending,
  newStage,
  nextChapter,
  practiceHref,
  practiceCode,
}: {
  unitId: string;
  title: string;
  earned: number;
  mistakes: number;
  streak: number;
  nextHref?: string;
  nextTitle?: string;
  /** The chapter's last lines, when this lesson finished it for the first time. */
  ending?: string;
  /** The stage this unit test opened. */
  newStage?: string;
  nextChapter?: { href: string; title: string };
  practiceHref?: string;
  practiceCode?: string;
}) {
  useEffect(() => playSfx('done'), []);
  return (
    <Centered unitId={unitId}>
      <ProudDanfe />
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-black">{newStage ? `You reached ${newStage}!` : ending ? 'Chapter complete!' : 'Lesson complete!'}</h1>
        <p className="text-sm text-muted-foreground">{title}</p>
      </div>
      {ending && <p className="max-w-sm rounded-2xl border-2 border-border bg-card px-4 py-3 text-base font-semibold">{ending}</p>}
      <div className="flex items-end gap-2" aria-label={`${starsFor(mistakes)} of 3 stars`}>
        {[0, 1, 2].map(k => (
          <Star
            key={k}
            style={{ animationDelay: `${k * 0.25}s` }}
            className={`star-pop ${k === 1 ? 'h-14 w-14 -translate-y-2' : 'h-11 w-11'} ${k < starsFor(mistakes) ? 'fill-amber-400 text-amber-600' : 'fill-muted text-muted-foreground/40'}`}
          />
        ))}
      </div>
      <div className="grid w-full max-w-sm grid-cols-3 gap-3">
        <Stat tone="border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/60" icon={<Zap className="h-5 w-5 text-amber-500" />} value={`+${earned}`} label="XP" />
        <Stat tone="border-orange-300 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/60" icon={<Flame className="h-5 w-5 text-orange-500" />} value={String(streak)} label="day streak" />
        <Stat tone="border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/60" icon={<Target className="h-5 w-5 text-emerald-500" />} value={mistakes === 0 ? 'Perfect' : String(mistakes)} label={mistakes === 0 ? 'no mistakes' : mistakes === 1 ? 'mistake' : 'mistakes'} />
      </div>
      {earned === 0 && <p className="text-xs text-muted-foreground">Practice run: XP is earned the first time, plus a bonus for a perfect run.</p>}
      <div className="flex w-full max-w-sm flex-col gap-2">
        {practiceHref && (
          <Button asChild size="lg" className="h-12 rounded-2xl border-b-4 border-blue-800 bg-blue-600 font-bold text-white hover:bg-blue-700">
            <Link to={practiceHref}>Try a real {practiceCode} question <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        )}
        {nextHref && (
          <Button asChild size="lg" className="h-12 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 font-bold text-white hover:bg-emerald-600">
            {/* Back to the map first: the train rides to the next stop, then the lesson opens. */}
            <Link to={`/learn?then=${encodeURIComponent(nextHref)}`}>Next: {nextTitle} <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        )}
        {nextChapter && (
          <Button asChild size="lg" className="h-12 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 font-bold text-white hover:bg-emerald-600">
            <Link to={nextChapter.href}>Next chapter: {nextChapter.title} <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        )}
        <Button asChild variant="outline" size="lg" className="h-12 rounded-2xl font-bold">
          <Link to="/learn">Back to the path</Link>
        </Button>
      </div>
    </Centered>
  );
}

function Stat({ tone, icon, value, label }: { tone: string; icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className={`rounded-2xl border-2 border-b-4 px-1 py-3 text-center ${tone}`}>
      <div className="flex justify-center">{icon}</div>
      <p className="mt-1 font-display text-lg font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

/** A message in the middle of the page; with a unit, on a card over that unit's world. */
function Centered({ unitId, children }: { unitId?: string; children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4 py-8">
      {unitId && <UnitBackdrop unitId={unitId} />}
      <div
        className={`flex w-full max-w-md flex-col items-center gap-5 text-center ${
          unitId ? 'card-pop rounded-[2rem] border-4 border-card bg-gradient-to-b from-amber-100 via-card to-card p-5 shadow-2xl dark:border-border dark:from-amber-950 sm:p-7' : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
}
