import React, { createContext, useContext, useEffect, useState } from 'react';
import { Languages } from 'lucide-react';
import { useLearnCourse } from '@/lib/learn/course';
import { nepaliSound, nepaliText, useNepaliLearner } from '@/lib/nepali';

const STORAGE_KEY = 'prepyo_learn_nepali';

interface NepaliHelpValue {
  /** A Nepali learner on the Japanese course: sounds are also written in Nepali letters. */
  offered: boolean;
  on: boolean;
  toggle: () => void;
  text: (en: string) => string | undefined;
}

const NepaliHelpContext = createContext<NepaliHelpValue>({ offered: false, on: false, toggle: () => {}, text: () => undefined });

/** Nepali for the Learn cards inside it. Shown only to Nepali learners of Japanese. */
export function NepaliHelpProvider({ children }: { children: React.ReactNode }) {
  const course = useLearnCourse();
  const offered = useNepaliLearner() && course.lang === 'ja';
  const [on, setOn] = useState(() => localStorage.getItem(STORAGE_KEY) === '1');
  const [map, setMap] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!offered || !on) return;
    let live = true;
    // Loaded only when asked for. Offline it stays empty, and the next lesson tries again.
    import('@/data/learnJapanese/nepali.json').then(file => live && setMap(file.default as Record<string, string>)).catch(() => {});
    return () => {
      live = false;
    };
  }, [offered, on]);

  const toggle = () => {
    localStorage.setItem(STORAGE_KEY, on ? '0' : '1');
    setOn(!on);
  };

  return (
    <NepaliHelpContext.Provider value={{ offered, on, toggle, text: en => (offered && on ? nepaliText(map, en) : undefined) }}>
      {children}
    </NepaliHelpContext.Provider>
  );
}

export function NepaliHelpButton() {
  const { offered, on, toggle } = useContext(NepaliHelpContext);
  if (!offered) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <Languages className="h-3.5 w-3.5 text-primary" aria-hidden />
      {on ? 'Hide Nepali' : 'Help in Nepali'}
    </button>
  );
}

/** The Nepali of an English line of the lesson, under it, while Help in Nepali is on. */
export function Nepali({ of, className = '' }: { of: string; className?: string }) {
  const ne = useContext(NepaliHelpContext).text(of);
  return ne ? <span lang="ne" className={`mt-1 block ${className}`}>{ne}</span> : null;
}

/** Romaji in Nepali letters (a → आ), always there for a Nepali learner. */
export function NepaliSound({ of, className = '' }: { of: string; className?: string }) {
  const sound = useContext(NepaliHelpContext).offered ? nepaliSound(of) : undefined;
  return sound ? <span lang="ne" className={`block ${className}`}>{sound}</span> : null;
}
