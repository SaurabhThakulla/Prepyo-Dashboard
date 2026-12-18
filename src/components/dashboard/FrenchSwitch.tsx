import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '@/context/AppContext';
import AnswerSelect from '@/components/ui/answer-select';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api';
import { FRENCH_LEVELS, FRENCH_TESTS, type FrenchLevel, type FrenchTest } from '@/lib/types';

const SELECT_CLASS =
  'h-10 w-full min-w-0 sm:w-auto sm:min-w-[10rem] rounded-xl border-0 bg-white pl-4 pr-3 font-bold text-primary shadow-sm hover:bg-white/90 focus-visible:ring-white data-[state=open]:ring-white/70';

/**
 * A French learner picks their test (TCF or TEF Canada) and their own level on
 * Home, as a JLPT learner picks theirs (JLPTLevelSwitch). Practice, mocks and
 * progress then follow the test.
 */
export default function FrenchSwitch() {
  const { user, updateProfile } = useApp();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const test: FrenchTest = user?.frenchTest ?? 'TCF_CANADA';
  const level: FrenchLevel = user?.frenchLevel ?? 'beginner';

  const save = async (update: { frenchTest?: FrenchTest; frenchLevel?: FrenchLevel }) => {
    if (saving) return;
    setSaving(true);
    try {
      await updateProfile(update);
      // Questions, mocks and progress cached for the other test are no longer theirs.
      await queryClient.invalidateQueries();
    } catch (err) {
      toast.error('Could not save your choice', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <AnswerSelect
        aria-label="French test"
        value={test}
        disabled={saving}
        onChange={value => value !== test && void save({ frenchTest: value as FrenchTest })}
        options={FRENCH_TESTS.map(t => ({ value: t.id, label: t.label }))}
        className={SELECT_CLASS}
      />
      <AnswerSelect
        aria-label="Your French level"
        value={level}
        disabled={saving}
        onChange={value => value !== level && void save({ frenchLevel: value as FrenchLevel })}
        options={FRENCH_LEVELS.map(l => ({ value: l.id, label: `${l.label} · ${l.cefr}` }))}
        className={SELECT_CLASS}
      />
    </>
  );
}
