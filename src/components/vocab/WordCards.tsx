import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import ProudDanfe from '@/components/learn/ProudDanfe';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { SayButton, useSayWord } from '@/components/vocab/sound';
import { playSfx } from '@/lib/learn/sfx';
import { stopSpeech } from '@/lib/learn/speech';
import type { ScriptLanguage } from '@/lib/listeningScript';
import type { NewWord } from '@/lib/vocab';

interface WordCardsProps<T extends NewWord> {
  words: T[];
  language: ScriptLanguage;
  busy: boolean;
  doneTitle: string;
  /** Saves the first answer to each word, then calls `next` to go on. */
  onAnswer?: (word: T, known: boolean, next: () => void) => void;
  /** Saves the finished round and the words forgotten in it, then calls `next` to go on. */
  onFinish?: (forgotten: T[], next: () => void) => void;
  onClose: () => void;
}

/** Cards: see the word, recall it, turn the card, say whether you knew it. A forgotten word comes round again at the end. */
export default function WordCards<T extends NewWord>({ words, language, busy, doneTitle, onAnswer, onFinish, onClose }: WordCardsProps<T>) {
  const { say } = useSayWord(language);
  const [queue, setQueue] = useState(words);
  // The page may show other words once this round is saved.
  const [total] = useState(words.length);
  const [position, setPosition] = useState(0);
  const [turned, setTurned] = useState(false);
  const [knew, setKnew] = useState(0);
  const word = queue[position];
  const again = position >= total;
  const learned = position - (queue.length - total);

  useEffect(() => {
    if (!word) {
      playSfx('done');
      return;
    }
    // After the answer's chime.
    const timer = window.setTimeout(() => say(word.word), 350);
    return () => {
      window.clearTimeout(timer);
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position]);

  if (!word) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-5 px-4 text-center">
        <ProudDanfe />
        <h2 className="font-display text-3xl font-bold">{doneTitle}</h2>
        <p className="text-base text-muted-foreground">
          {knew === total ? 'You knew every word!' : `You knew ${knew} of ${total} the first time.`}
        </p>
        <Button size="lg" onClick={onClose} className="h-12 rounded-2xl border-b-4 border-blue-800 px-8 text-sm font-bold">Back to the words</Button>
      </div>
    );
  }

  const turn = () => {
    playSfx('pop');
    setTurned(true);
  };
  const answer = (known: boolean) => {
    const step = () => {
      playSfx(known ? 'right' : 'wrong');
      if (known && !again) setKnew(n => n + 1);
      if (!known) setQueue(q => [...q, word]);
      setPosition(p => p + 1);
      setTurned(false);
    };
    const finish = () => (known && position === queue.length - 1 && onFinish ? onFinish([...new Set(queue.slice(total))], step) : step());
    if (onAnswer && !again) onAnswer(word, known, finish);
    else finish();
  };

  return (
    <div className="mx-auto w-full max-w-xl space-y-5 py-6">
      <div className="flex items-center gap-3">
        <Button type="button" variant="ghost" size="icon" aria-label="Stop" onClick={onClose}><X className="h-5 w-5" /></Button>
        <Progress value={(learned / total) * 100} aria-label="Words learned" className="h-3 flex-1" />
        <span className="text-sm font-bold tabular-nums text-foreground">{learned}/{total}</span>
      </div>

      <div key={`${position}-${turned}`} className="card-turn relative min-h-80 rounded-3xl border-2 border-b-8 border-primary/25 bg-card shadow-float">
        {!turned && (
          <button type="button" aria-label="Show meaning" onClick={turn} className="absolute inset-0 cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40" />
        )}
        <div className="pointer-events-none relative flex min-h-80 flex-col items-center justify-center gap-3 break-words p-6 text-center sm:p-8">
          {again && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">One more time</span>}
          <h2 lang={language} className="max-w-full font-display text-4xl font-bold sm:text-5xl">{word.word}</h2>
          <div className="pointer-events-auto"><SayButton word={word.word} language={language} /></div>
          {turned ? (
            <div aria-live="polite" className="max-w-full space-y-2">
              {word.reading && <p className="text-lg font-semibold text-sky-700 dark:text-sky-300">{word.reading}</p>}
              <p className="text-xl text-foreground">{word.meaning}</p>
              {word.example && <p lang={language} className="text-base italic text-muted-foreground">{word.example}</p>}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Do you know it? Tap the card to check.</p>
          )}
        </div>
      </div>

      {turned && (
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" disabled={busy} onClick={() => answer(false)} className="h-14 rounded-2xl border-b-4 border-amber-600 bg-amber-400 text-base font-bold text-amber-950 hover:bg-amber-300">I forgot</Button>
          <Button size="lg" disabled={busy} onClick={() => answer(true)} className="h-14 rounded-2xl border-b-4 border-emerald-900 bg-emerald-700 text-base font-bold text-white hover:bg-emerald-600">I knew it</Button>
        </div>
      )}
    </div>
  );
}
