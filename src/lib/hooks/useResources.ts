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
const QUESTION_MAX_PAGES = 20;

/** Every question of a skill, read a page at a time. */
export async function fetchAllQuestions(exam: ExamType, skill: SkillType): Promise<{ questions: Question[] }> {
  const all: Question[] = [];
  for (let page = 0; page < QUESTION_MAX_PAGES; page++) {
    const data = await api.get<{ questions: Question[] }>('/questions', {
      exam, skill, limit: QUESTION_PAGE_SIZE, offset: page * QUESTION_PAGE_SIZE,
    });
    const batch = data.questions ?? [];
    all.push(...batch);
    if (batch.length < QUESTION_PAGE_SIZE) break;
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
