import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '@/context/AppContext';
import AnswerSelect from '@/components/ui/answer-select';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api';
import { JLPT_LEVELS, jlptLevelOf, levelLabel, type JLPTLevel } from '@/lib/types';


/**
 * The learner picks their own JLPT level on Home, so no admin or institution
 * has to set it. Practice and progress then follow that level only.
 */
export default function JLPTLevelSwitch({ panel = false }: { panel?: boolean } = {}) {
  const { user, updateProfile } = useApp();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const current = jlptLevelOf(user);

  const nat = Boolean(user?.natTest);
  const choices: { level: JLPTLevel; nat: boolean }[] = [
    ...JLPT_LEVELS.map(level => ({ level, nat: false })),
    ...JLPT_LEVELS.map(level => ({ level, nat: true })),
    { level: 'JFT', nat: false },
  ];

  const choose = async (level: JLPTLevel, asNat: boolean) => {
    if ((level === current && asNat === nat) || saving) return;
    setSaving(true);
    try {
      await updateProfile({ jlptLevel: level, natTest: asNat });
      // Questions and progress cached for the other level are no longer theirs.
      await queryClient.invalidateQueries();
    } catch (err) {
      toast.error('Could not change your level', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!panel) {
    const key = (level: JLPTLevel, asNat: boolean) => (asNat ? `nat-${level}` : level);
    return (
      <AnswerSelect
        aria-label="JLPT or NAT-TEST level"
        value={key(current, nat)}
        disabled={saving}
        onChange={value => {
          const choice = choices.find(c => key(c.level, c.nat) === value);
          if (choice) void choose(choice.level, choice.nat);
        }}
        options={choices.map(({ level, nat: asNat }) => ({
          value: key(level, asNat),
          label: level === 'JFT' ? 'JFT-Basic' : `${asNat ? 'NAT-TEST' : 'JLPT'} ${levelLabel(level, asNat)}`,
        }))}
        className="h-10 w-full min-w-0 sm:w-auto sm:min-w-[10rem] rounded-xl border-0 bg-white pl-4 pr-3 font-bold text-primary shadow-sm hover:bg-white/90 focus-visible:ring-white data-[state=open]:ring-white/70"
      />
    );
  }

  return (
    <div
      role="group"
      aria-label="JLPT or NAT-TEST level"
      className="inline-flex gap-1 rounded-xl bg-slate-950/25 p-1 ring-1 ring-white/10"
    >
      {choices.map(({ level, nat: asNat }) => (
        <button
          key={levelLabel(level, asNat)}
          type="button"
          aria-label={level === 'JFT' ? 'JFT-Basic' : `${asNat ? 'NAT-TEST' : 'JLPT'} ${levelLabel(level, asNat)}`}
          aria-pressed={level === current && asNat === nat}
          disabled={saving}
          onClick={() => void choose(level, asNat)}
          className={`min-w-[3rem] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-70 ${
            level === current && asNat === nat ? 'bg-white text-primary shadow-sm dark:text-blue-900' : 'text-white/85 hover:bg-white/10'
          }`}
        >
          {levelLabel(level, asNat)}
        </button>
      ))}
    </div>
  );
}
