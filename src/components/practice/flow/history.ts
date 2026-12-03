import { useQueries, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { READING_TYPES } from '@/lib/readingTypes';
import type { AnswerSubmission, Evaluation, PracticeAttempt, Question } from '@/lib/types';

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

export function sittings(attempts: PracticeAttempt[]): PastTry[] {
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

/** Answered questions' reviews (key, script), cached with the single result pop-up's; only answered ones can be fetched. */
export function useReviews(questionIds: string[], enabled = true): { reviews: Record<string, Question>; loading: boolean } {
  const results = useQueries({
    queries: questionIds.map(id => ({
      queryKey: ['practice-review', id],
      queryFn: () => api.get<{ review: Question }>(`/practice/questions/${encodeURIComponent(id)}/review`),
      enabled,
      staleTime: Infinity,
      retry: false,
    })),
  });
  const reviews: Record<string, Question> = {};
  results.forEach((r, i) => {
    if (r.data?.review) reviews[questionIds[i]] = r.data.review;
  });
  return { reviews, loading: results.some(r => r.isLoading) };
}

const NO_ANSWER = '(no answer)'; // scoring.orPlaceholder

/** Gap-fill answers as stored with an attempt ("1: morning, 2: bakery" or "b1: morning"), keyed by blank id. */
export function blanksFromDisplay(review: Question | undefined, shown: string | undefined): Record<string, string> | undefined {
  const blanks = review?.blanks ?? [];
  if (blanks.length === 0 || !shown) return undefined;
  const given: Record<string, string> = {};
  for (const part of shown.split(',')) {
    const m = part.trim().match(/^(\w+):\s*(.*)$/);
    if (!m) continue;
    const id = /^\d+$/.test(m[1]) ? blanks[Number(m[1]) - 1]?.id : m[1];
    if (id) given[id] = m[2] === NO_ANSWER ? '' : m[2];
  }
  return Object.keys(given).length > 0 ? given : undefined;
}

/** A stored answer (scoring's UserDisplay: "A, C", "b1: x", "A → C → B", typed text) back as the submission it was. */
export function submissionFromDisplay(question: Question, shown: string | undefined): AnswerSubmission {
  const questionId = question.id;
  const r = (shown ?? '').trim();
  if (!r || r === NO_ANSWER) return { questionId };
  if (question.blanks?.length) return { questionId, blankResponses: blanksFromDisplay(question, r) ?? {} };
  if (question.typeId === READING_TYPES.reorderParagraphs) return { questionId, selectedOptions: r.split('→').map(s => s.trim()).filter(Boolean) };
  if (question.options?.length) return { questionId, selectedOptions: r.split(',').map(s => s.trim()).filter(Boolean) };
  return { questionId, textResponse: r };
}

/** The attempt and evaluation ids behind one row, so deleting a sitting deletes all its answers. */
export function tryIds(t: PastTry): { attemptIds: string[]; evaluationIds: string[] } {
  if (t.kind === 'evaluation') return { attemptIds: [], evaluationIds: [t.id] };
  return { attemptIds: t.kind === 'attempt' ? [t.id] : t.attempts.map(a => a.id), evaluationIds: [] };
}

type Learner = { learner: number };

/**
 * Other learners' recent tries at these questions, from GET /practice/community:
 * scores only, anonymous. Each learner's answers are grouped as their own would be.
 */
export function useCommunity(questionIds: string[], bySitting: boolean, setOf: string[] | undefined, enabled: boolean) {
  const query = useQuery({
    queryKey: ['practice-community', ...questionIds],
    queryFn: () =>
      api.get<{ attempts: (PracticeAttempt & Learner)[]; evaluations: (Evaluation & Learner)[] }>(
        `/practice/community?${questionIds.map(id => `questionId=${encodeURIComponent(id)}`).join('&')}`,
      ),
    enabled: enabled && questionIds.length > 0,
    staleTime: 60_000,
  });
  const byLearner = new Map<number, HistoryResponse & { attempts: PracticeAttempt[]; evaluations: Evaluation[] }>();
  const of = (n: number) => byLearner.get(n) ?? byLearner.set(n, { attempts: [], evaluations: [] }).get(n)!;
  for (const a of query.data?.attempts ?? []) of(a.learner).attempts.push(a);
  for (const e of query.data?.evaluations ?? []) of(e.learner).evaluations.push(e);
  const tries = [...byLearner.values()]
    .flatMap(h => pastTries(h, bySitting, setOf))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, 30);
  return { ...query, tries };
}
