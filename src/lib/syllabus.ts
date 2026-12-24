import syllabusData from '@/data/syllabus-topics.json';
import { ExamType, FrenchLevel, FrenchTest, IELTSModule, JLPTLevel, SkillType } from '@/lib/types';

export const SYLLABUS: Record<ExamType, Partial<Record<SkillType, string[]>>> = {
  IELTS: {
    reading: syllabusData.exams.IELTS.skills.reading.topics.map(t => t.name),
    writing: syllabusData.exams.IELTS.skills.writing.topics.map(t => t.name),
    listening: syllabusData.exams.IELTS.skills.listening.topics.map(t => t.name),
    speaking: syllabusData.exams.IELTS.skills.speaking.topics.map(t => t.name),
  },
  PTE: {
    reading: syllabusData.exams.PTE.skills.reading.topics.map(t => t.name),
    writing: syllabusData.exams.PTE.skills.writing.topics.map(t => t.name),
    listening: syllabusData.exams.PTE.skills.listening.topics.map(t => t.name),
    speaking: syllabusData.exams.PTE.skills.speaking.topics.map(t => t.name),
  },
  // EPS-TOPIK has no speaking or writing section, so those skills are absent
  // and the practice menu shows only Reading and Listening.
  EPS_TOPIK: {
    reading: syllabusData.exams.EPS_TOPIK.skills.reading.topics.map(t => t.name),
    listening: syllabusData.exams.EPS_TOPIK.skills.listening.topics.map(t => t.name),
  },
  // JLPT's vocabulary and grammar share the reading score, so they sit under Reading.
  JLPT: {
    reading: syllabusData.exams.JLPT.skills.reading.topics.map(t => t.name),
    listening: syllabusData.exams.JLPT.skills.listening.topics.map(t => t.name),
  },
  CDS: {
    reading: [],
    listening: [],
  },
  NCC: {
    reading: [],
    listening: [],
  },
  // Beginner grammar, a task per chapter of the McGraw-Hill book (000346); TCF/TEF tasks follow (TCF_TEF_PLAN.md).
  FRENCH: {
    reading: syllabusData.exams.FRENCH.skills.reading.topics.map(t => t.name),
    listening: syllabusData.exams.FRENCH.skills.listening.topics.map(t => t.name),
    writing: syllabusData.exams.FRENCH.skills.writing.topics.map(t => t.name),
    speaking: syllabusData.exams.FRENCH.skills.speaking.topics.map(t => t.name),
  },
};

/**
 * The official instruction line for a task, where the exam prints one in its
 * own language (EPS-TOPIK's Korean 지시문, JLPT's Japanese one). Undefined for
 * tasks without one.
 */
export function taskInstruction(exam: ExamType, skill: SkillType, key: string): string | undefined {
  const examData = (syllabusData.exams as Record<string, any>)[exam];
  const topics = (examData?.skills as Record<string, { topics: (Topic & { instruction?: string })[] }> | undefined)?.[skill]?.topics ?? [];
  return topics.find(topic => matchesTypeKey(topic.name, key))?.instruction;
}

/** What a task asks of the learner, in one plain line, for the practice hub's cards. */
export function taskSummary(exam: ExamType, skill: SkillType, name: string): string | undefined {
  const examData = (syllabusData.exams as Record<string, any>)[exam];
  const topics = (examData?.skills as Record<string, { topics: (Topic & { simpleDescription?: string })[] }> | undefined)?.[skill]?.topics ?? [];
  return (
    topics.find(topic => topic.name === name || matchesTypeKey(topic.name, name))?.simpleDescription ??
    partsOf(exam, skill).find(part => part.name === name || matchesTypeKey(part.name, name))?.simpleDescription
  );
}

/** level: the one JLPT level a task is set at, when it is not set at both. frenchLevel: a French topic's, beginner when unset. everyLevel: a French topic listed whatever the learner's level. */
type Topic = { name: string; typeId?: string; module?: string; level?: JLPTLevel; test?: FrenchTest; frenchLevel?: FrenchLevel; everyLevel?: boolean };

const FRENCH_LEVEL_ORDER: FrenchLevel[] = ['beginner', 'intermediate', 'advanced'];

const frenchTopic = (name: string) =>
  Object.values(syllabusData.exams.FRENCH.skills as Record<string, { topics: Topic[] }>).flatMap(s => s.topics).find(t => t.name === name);

/** The type id behind a French grammar topic's `?type=` key, to ask the server for that topic alone. */
export const frenchTypeId = (key?: string | null): string | undefined =>
  (syllabusData.exams.FRENCH.skills.reading.topics as Topic[]).find(t => t.typeId && (t.typeId === key || matchesTypeKey(t.name, key)))?.typeId;

/** A French topic's level, beginner when unset. */
export const frenchLevelOf = (name: string): FrenchLevel => frenchTopic(name)?.frenchLevel ?? 'beginner';

/**
 * French practice for the learner's level. Writing and speaking keep every task,
 * since each candidate sits them all, with the nearest level first. Reading and
 * listening keep only the nearest level there is, unless showAll, plus the
 * picture topics (everyLevel), last. hidden counts the topics left out.
 */
