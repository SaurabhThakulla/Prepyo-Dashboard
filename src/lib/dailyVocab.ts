import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DAILY_VOCAB_ENGLISH } from '@/data/dailyVocabEnglish';
import { DAILY_VOCAB_FRENCH } from '@/data/dailyVocabFrench';
import { DAILY_VOCAB_N4 } from '@/data/dailyVocabN4';
import { courseForLearner } from '@/data/learnCourses';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { ExamType, FRENCH_LEVELS, jlptLevelOf, UserProfile } from '@/lib/types';
import type { NewWord } from '@/lib/vocab';

export const DAILY_WORDS = 10;

/**
 * A list learners take ten words a day from. The server keeps each learner's
 * day in it by `id` (decks in internal/vocab/daily.go).
 *
 * shortcut: a day is a place in the list, so words added in the middle shift
 * later days by a few; store the words shown if that ever matters.
 */
export interface DailyDeck {
  id: string;
  words: NewWord[];
}

// Units that teach letters, sentences or verb forms, not words.
const NOT_WORDS = ['hangul', 'grammar', 'hiragana', 'katakana', 'jp-grammar'];

/** The words a learner's own Learn course teaches, in its order. */
function courseWords(exam: ExamType, user?: UserProfile | null): NewWord[] {
  const words = new Map<string, NewWord>();
  for (const unit of courseForLearner(exam, user).units) {
    if (NOT_WORDS.includes(unit.id)) continue;
    for (const ex of unit.lessons.flatMap(lesson => lesson.exercises)) {
      if (ex.kind !== 'teach' || /[.?!。→/·]/.test(ex.ko)) continue;
      const key = ex.ko.toLowerCase();
      if (!words.has(key)) words.set(key, { word: ex.ko, reading: ex.roman, meaning: ex.en, example: '' });
    }
  }
  return [...words.values()];
}

/** The list for a learner's exam and level. */
export function dailyDeck(exam: ExamType, user?: UserProfile | null): DailyDeck {
  if (exam === 'EPS_TOPIK') return { id: 'ko', words: courseWords(exam) };
  if (exam === 'JLPT') {
    return jlptLevelOf(user) === 'N4'
      ? { id: 'ja-n4', words: DAILY_VOCAB_N4.map(([word, reading, meaning]) => ({ word, reading, meaning, example: '' })) }
      : { id: 'ja', words: courseWords(exam, user) };
  }
  if (exam === 'FRENCH') {
    const level = user?.frenchLevel ?? 'beginner';
    // All 1,000 words for everyone, from the learner's own level on and then round to the easier ones.
    const levels = FRENCH_LEVELS.map(l => l.id);
    const start = levels.indexOf(level);
    const words = [...levels.slice(start), ...levels.slice(0, start)].flatMap(l => DAILY_VOCAB_FRENCH[l]);
    return { id: `fr-${level}`, words: words.map(([word, meaning, example]) => ({ word, reading: '', meaning, example })) };
  }
  return { id: 'en', words: DAILY_VOCAB_ENGLISH };
}

/** How many days a list lasts. */
export const daysOf = ({ words }: DailyDeck) => Math.ceil(words.length / DAILY_WORDS);

/** The most forgotten words shown again in one day; the rest wait for the day after. */
const MAX_AGAIN = 20;

/** The forgotten words to show again with a day's own ten, and those that must wait. */
export function forgottenWords(deck: DailyDeck, day: number, forgotten: string[]) {
  const today = new Set(wordsOfDay(deck, day).map(w => w.word));
  const back = forgotten.flatMap(word => deck.words.find(w => w.word === word && !today.has(word)) ?? []);
  return { again: back.slice(0, MAX_AGAIN), waiting: back.slice(MAX_AGAIN) };
}

/** Ten words for a day counted from 0; after the last day the list starts again. */
export function wordsOfDay(deck: DailyDeck, day: number): NewWord[] {
  const { words } = deck;
  const start = (day % daysOf(deck)) * DAILY_WORDS;
  // A short last day is filled up from the words before it.
  return words.slice(Math.max(0, Math.min(start, words.length - DAILY_WORDS)), start + DAILY_WORDS);
}

interface Today {
  day: number;
  done: boolean;
  /** Words from earlier days to show again: today, or tomorrow once today is done. */
  forgotten: string[];
}

/** The learner's place in a daily list, and finishing today's ten. */
export function useDailyVocab(deck: string) {
  const queryClient = useQueryClient();
  const key = queryKeys.dailyVocab(deck);
  const today = useQuery({ queryKey: key, queryFn: () => api.get<Today>('/vocab/daily', { deck }) });
  const finish = useMutation({
    mutationFn: (forgotten: string[]) => api.post<Today>(`/vocab/daily?deck=${deck}`, { forgotten }),
    onSuccess: data => queryClient.setQueryData(key, data),
  });
  return { today, finish };
}
