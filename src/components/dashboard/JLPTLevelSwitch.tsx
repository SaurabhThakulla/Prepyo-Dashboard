import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api';
import { JLPT_LEVELS, jlptLevelOf, levelLabel, type JLPTLevel } from '@/lib/types';

// shortcut: a placeholder that only says "coming soon"; replace with a real choice when JFT-Basic exists.
const PLANNED = [{ label: 'JFT', name: 'JFT-Basic' }];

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
  const choices = [...JLPT_LEVELS.map(level => ({ level, nat: false })), ...JLPT_LEVELS.map(level => ({ level, nat: true }))];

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

  return (
    <div
      role="group"
      aria-label="JLPT or NAT-TEST level"
      className={
        panel
          ? 'inline-flex gap-1 rounded-xl bg-slate-950/25 p-1 ring-1 ring-white/10'
          : 'grid grid-cols-5 gap-1 rounded-xl bg-white/15 p-1 backdrop-blur-sm sm:inline-flex'
      }
    >
      {choices.map(({ level, nat: asNat }) => (
        <button
          key={levelLabel(level, asNat)}
          type="button"
          aria-label={`${asNat ? 'NAT-TEST' : 'JLPT'} ${levelLabel(level, asNat)}`}
          aria-pressed={level === current && asNat === nat}
          disabled={saving}
          onClick={() => void choose(level, asNat)}
          className={`${panel ? 'min-w-[3rem]' : 'sm:min-w-[3.5rem]'} rounded-lg px-3 py-1.5 ${panel ? 'text-xs' : 'text-sm'} font-bold transition-colors disabled:opacity-70 ${
            level === current && asNat === nat ? 'bg-white text-primary shadow-sm dark:text-blue-900' : 'text-white/85 hover:bg-white/10'
          }`}
        >
          {levelLabel(level, asNat)}
        </button>
      ))}
      {PLANNED.map(test => (
        <button
          key={test.label}
          type="button"
          aria-label={`${test.name}, coming soon`}
          title={`${test.name}, coming soon`}
          onClick={() => toast.info(`${test.name} is coming soon`)}
          className="flex flex-col items-center justify-center rounded-lg px-2 py-1 leading-none text-white/75 transition-colors hover:bg-white/10 sm:min-w-[3.5rem]"
        >
          <span className="text-sm font-bold">{test.label}</span>
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide">Soon</span>
        </button>
      ))}
    </div>
  );
}
