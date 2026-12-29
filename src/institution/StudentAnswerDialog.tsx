import { useQuery } from '@tanstack/react-query';
import PracticeResultDialog from '@/components/practice/PracticeResultDialog';
import { api } from '@/lib/api';
import type { Evaluation, PracticeAttempt, Question } from '@/lib/types';
import type { LearnerBase, StudentActivity } from './api';

type Item = StudentActivity['recent'][number];

interface Answers {
  attempts: PracticeAttempt[];
  evaluations: Evaluation[];
  review: Question;
}

const closest = <T extends { createdAt: string }>(list: T[], at: string) =>
  [...list].sort((a, b) => Math.abs(Date.parse(a.createdAt) - Date.parse(at)) - Math.abs(Date.parse(b.createdAt) - Date.parse(at)))[0];

/** A student's answer as the result card their own history shows, for the consultancy or Prepyo admin. */
export default function StudentAnswerDialog({ studentId, item, onClose, base = '/institution/students' }: { studentId: string; item: Item; onClose: () => void; base?: LearnerBase }) {
  // The privacy page keeps recordings to the learner, so the Prepyo admin gets no player.
  const canListen = base === '/institution/students';
  const answers = useQuery({
    queryKey: ['institution-student-answers', studentId, item.questionId],
    queryFn: () => api.get<Answers>(`${base}/${studentId}/answers/${encodeURIComponent(item.questionId ?? '')}`),
    staleTime: 60_000,
    retry: false,
  });
  if (!answers.data) {
    return answers.isError ? (
      <p className="text-rose-600 dark:text-rose-400">This answer could not be loaded.</p>
    ) : null;
  }
  const { attempts, evaluations, review } = answers.data;
  // A spoken or written answer's full marking (and recording) is its AI evaluation.
  const rated = (item.skill === 'speaking' || item.skill === 'writing') && evaluations.length > 0;
  const attempt = !rated && attempts.length ? closest(attempts, item.at) : undefined;
  const found = !attempt && evaluations.length ? closest(evaluations, item.at) : undefined;
  const evaluation = found && !canListen ? { ...found, hasRecording: false } : found;
  return (
    <PracticeResultDialog
      title={`${item.title || item.task || 'Answer'} · ${new Date(item.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`}
      description="How this answer was marked, with the right answer."
      result={{ attempt, evaluation, review, xpAwarded: 0 }}
      recording={null}
      coach={false}
      recordingUrl={evaluation?.hasRecording ? `/api/v1/institution/students/${studentId}/recordings/${encodeURIComponent(evaluation.id)}` : undefined}
      open
      onOpenChange={o => !o && onClose()}
    />
  );
}
