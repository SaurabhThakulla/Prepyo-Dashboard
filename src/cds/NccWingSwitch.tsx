import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api';
import { NccWing, cdsApi } from './cdsApi';
import { NCC_WINGS, cdsKeys, useNccWing } from './cdsShared';

/**
 * The cadet picks their NCC wing on Home, as CDS learners pick their academy:
 * the common subjects are the same, the wing decides the specialised ones.
 */
export default function NccWingSwitch() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const current = useNccWing(true);
  const [saving, setSaving] = useState(false);

  const choose = async (wing: NccWing) => {
    if (wing === current || saving) return;
    setSaving(true);
    try {
      await cdsApi.setWing(wing);
      queryClient.setQueryData(cdsKeys.track, (prev: object | undefined) => ({ ...prev, wing }));
    } catch (err) {
      toast.error('Could not change your NCC wing', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="group" aria-label="NCC wing" className="inline-flex rounded-xl bg-[#000080]/10 dark:bg-white/[0.06] dark:ring-1 dark:ring-white/10 p-1 backdrop-blur-sm">
      {NCC_WINGS.map(wing => (
        <button
          key={wing.id}
          type="button"
          aria-pressed={wing.id === current}
          title={wing.detail}
          disabled={saving}
          onClick={() => void choose(wing.id)}
          className={`rounded-lg px-3 py-1.5 text-sm font-bold whitespace-nowrap transition-colors disabled:opacity-70 ${
            wing.id === current ? 'bg-[#000080] text-white dark:bg-primary dark:text-white shadow-sm' : 'text-[#000080]/85 hover:bg-[#000080]/10 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white'
          }`}
        >
          {wing.label}
        </button>
      ))}
    </div>
  );
}