export function forFrenchLevel(
  skill: SkillType, names: string[], level: FrenchLevel, showAll: boolean,
): { names: string[]; hidden: number } {
  const rank = (l: FrenchLevel) => FRENCH_LEVEL_ORDER.indexOf(l);
  const distance = (name: string) => Math.abs(rank(frenchLevelOf(name)) - rank(level));
  const sorted = [...names].sort((a, b) => distance(a) - distance(b));
  if (showAll || skill === 'writing' || skill === 'speaking') return { names: sorted, hidden: 0 };
  const nearest = Math.min(...names.map(distance));
  const kept = sorted.filter(name => distance(name) === nearest || frenchTopic(name)?.everyLevel);
  return { names: kept, hidden: names.length - kept.length };
}

/** The parts a learner picks a skill by (IELTS Writing's Task 1 and 2, Reading's Part 1-3), if any. */
const partsOf = (exam: ExamType, skill: SkillType): { name: string; simpleDescription?: string }[] => {
  const examData = (syllabusData.exams as Record<string, any>)[exam];
  return (examData?.skills as Record<string, { parts?: { name: string; simpleDescription?: string }[] }> | undefined)?.[skill]?.parts ?? [];
};

/**
 * The task names a learner is offered: the whole syllabus, less the other
 * IELTS module's own tasks. Academic learners describe a visual in Writing
 * Task 1; General Training learners write a letter. A skill split into parts
 * is offered by part instead (IELTS Writing's Task 1 and 2, Reading's Part
 * 1-3); the question list then filters by task type inside it. JLPT's Word
 * Usage is set from N4 up.
 */
export function syllabusFor(
  exam: ExamType, skill: SkillType, module: IELTSModule = 'academic', level: JLPTLevel = 'N5', frenchTest: FrenchTest = 'TCF_CANADA',
): string[] {
  const examData = (syllabusData.exams as Record<string, any>)[exam];
  const topics = (examData?.skills as Record<string, { topics: Topic[] }> | undefined)?.[skill]?.topics ?? [];
  const parts = partsOf(exam, skill);
  if (parts.length > 0) return parts.map(part => part.name);
  // A topic with no level is JLPT's, for N5 and N4; JFT-Basic has only its own.
  // A French writing, speaking or picture-listening task is TCF's or TEF's: a learner sees their own test's.
  return topics
    .filter(topic => (!topic.module || topic.module === module) && (topic.level ? topic.level === level : level !== 'JFT'))
    .filter(topic => !topic.test || topic.test === frenchTest)
    .map(topic => topic.name);
}

export const typeKey = (name?: string | null) =>
  (name ?? '')
    .toLowerCase()
    .replace(/\b(and|or|the)\b/g, '')
    .replace(/[^a-z0-9]/g, '');

export const normalizeTypeKey = (value?: string | null): string => {
  if (!value) return '';
  let v = typeKey(value).replace(/^summarise/, 'summarize');
  // Normalize synonyms for MCQ / Multiple Type / Multiple Choice
  v = v
    .replace(/multipletype/g, 'multiplechoice')
    .replace(/mcq/g, 'multiplechoice')
    .replace(/answers$/g, 'answer')
    .replace(/paragraphs$/g, 'paragraph');
  return v;
};

/** Compare display names and existing URL keys without changing generated links. */
export const matchesTypeKey = (name?: string | null, key?: string | null): boolean => {
  if (!name || !key) return false;
  const normName = normalizeTypeKey(name);
  const normKey = normalizeTypeKey(key);
  if (!normName || !normKey) return false;

  if (normName === normKey) return true;

  // An IELTS Writing part ("task1") takes every task in it, by type id: ielts-writing-task1-figure.
  if (/^task[12]$/.test(normKey) && normName.includes(`writing${normKey}`)) return true;

  // Single vs Multiple must strictly never cross-match
  const nameIsSingle = normName.includes('single') || normName.includes('mcsa');
  const keyIsSingle = normKey.includes('single') || normKey.includes('mcsa');
  const nameIsMulti = normName.includes('multipleanswer') || normName.includes('multianswer') || normName.includes('mcma');
  const keyIsMulti = normKey.includes('multipleanswer') || normKey.includes('multianswer') || normKey.includes('mcma');

  if ((nameIsSingle && keyIsMulti) || (nameIsMulti && keyIsSingle)) {
    return false;
  }

  // Handle task ID matching e.g. pte-listening-mcsa <-> mcqsingleanswer
  if (normName.includes('mcsa') && keyIsSingle) return true;
  if (normName.includes('mcma') && keyIsMulti) return true;
  if (normKey.includes('mcsa') && nameIsSingle) return true;
  if (normKey.includes('mcma') && nameIsMulti) return true;

  return false;
};

/** The syllabus name behind a `?type=` key, for headings and empty states. */
export const typeLabel = (exam: ExamType, skill: SkillType, key: string) =>
  (SYLLABUS[exam]?.[skill] ?? []).find(name => matchesTypeKey(name, key)) ??
  partsOf(exam, skill).find(part => matchesTypeKey(part.name, key))?.name;
