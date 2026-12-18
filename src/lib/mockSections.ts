import { AnswerSubmission, Mock, MockSection } from '@/lib/types';

/** A section sat on its own clock: `start` to `end` (not included) of the paper's questions. */
export interface TimedSection extends MockSection {
  start: number;
  end: number;
  isLast: boolean;
}

/** The sections timed one by one, as JLPT, NAT-TEST, EPS-TOPIK and TCF Canada do. Empty for a mock with one clock. */
export function timedSections(mock: Mock): TimedSection[] {
  if (mock.exam !== 'JLPT' && mock.exam !== 'EPS_TOPIK' && mock.exam !== 'FRENCH') return [];
  let start = 0;
  return mock.sections.map((section, i) => {
    const end = start + section.questionIds.length;
    const timed = { ...section, start, end, isLast: i === mock.sections.length - 1 };
    start = end;
    return timed;
  });
}

export const timedSection = (mock: Mock, index: number): TimedSection | null => timedSections(mock)[index] ?? null;

/** Where a learner is in an Institute Mock's paper, as the server keeps it. */
export interface PaperState {
  answers: AnswerSubmission[];
  section: number;
  secondsLeft: number;
  savedAt?: string;
}

/**
 * The section and time to come back to: the clock ran on while the learner was
 * away, through a section's end and into the next one if need be.
 */
export function resumeAt(mock: Mock, state: PaperState, awaySeconds: number): { section: number; secondsLeft: number } {
  const sections = timedSections(mock);
  let section = Math.min(Math.max(0, state.section), sections.length - 1);
  let secondsLeft = state.secondsLeft - Math.max(0, Math.round(awaySeconds));
  while (secondsLeft <= 0 && section < sections.length - 1) {
    section += 1;
    secondsLeft += sections[section].durationMinutes * 60;
  }
  return { section, secondsLeft: Math.max(0, secondsLeft) };
}
