import React, { useEffect, useRef, useState } from 'react';
import { Turtle, Volume2 } from 'lucide-react';
import { useLearnCourse } from '@/lib/learn/course';
import { LearnVoice, sayText } from '@/lib/learn/speech';

interface SpeakButtonProps {
  text: string;
  voice: LearnVoice;
  /** `lg` is a listening question's: worded buttons that never name the text, which is the answer. */
  size?: 'sm' | 'lg';
  /** Say it once as soon as it appears, as a new word or listening question does. */
  autoPlay?: boolean;
  label?: string;
}

/** A round play button that says course text aloud, in the course language. */
export default function SpeakButton({ text, voice, size = 'sm', autoPlay = false, label }: SpeakButtonProps) {
  const course = useLearnCourse();
  const [playing, setPlaying] = useState(false);
  const mounted = useRef(true);

  const play = (speed = 1) => {
    if (voice !== 'ready') return;
    setPlaying(true);
    sayText(text, course, speed)
      .catch(() => {})
      .finally(() => mounted.current && setPlaying(false));
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    // Browsers may refuse speech that no tap started; the button still works.
    if (autoPlay && voice === 'ready') play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, voice, autoPlay]);

  const big = size === 'lg';
  return (
    <span className="inline-flex items-center gap-2">
    <button
      type="button"
      onClick={() => play()}
      disabled={voice !== 'ready'}
      aria-label={label ?? (big ? undefined : `Play "${text}"`)}
      title={voice === 'none' ? `This device has no ${course.language} voice` : 'Play'}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl border-b-4 text-white transition-all active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        big ? 'h-14 gap-2.5 px-7 text-lg font-bold' : 'h-11 w-11'
      } ${playing ? 'bg-sky-400 border-sky-600' : 'bg-sky-500 border-sky-700 hover:bg-sky-400'}`}
    >
      {playing && <span aria-hidden className="absolute inset-0 rounded-2xl bg-sky-300/50 motion-safe:animate-ping" />}
      <Volume2 aria-hidden className={big ? 'h-6 w-6' : 'h-5 w-5'} />
      {big && 'Listen'}
    </button>
    {/* Half speed, as the practice players offer. */}
    <button
      type="button"
      onClick={() => play(0.5)}
      disabled={voice !== 'ready'}
      aria-label={big ? undefined : `Play "${text}" slowly`}
      title="Play slowly"
      className={`inline-flex shrink-0 items-center justify-center border-b-4 transition-all active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        big
          ? 'h-14 gap-2 rounded-2xl border-2 border-sky-300 bg-card px-5 text-lg font-bold text-sky-700 hover:bg-sky-50 dark:border-sky-700 dark:text-sky-300 dark:hover:bg-sky-950'
          : 'h-9 w-9 rounded-xl border-sky-700 bg-sky-500 text-white hover:bg-sky-400'
      }`}
    >
      <Turtle aria-hidden className={big ? 'h-6 w-6' : 'h-4 w-4'} />
      {big && 'Slow'}
    </button>
    </span>
  );
}
