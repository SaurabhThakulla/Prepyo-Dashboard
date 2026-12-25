import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Crown, LifeBuoy, Loader2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import AskInstitution from '@/components/common/AskInstitution';
import { useNepaliLearner } from '@/lib/nepali';
import EnglishVersion from './EnglishVersion';
import NepaliVersion from './NepaliVersion';

interface Translation {
  text: string;
  audioUrl?: string;
  /** The Nepali version, from /translation only: '' when the question has none. */
  nepali?: string;
}

interface KoreanHelpProps {
  questionId: string;
  premium: boolean;
  /** A consultancy's student: no upgrade to offer. */
  institution?: boolean;
  /** The English already in the review after answering; opens the panel. */
  initial?: Translation;
  /** Preloaded translation used immediately when the learner clicks Help, without auto-opening. */
  prefetched?: Translation;
  /** The language the question is in: Korean (EPS-TOPIK), Japanese (JLPT) or French (TCF and TEF). */
  language?: 'Korean' | 'Japanese' | 'French';
  /** Original passage with `__word__` underline markers, so the matching English word can be underlined. */
  passage?: string;
  /** Correct option gloss when already reviewed, to disambiguate the underlined English word. */
  answer?: string;
}

/**
 * The Help button on a Korean or Japanese question, reading or listening. Premium learners get the
 * English version, written and spoken; everyone else is shown what it is and
 * how to unlock it. The server decides too: the English is only served to
 * premium accounts. Nepali learners of Japanese can also ask for it in Nepali.
 */
export default function KoreanHelp({ questionId, premium, institution = false, initial, prefetched, language = 'Korean', passage, answer }: KoreanHelpProps) {
  const [state, setState] = useState<'closed' | 'loading' | 'open' | 'upgrade' | 'error'>(initial ? 'open' : 'closed');
  const [translation, setTranslation] = useState<Translation | undefined>(initial ?? prefetched);

  const [version, setVersion] = useState<'English' | 'Nepali'>('English');
  const nepaliOffered = useNepaliLearner() && language === 'Japanese';

  const open = async (wanted: 'English' | 'Nepali') => {
    setVersion(wanted);
    if (!premium) {
      setState('upgrade');
      return;
    }
    const ready = translation ?? prefetched;
    // A review carries only the English; its Nepali is still to be fetched.
    if (ready && (wanted === 'English' || ready.nepali !== undefined)) {
      setTranslation(ready);
      setState('open');
      return;
    }
    setState('loading');
    try {
      const data = await api.get<Translation>(`/questions/${questionId}/translation`);
      setTranslation(data);
      setState('open');
    } catch (error) {
      setState(error instanceof ApiError && error.status === 403 ? 'upgrade' : 'error');
    }
  };

  const versions = nepaliOffered ? (['English', 'Nepali'] as const) : (['English'] as const);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {versions.map(name => {
          const mine = version === name;
          const expanded = mine && (state === 'open' || state === 'upgrade');
          return (
            <button
              key={name}
              type="button"
              onClick={expanded ? () => setState('closed') : () => open(name)}
              disabled={state === 'loading'}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60"
            >
              {mine && state === 'loading' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LifeBuoy className="h-3.5 w-3.5 text-primary" />}
              {mine && state === 'open' ? `Hide ${name}` : `Help in ${name}`}
              {!premium && <Crown className="h-3.5 w-3.5 text-amber-500" aria-label="Premium" />}
            </button>
          );
        })}
      </div>

      {state === 'open' && version === 'Nepali' && <NepaliVersion text={translation?.nepali ?? ''} />}

      {state === 'open' && version === 'English' && translation && (
        <EnglishVersion
          text={translation.text}
          audioUrl={translation.audioUrl || undefined}
          passage={passage}
          answer={answer}
          keepLines={language === 'French'}
        />
      )}

      {state === 'error' && (
        <p role="alert" className="text-xs text-destructive">The {version} version couldn't load. Please try again.</p>
      )}

      {state === 'upgrade' && (
        <div role="region" aria-label={`Upgrade to use Help in ${version}`} className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 sm:p-4 space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
            <Crown className="h-4 w-4" /> Help in {version} is a Premium feature
          </p>
          <p className="text-xs text-foreground/80 leading-relaxed">
            {language === 'French'
              ? 'Stuck on a question or a task? Premium shows its French text in English, so you can check your understanding as you practise.'
              : version === 'Nepali'
                ? 'Stuck on a question? Premium shows Japanese questions in Nepali, with their choices, so you can check your understanding as you practise.'
                : `Stuck on a question? Premium shows every ${language} question in English, with its choices, and reads it aloud, so you can check your understanding as you practise.`}
          </p>
          {institution ? (
            <AskInstitution />
          ) : (
            <Link
              to="/subscription"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              Upgrade to use it <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
