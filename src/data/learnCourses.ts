import { COURSE as KOREAN_UNITS } from './learnKorean';
import { LEARN_AUDIO as KOREAN_AUDIO } from './learnKorean/audio';
import { JAPANESE_UNITS } from './learnJapanese';
import { LEARN_AUDIO_JA as JAPANESE_AUDIO } from './learnJapanese/audio';
import { FRENCH_UNITS } from './learnFrench';
import { LEARN_AUDIO_FR as FRENCH_AUDIO } from './learnFrench/audio';
import type { Unit } from './learnKorean/types';
import type { ExamType, FrenchLevel, FrenchTest, SSWField } from '@/lib/types';
import { withUnitTests } from '@/lib/learn/unitTest';

export type CourseId = 'korean' | 'japanese' | 'french';

/**
 * A beginner language course in the Learn section: a path of units and short
 * lessons for one exam's language. Every course runs on the same lesson,
 * review and progress engine; only its words and wording differ.
 */
export interface LearnCourse {
  id: CourseId;
  /** The exam the course leads to; the last unit is that exam's tasks. */
  exam: ExamType;
  /** The language taught, as a word in sentences ("in Korean"). */
  language: 'Korean' | 'Japanese' | 'French';
  /** Its BCP 47 code, for `lang` attributes and choosing a voice. */
  lang: 'ko' | 'ja' | 'fr';
  /** The menu heading: "Learn Korean". */
  title: string;
  /** The heading on the path page. */
  heading: string;
  /** One line under the menu heading. */
  tagline: string;
  /** A short paragraph under the path heading. */
  intro: string;
  units: Unit[];
  /** The unit of exam-task lessons, which the practice pages link to. */
  taskUnitId: string;
  /** Spoken course text → its stored recording's asset id. */
  audio: Record<string, string>;
}

export const LEARN_COURSES: Record<CourseId, LearnCourse> = {
  korean: {
    id: 'korean',
    exam: 'EPS_TOPIK',
    language: 'Korean',
    lang: 'ko',
    title: 'Learn Korean',
    heading: 'Learn Korean for EPS-TOPIK',
    tagline: 'Hangul to exam-ready, one small lesson at a time',
    intro:
      'Start from the alphabet. Short lessons, a few minutes each, take you through everyday and workplace Korean to every task in the test.',
    units: withUnitTests(KOREAN_UNITS, 'Korean'),
    taskUnitId: 'eps-topik',
    audio: KOREAN_AUDIO,
  },
  japanese: {
    id: 'japanese',
    exam: 'JLPT',
    language: 'Japanese',
    lang: 'ja',
    title: 'Learn Japanese',
    heading: 'Learn Japanese for JLPT N5',
    tagline: 'Hiragana to exam-ready, one small lesson at a time',
    intro:
      'Start from hiragana. Short lessons, a few minutes each, take you through katakana, everyday words, grammar and N5 kanji to every task in the test. Good for NAT-TEST 5Q too.',
    units: withUnitTests(JAPANESE_UNITS, 'Japanese'),
    taskUnitId: 'jlpt-n5',
    audio: JAPANESE_AUDIO,
  },
  french: {
    id: 'french',
    exam: 'FRENCH',
    language: 'French',
    lang: 'fr',
    title: 'Learn French',
    heading: 'Learn French for TCF & TEF Canada',
    tagline: 'Sounds to exam-ready, one small lesson at a time',
    intro:
      'Start from the sounds and accents. Short lessons, a few minutes each, take you through everyday French, grammar and the TCF/TEF Canada tasks.',
    units: withUnitTests(FRENCH_UNITS, 'French'),
    taskUnitId: 'fr-exam-tcf',
    audio: FRENCH_AUDIO,
  },
};

/** Whether an exam has a course in Learn. */
export const hasLearnCourse = (exam: ExamType) => exam === 'EPS_TOPIK' || exam === 'JLPT' || exam === 'FRENCH';

