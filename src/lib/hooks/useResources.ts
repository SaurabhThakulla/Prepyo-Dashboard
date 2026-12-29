import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { CheckoutOptions } from '@/lib/paddle';
import {
  Evaluation,
  ExamType,
  Mistake,
  MistakeAnalytics,
  Mock,
  MockAttempt,
  Pagination,
  PracticeAttempt,
  Question,
  SkillType,
  SubscriptionPlan,
} from '@/lib/types';

/**
 * One hook per API resource.
 *
 * Each is a thin `useQuery` wrapper, so any two components asking for the same
 * resource share a request and a cache entry. Add a resource here rather than
 * calling `api.get` from a component.
 *
 * Nothing here seeds a first render with invented content. A hook that has not
 * loaded reports pending, and one that failed reports its error — which is what
 * lets a page say so instead of showing numbers nobody earned.
 */

export function useMocks(exam: ExamType, variant?: string) {
  return useQuery({
    queryKey: queryKeys.mocks(exam, variant),
    queryFn: () => api.get<{ mocks: Mock[] }>('/mocks', { exam }),
  });
}

export function useMockAttempts() {
  return useQuery({
    queryKey: queryKeys.mockAttempts(),
    queryFn: () => api.get<{ attempts: MockAttempt[] }>('/mocks/attempts'),
  });
}

export function useMistakeAnalytics(exam: ExamType, period: 'weekly' | 'monthly') {
  return useQuery({
    queryKey: queryKeys.mistakeAnalytics(exam, period),
    queryFn: () =>
      api.get<{ analytics: MistakeAnalytics }>('/mistakes/analytics', {
        exam,
        period,
      }),
  });
}

export function useMistakes(
  exam: ExamType,
  skill: string,
  unresolvedOnly: boolean,
  period?: 'weekly' | 'monthly'
) {
  return useQuery({
    queryKey: queryKeys.mistakes(exam, skill, unresolvedOnly, period),
    queryFn: () =>
      api.get<{ mistakes: Mistake[]; pagination: Pagination }>('/mistakes', {
        exam,
        skill: skill === 'all' ? undefined : skill,
        unresolved: unresolvedOnly ? 'true' : undefined,
        period: period ?? 'weekly',
      }),
  });
}

export function usePracticeAttempts(exam?: ExamType, skill?: string) {
  return useQuery({
    queryKey: ['practice-attempts', exam, skill],
    queryFn: () =>
      api.get<{ attempts: PracticeAttempt[]; pagination: Pagination }>('/practice/attempts', {
        exam,
        skill: skill === 'all' ? undefined : skill,
        limit: 100,
      }),
  });
}

// The server's largest page. A skill can hold more questions than this (IELTS
// Speaking has over 300), so callers read every page, not just the first.
const QUESTION_PAGE_SIZE = 200;
const QUESTION_PAGES_AT_ONCE = 4;

/** Every question of a skill, or of one of its types: the first page, then the rest a few pages at a time. */
export async function fetchAllQuestions(exam: ExamType, skill: SkillType, typeId?: string): Promise<{ questions: Question[] }> {
  const read = (offset: number) =>
    api.get<{ questions: Question[]; pagination?: Pagination }>('/questions', { exam, skill, typeId, limit: QUESTION_PAGE_SIZE, offset });
  const first = await read(0);
  const all = [...(first.questions ?? [])];
  const total = first.pagination?.total ?? 0;
  for (let offset = QUESTION_PAGE_SIZE; offset < total; offset += QUESTION_PAGE_SIZE * QUESTION_PAGES_AT_ONCE) {
    const offsets = Array.from({ length: QUESTION_PAGES_AT_ONCE }, (_, i) => offset + i * QUESTION_PAGE_SIZE);
    const pages = await Promise.all(offsets.filter(o => o < total).map(read));
    all.push(...pages.flatMap(page => page.questions ?? []));
  }
  return { questions: all };
}

export function useQuestions(exam: ExamType, skill: SkillType, variant?: string) {
  return useQuery({
    queryKey: queryKeys.questions(exam, skill, variant),
    queryFn: () => fetchAllQuestions(exam, skill),
  });
}

export function useEvaluationHistory(limit = 5) {
  return useQuery({
    queryKey: queryKeys.evaluations(limit),
    queryFn: () => api.get<{ evaluations: Evaluation[] }>('/evaluations', { limit }),
  });
}

/**
 * Prices must match what checkout charges, so this one never had a fixture even
 * when the others did. See src/pages/SubscriptionPage.tsx.
 */
export function useSubscriptionPlans() {
  return useQuery({
    queryKey: queryKeys.subscriptionPlans(),
    queryFn: () => api.get<{ plans: SubscriptionPlan[]; mockPacks?: SubscriptionPlan[] }>('/subscriptions/plans'),
    // Prices change rarely and are the same for everyone.
    staleTime: 10 * 60_000,
  });
}

/** The learner's country and Paddle's setup, which pick the checkout (lib/paddle.ts). */
export function useCheckoutOptions() {
  return useQuery({
    queryKey: queryKeys.checkoutOptions(),
    queryFn: () => api.get<CheckoutOptions>('/subscriptions/checkout-options'),
    staleTime: 30 * 60_000,
  });
}
