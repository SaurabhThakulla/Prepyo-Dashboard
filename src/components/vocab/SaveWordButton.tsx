import { BookmarkCheck, BookmarkPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api';
import type { ScriptLanguage } from '@/lib/listeningScript';
import { NewWord, sameWord, useVocab } from '@/lib/vocab';

/** Puts a word in the learner's own word bank, or says it is already there. */
export default function SaveWordButton({ language, word }: { language: ScriptLanguage; word: NewWord }) {
  const toast = useToast();
  const { bank, add } = useVocab(language);
  const saved = bank.data?.words.some(w => sameWord(w.word, word.word)) ?? false;

  const save = () =>
    add.mutate(word, {
      onSuccess: () => toast.success('Word saved', `“${word.word}” is in My Vocab.`),
      onError: error => toast.error('Could not save the word', errorMessage(error)),
    });

  return (
    <Button type="button" variant="outline" size="sm" className="gap-1.5 rounded-full" disabled={saved || add.isPending} onClick={save}>
      {saved ? <BookmarkCheck className="h-4 w-4 text-emerald-600" /> : <BookmarkPlus className="h-4 w-4" />}
      {saved ? 'Saved' : 'Save word'}
    </Button>
  );
}