/**
 * The course for a learner's exam: Japanese for JLPT, French for FRENCH,
 * Korean otherwise, so links into /learn keep working for an admin looking
 * from another exam.
 */
export const courseForExam = (exam: ExamType): LearnCourse =>
  exam === 'JLPT' ? LEARN_COURSES.japanese : exam === 'FRENCH' ? LEARN_COURSES.french : LEARN_COURSES.korean;

/** Each SSW field's own Learn unit. */
const SSW_FIELD_UNIT: Record<SSWField, string> = {
  caregiving: 'ssw-care', food: 'ssw-food', agriculture: 'ssw-farm',
  cleaning: 'ssw-clean', foodmfg: 'ssw-foodmfg', construction: 'ssw-build', hotel: 'ssw-hotel',
};

/** The Japanese course with one SSW field's unit, or none, numbered without gaps. */
const japaneseFor = (field: SSWField | ''): LearnCourse => {
  const others = Object.values(SSW_FIELD_UNIT).filter(id => !field || id !== SSW_FIELD_UNIT[field]);
  const units = LEARN_COURSES.japanese.units.filter(unit => !others.includes(unit.id));
  return { ...LEARN_COURSES.japanese, units: units.map((unit, i) => ({ ...unit, number: i + 1 })) };
};
const JAPANESE_BY_FIELD = Object.fromEntries(
  (['', ...Object.keys(SSW_FIELD_UNIT)] as (SSWField | '')[]).map(field => [field, japaneseFor(field)]),
) as Record<SSWField | '', LearnCourse>;

/** All French taught units in order from Beginner to Advanced (20 units), before the test's own task unit. */
const ALL_FRENCH_TAUGHT_IDS: string[] = [
  // Beginner (units 1-8)
  'fr-sounds',
  'fr-articles',
  'fr-numbers',
  'fr-everyday',
  'fr-present',
  'fr-sentences',
  'fr-past-future',
  'fr-daily',
  // Intermediate (units 9-15)
  'fr-int-imperfect-future',
  'fr-int-cond-subj',
  'fr-int-preps-verbs',
  'fr-int-pronouns',
  'fr-int-adj-adv',
  'fr-int-convo-news',
  'fr-int-canada',
  // Advanced (units 16-20)
  'fr-adv-tenses-voice',
  'fr-adv-connectors-letters',
  'fr-adv-verbs-idioms',
  'fr-adv-ideas-society',
  'fr-adv-arguing',
];

/** Every French learner walks the same Beginner-to-Advanced path, ending with their own test's task unit. */
const frenchFor = (test: FrenchTest): LearnCourse => {
  const taskUnitId = test === 'TEF_CANADA' ? 'fr-exam-tef' : 'fr-exam-tcf';
  const ids = [...ALL_FRENCH_TAUGHT_IDS, taskUnitId];
  const byId = new Map(LEARN_COURSES.french.units.map(unit => [unit.id, unit]));
  const units = ids
    .map(id => byId.get(id))
    .filter((unit): unit is Unit => Boolean(unit))
    .map((unit, i) => ({ ...unit, number: i + 1 }));
  return { ...LEARN_COURSES.french, taskUnitId, units };
};

const FRENCH_BY_TEST = Object.fromEntries(
  (['TCF_CANADA', 'TEF_CANADA'] as FrenchTest[]).map(test => [test, frenchFor(test)]),
) as Record<FrenchTest, LearnCourse>;

/** The course a learner walks: JLPT by SSW field, FRENCH full Beginner→Advanced path by test. */
export const courseForLearner = (
  exam: ExamType,
  user?: { sswField?: SSWField | ''; frenchLevel?: FrenchLevel; frenchTest?: FrenchTest } | null,
): LearnCourse =>
  exam === 'JLPT'
    ? JAPANESE_BY_FIELD[user?.sswField ?? '']
    : exam === 'FRENCH'
      ? FRENCH_BY_TEST[user?.frenchTest ?? 'TCF_CANADA']
      : courseForExam(exam);

export const lessonCount = (course: LearnCourse) => course.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
