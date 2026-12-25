import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, Headphones, Lightbulb, Mic, PenLine, Sparkles } from 'lucide-react';
import type { ChoiceExercise, MatchExercise, TaskIntroExercise, TeachExercise } from '@/data/learnKorean/types';
import { getTaskMetadata } from '@/lib/taskMetadata';
import { taskInstruction } from '@/lib/syllabus';
import { useLearnCourse } from '@/lib/learn/course';
import { LearnVoice } from '@/lib/learn/speech';
import { playSfx } from '@/lib/learn/sfx';
import SaveWordButton from '@/components/vocab/SaveWordButton';
import { Nepali, NepaliSound } from './NepaliHelp';
import Picture from './Picture';
import SpeakButton from './SpeakButton';

/** Draws `[part]` underlined, the way EPS-TOPIK marks the part a question asks about. */
export function Marked({ text }: { text: string }) {
  const parts = text.split(/\[(.+?)\]/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="underline decoration-2 underline-offset-4 decoration-amber-500">
            {part}
          </span>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

/** The language of a piece of course text, for its `lang` attribute: Korean, Japanese, French (when in the audio map), or neither. */
export const textLang = (
  text: string,
  course?: { lang: 'ko' | 'ja' | 'fr'; audio: Record<string, string> },
): 'ko' | 'ja' | 'fr' | undefined =>
  /[가-힣ㄱ-ㅣ]/.test(text)
    ? 'ko'
    : /[ぁ-んァ-ン一-龯]/.test(text)
      ? 'ja'
      : course?.lang === 'fr' && text in course.audio
        ? 'fr'
        : undefined;

/** Shows a new letter, word or phrase: big in the course language, its sound, its meaning. */
export function TeachCard({ ex, voice }: { ex: TeachExercise; voice: LearnVoice }) {
  const course = useLearnCourse();
  // A single kana, jamo or French letter (including accented ones like "é") is a letter, not a word.
  const letter =
    Array.from(ex.ko.trim()).length === 1 &&
    (/[ぁ-んァ-ンㄱ-ㅣ]/.test(ex.ko) || (course.lang === 'fr' && /\p{L}/u.test(ex.ko)));
  // Letters and short words are the whole card; phrases need room to wrap.
  const glyph = Array.from(ex.ko).length <= 3 ? 'text-7xl sm:text-8xl' : 'text-3xl sm:text-5xl';
  return (
    <div className="space-y-5">
      <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
        <Sparkles className="h-3.5 w-3.5" aria-hidden />
        {letter ? 'New letter' : 'New word'}
      </p>
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card/30 shadow-sm text-center">
        <div className="absolute right-4 top-4">
          <SpeakButton text={ex.speak ?? ex.ko} voice={voice} autoPlay />
        </div>
        <div className="px-6 pt-16 pb-7">
          {ex.picture && <div className="mb-4 text-6xl sm:text-7xl leading-none" aria-hidden><Picture of={ex.picture} /></div>}
          <p lang={course.lang} className={`font-display ${glyph} font-bold leading-tight text-foreground break-keep`}>
            {ex.ko}
          </p>
          <p className="mt-3 text-2xl font-bold tracking-wide text-sky-600 dark:text-sky-400">
            {ex.roman}
            <NepaliSound of={ex.roman} />
          </p>
        </div>
        <p className="bg-muted/30 px-6 py-4 text-base text-muted-foreground">
          {ex.en}
          <Nepali of={ex.en} />
        </p>
      </div>
      {/* Letters and sound-building cards ("ㄱ + ㅏ = 가") are not words to collect, as in learnedWords. */}
      {!letter && !/[·→+=]/.test(ex.ko) && (
        <div className="text-center">
          <SaveWordButton language={course.lang} word={{ word: ex.ko, reading: ex.roman, meaning: ex.en, example: '' }} />
        </div>
      )}
      {ex.note && (
        <div className="flex gap-3 rounded-2xl bg-amber-50/55 backdrop-blur-md dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 p-4 text-sm text-amber-900 dark:text-amber-100">
          <Lightbulb className="h-5 w-5 shrink-0 text-amber-500" />
          <p className="leading-relaxed">
            {ex.note}
            <Nepali of={ex.note} />
          </p>
        </div>
      )}
    </div>
  );
}

/** Questions whose answers are romaji: "Which sound does this letter make?", "How do you read this word?" */
const SOUND_PROMPT = /\bsound\b|^How do you read/;

interface ChoiceProps {
  ex: ChoiceExercise;
  voice: LearnVoice;
  selected: number | null;
  checked: boolean;
  onSelect: (index: number) => void;
}

/** One question, a few options, one right answer. */
export function ChoiceCard({ ex, voice, selected, checked, onSelect }: ChoiceProps) {
  const course = useLearnCourse();
  // Without a voice for the language a listening question could not be
  // answered, so its text is shown instead.
  const showKo = ex.ko ?? (ex.speak && (!ex.listenOnly || checked || voice === 'none') ? ex.speak : undefined);
  // The options are written with the answer anywhere, often first; shown in a
  // fresh order each time so the position gives nothing away. Selection is
  // still by the option's own index.
  const order = useMemo(() => shuffle(ex.options.map((_, i) => i)), [ex]);
  const tileState = (i: number) => {
    if (!checked) return selected === i ? 'selected' : 'idle';
    if (i === ex.answer) return 'right';
    return selected === i ? 'wrong' : 'idle';
  };
  const tileClass: Record<string, string> = {
    idle: 'border-border bg-card/45 hover:bg-card/80',
    selected: 'border-sky-400 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100',
    right: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100',
    wrong: 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100',
  };

  // A letter or short word is the centre of the question; a sentence stays readable size.
  const shortKo = showKo && Array.from(showKo.replace(/[[\]]/g, '')).length <= 4;
  // Short answers (sounds, letters) sit two by two as big tiles; longer ones stay a list.
  const shortOptions = !ex.pictureOptions && ex.options.every(o => Array.from(o).length <= 6);
  // Sounds to choose between ("ki", "ka") are not English words, so they are spelled in Nepali, not translated.
  const askSound = SOUND_PROMPT.test(ex.prompt);
  const hasStimulus = Boolean(ex.speak || ex.picture || showKo);

  return (
    <div className="space-y-5">
      <h2 className="text-balance text-center font-display text-xl sm:text-2xl font-bold text-foreground">
        {ex.prompt}
        <Nepali of={ex.prompt} className="text-base sm:text-lg" />
      </h2>

      {hasStimulus && (
        <div className={`relative flex min-h-[9rem] flex-col items-center justify-center gap-4 rounded-3xl border border-border bg-card/30 px-6 text-center shadow-sm ${ex.speak && !ex.listenOnly && showKo ? "pt-16 pb-7" : "py-7"}`}>
          {ex.picture && (
            <div aria-hidden className="flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-violet-200 text-7xl leading-none shadow-inner dark:from-sky-950 dark:to-violet-950 sm:h-40 sm:w-40 sm:text-8xl">
              <Picture of={ex.picture} />
            </div>
          )}
          {ex.speak && !ex.listenOnly && showKo ? (
            <div className="absolute right-4 top-4">
              <SpeakButton text={ex.speak} voice={voice} autoPlay />
            </div>
          ) : (
            ex.speak && (
              <SpeakButton text={ex.speak} voice={voice} size={ex.listenOnly ? 'lg' : 'sm'} autoPlay />
            )
          )}
          {showKo &&
            (ex.sign ? (
              <div lang={course.lang} className="rounded-xl border-4 border-rose-600 bg-white px-6 py-3 font-display text-3xl font-black text-rose-600 shadow-md">
                {showKo}
              </div>
            ) : (
              <p
                lang={course.lang}
                className={`font-display font-bold text-foreground break-keep ${shortKo ? 'text-7xl sm:text-8xl leading-tight' : 'text-2xl sm:text-3xl leading-snug'}`}
              >
                <Marked text={showKo} />
              </p>
            ))}
        </div>
      )}
      {ex.listenOnly && voice === 'none' && !checked && (
        <p className="text-xs text-muted-foreground">No {course.language} voice on this device, so the words are shown instead.</p>
      )}

      <div className={ex.pictureOptions || shortOptions ? 'grid grid-cols-2 gap-3' : 'grid gap-3'}>
        {order.map(i => [ex.options[i], i] as const).map(([option, i]) => (
          <button
            key={i}
            type="button"
            disabled={checked}
            onClick={() => onSelect(i)}
            lang={textLang(option, course)}
            aria-label={
              ex.pictureOptions
                ? `Picture ${order.indexOf(i) + 1}: ${option}`
                : option.includes('[')
                  ? `${option.replace(/[[\]]/g, '')} (underlined: ${option.match(/\[(.+?)\]/)?.[1]})`
                  : undefined
            }
            className={`rounded-2xl border-2 border-b-4 px-4 text-left font-semibold transition-colors active:translate-y-0.5 disabled:active:translate-y-0 ${
              ex.pictureOptions ? 'py-6 text-center text-5xl' : shortOptions ? 'py-5 text-center text-2xl font-bold' : 'py-3.5 text-base break-keep'
            } ${tileClass[tileState(i)]}`}
          >
            {ex.pictureOptions ? <Picture of={option} /> : <Marked text={option} />}
            {askSound ? <NepaliSound of={option} className="text-lg" /> : <Nepali of={option} className="text-sm" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Tap an item on the left, then its partner on the right. A wrong pair flashes
 * and counts as a mistake; the exercise is done when every pair is found.
 */
export function MatchCard({ ex, onDone }: { ex: MatchExercise; onDone: (mistakes: number) => void }) {
  const course = useLearnCourse();
  // The right-hand column is shuffled once, so the answer is not straight across.
  const right = useMemo(() => shuffleApart(ex.pairs.map(([, r]) => r)), [ex]);
  const [picked, setPicked] = useState<number | null>(null);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<{ left: number; right: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const pickRight = (value: string) => {
    if (picked === null) return;
    if (ex.pairs[picked][1] === value) {
      playSfx('pop');
      const next = new Set(found).add(picked);
      setFound(next);
      setPicked(null);
      if (next.size === ex.pairs.length) onDone(mistakes);
    } else {
      playSfx('wrong');
      setMistakes(m => m + 1);
      setWrong({ left: picked, right: value });
      setTimeout(() => setWrong(null), 600);
      setPicked(null);
    }
  };

  const base = 'rounded-2xl border-2 border-b-4 px-3 py-3.5 text-base font-semibold transition-colors break-keep';
  const doneRight = new Set([...found].map(i => ex.pairs[i][1]));

  return (
    <div className="space-y-6">
      <h2 className="text-balance text-center font-display text-xl sm:text-2xl font-bold text-foreground">
        {ex.prompt}
        <Nepali of={ex.prompt} className="text-base sm:text-lg" />
      </h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-3">
          {ex.pairs.map(([left], i) => (
            <button
              key={left}
              type="button"
              lang={textLang(left, course)}
              disabled={found.has(i)}
              onClick={() => setPicked(i)}
              className={`${base} ${
                found.has(i)
                  ? 'border-border bg-muted/40 text-muted-foreground/50'
                  : wrong?.left === i
                    ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40'
                    : picked === i
                      ? 'border-sky-400 bg-sky-50 dark:bg-sky-950/40'
                      : 'border-border bg-card/45 hover:bg-card/80'
              }`}
            >
              {left}
            </button>
          ))}
        </div>
        <div className="grid gap-3">
          {right.map(value => (
            <button
              key={value}
              type="button"
              lang={textLang(value, course)}
              disabled={doneRight.has(value)}
              onClick={() => pickRight(value)}
              className={`${base} ${
                doneRight.has(value)
                  ? 'border-border bg-muted/40 text-muted-foreground/50'
                  : wrong?.right === value
                    ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/40'
                    : 'border-border bg-card/45 hover:bg-card/80'
              }`}
            >
              {value}
              {SOUND_PROMPT.test(ex.prompt) ? <NepaliSound of={value} /> : <Nepali of={value} className="text-sm" />}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Tap a word on the left, then its match on the right.</p>
    </div>
  );
}

/** A fair random order, which may be the written one: ruling that out always puts the first of two last. */
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** For matching: never the written order, so the pairs do not line up straight across. */
function shuffleApart<T>(items: T[]): T[] {
  const copy = shuffle(items);
  return copy.length > 1 && copy.every((item, i) => item === items[i]) ? [...copy.slice(1), copy[0]] : copy;
}

/** One colour a word card, in turn. */
const WORD_TINTS = [
  'border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-950',
  'border-violet-300 bg-violet-50 dark:border-violet-700 dark:bg-violet-950',
  'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950',
];

/**
 * What an exam task is (EPS-TOPIK or JLPT). Its name, instruction in the
 * exam's language and place in the test come from the same syllabus and task
 * metadata the practice pages use.
 */
export function TaskIntroCard({
  ex,
  practice,
  voice,
}: {
  ex: TaskIntroExercise;
  practice: { code: string; skill: 'reading' | 'listening' | 'writing' | 'speaking'; typeKey: string };
  voice: LearnVoice;
}) {
  const course = useLearnCourse();
  const meta = getTaskMetadata(course.exam, practice.skill, practice.typeKey);
  const instruction = taskInstruction(course.exam, practice.skill, practice.typeKey);
  const listening = practice.skill === 'listening';
  const SkillIcon =
    practice.skill === 'listening'
      ? Headphones
      : practice.skill === 'writing'
        ? PenLine
        : practice.skill === 'speaking'
          ? Mic
          : BookOpen;
  const skillLabel =
    practice.skill === 'listening'
      ? 'Listening'
      : practice.skill === 'writing'
        ? 'Writing'
        : practice.skill === 'speaking'
          ? 'Speaking'
          : 'Reading';

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className={`flex h-12 w-12 -rotate-3 items-center justify-center rounded-2xl border-2 border-card font-display text-sm font-black shadow-md ${meta.color}`}>
          {practice.code}
        </span>
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-black leading-tight text-foreground">{meta.name}</h2>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground/70">
            <SkillIcon className="h-4 w-4" aria-hidden /> {skillLabel}
          </p>
        </div>
        <p className="max-w-md text-balance text-base leading-relaxed text-foreground">
          {ex.what}
          <Nepali of={ex.what} />
        </p>
      </div>

      {instruction && (
        <div className="rounded-2xl border-2 border-border bg-card/30 p-4 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">The instruction you will see</p>
          <div className="flex items-start gap-3">
            <p lang={course.lang} className="flex-1 text-lg font-semibold text-foreground break-keep">{instruction}</p>
            <SpeakButton text={instruction} voice={voice} />
          </div>
          <p className="text-sm text-sky-700 dark:text-sky-300">
            {ex.instructionEn}
            <Nepali of={ex.instructionEn} />
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {ex.keyWords.map(([ko, en]) => (
              <span key={ko} className="rounded-lg bg-muted px-2 py-1 text-xs">
                <span lang={course.lang} className="font-semibold text-foreground">{ko}</span>
                <span className="text-muted-foreground"> = {en}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* French prints no fixed instruction, so its key words are taught here, before the questions use them. */}
      {!instruction && (
        <div className="space-y-3">
          <p className="text-center text-xs font-bold uppercase tracking-wider text-foreground/70">Learn these words first</p>
          <dl className="grid grid-cols-3 gap-2 sm:gap-3">
            {ex.keyWords.map(([word, en], i) => (
              <div key={word} className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 px-1.5 py-3 text-center ${WORD_TINTS[i % WORD_TINTS.length]}`}>
                <dt lang={course.lang} className="max-w-full hyphens-auto break-words font-display text-sm sm:text-xl font-black leading-tight text-foreground">{word}</dt>
                <dd className="text-xs sm:text-sm font-medium text-foreground/70">{en}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <details className="group text-sm text-foreground">
        {/* Enter here opens the tips; it must not reach the lesson's own Enter key. */}
        <summary onKeyDown={e => e.key === 'Enter' && e.stopPropagation()} className="mx-auto flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-full px-4 py-2 font-bold hover:bg-card/60 [&::-webkit-details-marker]:hidden">
          <Lightbulb className="h-4 w-4 shrink-0 text-amber-500" aria-hidden /> Tips <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <ul className="mt-2 list-disc space-y-1.5 rounded-2xl bg-card/80 py-4 pl-9 pr-4 leading-relaxed">
          {[...ex.howTo, ex.tip].map(line => (
            <li key={line}>
              {line}
              <Nepali of={line} />
            </li>
          ))}
          {listening && <li>{course.exam === 'EPS_TOPIK' ? 'In the test every recording plays twice.' : 'In the test every recording plays only once.'}</li>}
        </ul>
      </details>
    </div>
  );
}
