import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DAILY_VOCAB_FRENCH_AUDIO from '@/data/dailyVocabFrenchAudio.json';
import { LEARN_COURSES } from '@/data/learnCourses';
import { sayText, storedAudioUrl, useLearnVoice } from '@/lib/learn/speech';
import type { ScriptLanguage } from '@/lib/listeningScript';

const NO_AUDIO = {};
/** Learn's recordings, and those made for the Daily Vocab words Learn does not have (prepyo-voicegen/work/vocab_fr_build.py). */
const AUDIO: Partial<Record<ScriptLanguage, Record<string, string>>> = {
  ...Object.fromEntries(Object.values(LEARN_COURSES).map(course => [course.lang, course.audio])),
  fr: { ...DAILY_VOCAB_FRENCH_AUDIO, ...LEARN_COURSES.french.audio },
};

/** Says a word: its recording if there is one, else this device's voice. `can` is false when it has neither. */
export function useSayWord(language: ScriptLanguage) {
  const audio = AUDIO[language] ?? NO_AUDIO;
  const voice = useLearnVoice({ lang: language, audio: NO_AUDIO });
  const can = (word: string) => voice === 'ready' || !!storedAudioUrl(word, { lang: language, audio });
  const say = (word: string) => {
    // Browsers may refuse sound that no tap started; the button still works.
    if (can(word)) void sayText(word, { lang: language, audio }).catch(() => {});
  };
  return { can, say };
}

export function SayButton({ word, language }: { word: string; language: ScriptLanguage }) {
  const { can, say } = useSayWord(language);
  if (!can(word)) return null;
  return (
    <Button type="button" variant="ghost" size="icon" className="rounded-full text-sky-600 dark:text-sky-400" aria-label={`Play ${word}`} onClick={() => say(word)}>
      <Volume2 className="h-5 w-5" />
    </Button>
  );
}
