import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Evaluation, PracticeAttempt } from '@/lib/types';

/** One past try shown in My Score: a marked answer, an AI evaluation, or a whole passage sitting. */
export type PastTry =
  | { kind: 'attempt'; id: string; at: string; attempt: PracticeAttempt }
  | { kind: 'evaluation'; id: string; at: string; evaluation: Evaluation }
  | { kind: 'sitting'; id: string; at: string; attempts: PracticeAttempt[]; /** Questions dealt, when more than were answered. */ total?: number };

interface HistoryResponse {
  attempts?: PracticeAttempt[] | null;
  evaluations?: Evaluation[] | null;
}

export const historyKey = (questionIds: string[]) => ['practice-history', ...questionIds] as const;

/** The learner's own earlier attempts at these questions, from GET /practice/history. */
export function usePracticeHistory(questionIds: string[], enabled = true) {
  return useQuery({
    queryKey: historyKey(questionIds),
    queryFn: () =>
      api.get<HistoryResponse>(`/practice/history?${questionIds.map(id => `questionId=${encodeURIComponent(id)}`).join('&')}`),
    enabled: enabled && questionIds.length > 0,
    staleTime: 0,
  });
}

/**
 * Newest first; a passage's answers, checked together, become one sitting. setOf
 * is a submitted set's question ids: its answers are saved at one instant.
 */
export function pastTries(data: HistoryResponse | undefined, bySitting: boolean, setOf?: string[]): PastTry[] {
  const attempts = data?.attempts ?? [];
  const evaluations = data?.evaluations ?? [];
  const tries: PastTry[] = [
    ...evaluations.map(e => ({ kind: 'evaluation' as const, id: e.id, at: e.createdAt, evaluation: e })),
    ...(setOf
      ? submittedSets(attempts, setOf)
      : bySitting
      ? sittings(attempts)
      : attempts.map(a => ({ kind: 'attempt' as const, id: a.id, at: a.createdAt, attempt: a }))),
  ];
  return tries.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

function submittedSets(attempts: PracticeAttempt[], ids: string[]): PastTry[] {
  const byInstant = new Map<string, PracticeAttempt[]>();
  for (const a of attempts) byInstant.set(a.createdAt, [...(byInstant.get(a.createdAt) ?? []), a]);
  return [...byInstant].map(([at, group]) => ({
    kind: 'sitting' as const,
    id: group[0].id,
    at,
    attempts: group.sort((a, b) => ids.indexOf(a.questionId) - ids.indexOf(b.questionId)),
    total: ids.length,
  }));
}

// A passage is checked in one go, so its answers land within moments of each other.
const SITTING_GAP_MS = 10 * 60_000;

function sittings(attempts: PracticeAttempt[]): PastTry[] {
  const oldestFirst = [...attempts].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const groups: PracticeAttempt[][] = [];
  for (const a of oldestFirst) {
    const last = groups[groups.length - 1];
    const prev = last?.[last.length - 1];
    const sameSitting = prev
      && Date.parse(a.createdAt) - Date.parse(prev.createdAt) < SITTING_GAP_MS
      && !last.some(x => x.questionId === a.questionId);
    if (sameSitting) last.push(a);
    else groups.push([a]);
  }
  return groups.map(g => ({ kind: 'sitting' as const, id: g[0].id, at: g[g.length - 1].createdAt, attempts: g }));
}
