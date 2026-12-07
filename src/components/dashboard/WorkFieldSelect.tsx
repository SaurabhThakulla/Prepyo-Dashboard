import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useApp } from '@/context/AppContext';
import AnswerSelect from '@/components/ui/answer-select';
import { useToast } from '@/components/ui/toast';
import { errorMessage } from '@/lib/api';
import { EPS_FIELDS, SSW_FIELDS, type EPSField, type SSWField } from '@/lib/types';

/**
 * The learner picks the field of work they are going for. EPS-TOPIK's test is
 * the same for every field; the choice adds that field's own practice set. For
 * JLPT it is the SSW field, which also adds that field's Learn unit.
 */
export default function WorkFieldSelect({ exam }: { exam: 'EPS_TOPIK' | 'JLPT' }) {
  const { user, updateProfile } = useApp();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const ssw = exam === 'JLPT';

  const choose = async (field: string) => {
    setSaving(true);
    try {
      await updateProfile(ssw ? { sswField: field as SSWField | '' } : { epsField: field as EPSField | '' });
      // Questions cached for the other field are no longer theirs.
      await queryClient.invalidateQueries();
    } catch (err) {
      toast.error('Could not change your field', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const chosen = (ssw ? user?.sswField : user?.epsField) ?? '';
  const none = chosen ? 'No field' : ssw ? 'Choose your SSW field' : 'Choose your field';

  return (
    <AnswerSelect
      aria-label={ssw ? 'Your SSW field' : 'Your field of work'}
      value={chosen}
      disabled={saving}
      onChange={field => field !== chosen && void choose(field)}
      options={[{ value: '', label: none }, ...(ssw ? SSW_FIELDS : EPS_FIELDS).map(f => ({ value: f.id, label: f.label }))]}
      className="h-10 w-full min-w-0 sm:w-auto sm:min-w-[13rem] rounded-xl border-0 bg-white pl-4 pr-3 font-bold text-primary shadow-sm hover:bg-white/90 focus-visible:ring-white data-[state=open]:ring-white/70"
    />
  );
}
