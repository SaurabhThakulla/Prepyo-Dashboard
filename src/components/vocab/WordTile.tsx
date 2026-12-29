import { useState } from 'react';
import { Hand } from 'lucide-react';
import SaveWordButton from '@/components/vocab/SaveWordButton';
import { SayButton, useSayWord } from '@/components/vocab/sound';
import type { ScriptLanguage } from '@/lib/listeningScript';
import type { NewWord } from '@/lib/vocab';

const TINTS = [
  'border-sky-300 bg-sky-50 dark:border-sky-500/40 dark:bg-sky-500/10',
  'border-violet-300 bg-violet-50 dark:border-violet-500/40 dark:bg-violet-500/10',
  'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10',
  'border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10',
  'border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/10',
];

/** A word as a card: a tap anywhere says it and turns it over to its meaning. */
export default function WordTile({ word, index, language, onOpen }: { word: NewWord; index: number; language: ScriptLanguage; onOpen?: () => void }) {
  const { say } = useSayWord(language);
  const [open, setOpen] = useState(false);
  const turn = () => {
    if (!open) {
      say(word.word);
      onOpen?.();
    }
    setOpen(!open);
  };

  return (
    <li className={`relative min-h-40 rounded-2xl border-2 border-b-4 transition-transform hover:-translate-y-1 motion-reduce:transform-none ${open ? 'border-primary/40 bg-card' : TINTS[index % TINTS.length]}`}>
      {/* The whole card is the button; what has its own button sits above it. */}
      <button
        type="button"
        onClick={turn}
        aria-expanded={open}
        aria-label={`${open ? 'Hide' : 'Show'} the meaning of ${word.word}`}
        className="absolute inset-0 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
      />
      <div key={String(open)} aria-live="polite" className={`pointer-events-none relative flex h-full min-h-40 flex-col items-center justify-center gap-1.5 break-words p-4 text-center ${open ? 'card-turn' : ''}`}>
        <p lang={language} className={`max-w-full font-display font-bold text-foreground ${open ? 'text-lg' : 'text-2xl'}`}>{word.word}</p>
        {word.reading && <p className="text-sm font-medium text-sky-700 dark:text-sky-300">{word.reading}</p>}
        {open ? (
          <>
            <p className="text-base text-foreground">{word.meaning}</p>
            {word.example && <p lang={language} className="text-sm italic text-muted-foreground">{word.example}</p>}
            <div className="pointer-events-auto mt-1 flex items-center gap-1">
              <SayButton word={word.word} language={language} />
              <SaveWordButton language={language} word={word} />
            </div>
          </>
        ) : (
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Hand className="h-3.5 w-3.5" /> Tap to see the meaning</p>
        )}
      </div>
    </li>
  );
}
