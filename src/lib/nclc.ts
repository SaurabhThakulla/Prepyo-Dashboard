import { CEFR_LEVELS, FRENCH_LEVEL_CHECK_ID, type FrenchTest, type MockAttempt, type SkillType } from '@/lib/types';

/**
 * The NCLC range of a CEFR level, after the usual CEFR–CLB alignment (A1 = 1–2 … C2 = 11–12).
 * Our mocks rate a skill as a CEFR level, so this is an estimate, not IRCC's test-score table.
 */
const RANGES: Record<string, [number, number]> = {
  'Pre-A1': [0, 0], A1: [1, 2], A2: [3, 4], B1: [5, 6], B2: [7, 8], C1: [9, 10], C2: [11, 12],
};

/** Express Entry's usual bar, used when the learner set no target. */
export const DEFAULT_NCLC_TARGET = 7;

export const nclcLabel = (level?: string) => {
  const range = level ? RANGES[level] : undefined;
  if (!range) return '';
  return range[1] === 0 ? 'Below NCLC 1' : `NCLC ${range[0]}–${range[1]}`;
};

/** True when the whole range is at or above the target. */
export const reachesNclc = (level: string | undefined, target: number) => (level ? RANGES[level]?.[0] ?? 0 : 0) >= target;

export const FRENCH_SKILLS: SkillType[] = ['reading', 'listening', 'writing', 'speaking'];

/**
 * Each skill's CEFR level from the learner's latest French attempt that rated it:
 * the level check and the mocks of their own test.
 */
export function latestFrenchLevels(attempts: MockAttempt[], test: FrenchTest) {
  const prefix = test === 'TEF_CANADA' ? 'mock-tef-' : 'mock-tcf-';
  const mine = attempts
    .filter(a => a.mockId === FRENCH_LEVEL_CHECK_ID || a.mockId.startsWith(prefix))
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const levels: Partial<Record<SkillType, string>> = {};
  for (const skill of FRENCH_SKILLS) {
    const score = mine.find(a => a.skillScores[skill] != null)?.skillScores[skill];
    if (score != null) levels[skill] = CEFR_LEVELS[Math.round(score)];
  }
  return levels;
}
