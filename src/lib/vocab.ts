import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import type { ScriptLanguage } from '@/lib/listeningScript';
import type { ExamType } from '@/lib/types';

/** A word in the learner's own word bank. */
export interface VocabWord {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  example: string;
  /** How well it is known, 0 to 5. */
  box: number;
  due: boolean;
}

export type NewWord = Pick<VocabWord, 'word' | 'reading' | 'meaning' | 'example'>;

interface WordBank {
  words: VocabWord[];
  limit: number;
  premiumLimit: number;
}

const LANGUAGES: Partial<Record<ExamType, ScriptLanguage>> = {
  IELTS: 'en', PTE: 'en', EPS_TOPIK: 'ko', JLPT: 'ja', FRENCH: 'fr',
};

/** The language an exam's learners collect words in; none for CDS and NCC. */
export const vocabLanguage = (exam: ExamType): ScriptLanguage | undefined => LANGUAGES[exam];

export const sameWord = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The longest meaning or example the server keeps. */
export const MAX_NOTE = 500;

/** The sentence of `text` that the character at `index` is in, or '' if it is too long to keep. */
export function sentenceAt(text: string, index: number): string {
  let start = 0;
  let end = text.length;
  for (const stop of text.matchAll(/[.!?。]["'”’»)]*\s+|\n+/g)) {
    const after = stop.index + stop[0].length;
    if (after <= index) start = after;
    else if (stop.index >= index) {
      end = after;
      break;
    }
  }
  const sentence = text.slice(start, end).replace(/\s+/g, ' ').trim();
  return sentence.length <= MAX_NOTE ? sentence : '';
}

/** The learner's words in one language, and what they can do with them. */
export function useVocab(language: ScriptLanguage) {
  const queryClient = useQueryClient();
  const key = queryKeys.vocab(language);
  const bank = useQuery({
    queryKey: key,
    queryFn: () => api.get<WordBank>('/vocab', { language }),
  });
  const setWords = (change: (words: VocabWord[]) => VocabWord[]) =>
    queryClient.setQueryData<WordBank>(key, old => old && { ...old, words: change(old.words) });
  const replace = ({ word }: { word: VocabWord }) => setWords(words => words.map(w => (w.id === word.id ? word : w)));

  const add = useMutation({
    mutationFn: (word: NewWord) => api.post<{ word: VocabWord; created: boolean }>(`/vocab?language=${language}`, word),
    onSuccess: ({ word }) => setWords(words => [word, ...words.filter(w => w.id !== word.id)]),
  });
  const update = useMutation({
    mutationFn: ({ id, reading, meaning, example }: Omit<VocabWord, 'word' | 'box' | 'due'>) =>
      api.put<{ word: VocabWord }>(`/vocab/${id}`, { reading, meaning, example }),
    onSuccess: replace,
  });
  const review = useMutation({
    mutationFn: ({ id, known }: { id: string; known: boolean }) =>
      api.post<{ word: VocabWord }>(`/vocab/${id}/review`, { known }),
    onSuccess: replace,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/vocab/${id}`),
    onSuccess: (_, id) => setWords(words => words.filter(w => w.id !== id)),
  });
  return { bank, add, update, review, remove };
}
