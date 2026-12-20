import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useApp } from '@/context/AppContext';
import { courseForExam, CourseId } from '@/data/learnCourses';
import { canAccessLearn } from '@/components/auth/LearnCourseGuard';
import { api } from '@/lib/api';
import {
  completeLesson,
  completeReview,
  currentStreak,
  EMPTY_PROGRESS,
  LearnProgress,
  mergeProgress,
  parseProgress,
} from '@/lib/learn/progress';

/**
 * The learner's place in a Learn course: Korean for EPS-TOPIK, Japanese for
 * JLPT, French for FRENCH, each with its own record.
 *
 * Kept in this browser, one record per signed-in account and course, and
 * shared through one store so the sidebar and the lesson page always agree. A
 * signed-in learner's record is also kept on the server
 * (/learn/progress?course=): it is merged in once per visit and saved after
 * every lesson or review, so progress follows them to another device. Storage
 * or the network can fail; the course then works for the visit and catches up
 * next time.
 */
const storageKey = (course: CourseId, userId: string | undefined) => `prepyo-learn-${course}-v1:${userId ?? 'guest'}`;
const courseOfKey = (key: string) => key.slice('prepyo-learn-'.length).split('-')[0] as CourseId;
const progressPath = (key: string) => `/learn/progress?course=${courseOfKey(key)}`;

const cache = new Map<string, LearnProgress>();
const listeners = new Set<() => void>();
/** Accounts whose server copy has been merged in during this visit. */
const synced = new Set<string>();

function read(key: string): LearnProgress {
  const cached = cache.get(key);
  if (cached) return cached;
  let value = EMPTY_PROGRESS;
  try {
    const raw = localStorage.getItem(key);
    if (raw) value = parseProgress(JSON.parse(raw));
  } catch {
    // Unreadable or blocked: start fresh.
  }
  cache.set(key, value);
  return value;
}

function write(key: string, value: LearnProgress) {
  cache.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Blocked: progress lasts for this visit only.
  }
  listeners.forEach(listener => listener());
}

function save(key: string, value: LearnProgress) {
  // Best effort: the browser copy is already saved, and the next visit retries.
  api.put(progressPath(key), { progress: value }).catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Merges the server's copy into this browser's once per visit, and saves the result back if it differs. */
async function syncWithServer(key: string) {
  if (synced.has(key)) return;
  synced.add(key);
  try {
    const { progress: stored } = await api.get<{ progress: unknown }>(progressPath(key));
    const server = parseProgress(stored);
    const merged = mergeProgress(read(key), server);
    write(key, merged);
    if (JSON.stringify(merged) !== JSON.stringify(server)) save(key, merged);
  } catch {
    synced.delete(key);
  }
}

/** Progress in the given course, or in the one for the learner's exam. */
export function useLearnProgress(course?: CourseId) {
  const { user, activeExam } = useApp();
  const allowed = canAccessLearn(user, activeExam, course);
  const key = storageKey(course ?? courseForExam(activeExam).id, user?.id);
  const stored = useSyncExternalStore(subscribe, () => read(key), () => EMPTY_PROGRESS);
  const progress = allowed ? stored : EMPTY_PROGRESS;

  useEffect(() => {
    if (allowed && user?.id) void syncWithServer(key);
  }, [allowed, user?.id, key]);

  const finishLesson = useCallback(
    (unitId: string, lessonId: string, mistakes: number) => {
      if (!allowed) return 0;
      const result = completeLesson(read(key), unitId, lessonId, mistakes);
      write(key, result.progress);
      if (user?.id) save(key, result.progress);
      return result.earned;
    },
    [allowed, key, user?.id],
  );

  const finishReview = useCallback(
    (results: { ko: string; correct: boolean }[]) => {
      if (!allowed) return 0;
      const result = completeReview(read(key), results);
      write(key, result.progress);
      if (user?.id) save(key, result.progress);
      return result.earned;
    },
    [allowed, key, user?.id],
  );

  return { progress, streak: currentStreak(progress), finishLesson, finishReview };
}
