import { withListening } from '../learnKorean/vocab';
import { Unit } from '../learnKorean/types';
import { FR_SOUNDS } from './sounds';
import { FR_ARTICLES } from './beginner2';
import { FR_NUMBERS } from './beginner3';
import { FR_EVERYDAY } from './beginner4';
import { FR_PRESENT } from './beginner5';
import { FR_SENTENCES } from './beginner6';
import { FR_PAST_FUTURE } from './beginner7';
import { FR_DAILY } from './beginner8';
import { FR_INT_IMPERFECT_FUTURE } from './intermediate1';
import { FR_INT_COND_SUBJ } from './intermediate2';
import { FR_INT_PREPS_VERBS } from './intermediate3';
import { FR_INT_PRONOUNS } from './intermediate4';
import { FR_INT_ADJ_ADV } from './intermediate5';
import { FR_INT_CONVO_NEWS } from './intermediate6';
import { FR_INT_CANADA } from './intermediate7';
import { FR_ADV_TENSES_VOICE } from './advanced1';
import { FR_ADV_CONNECTORS_LETTERS } from './advanced2';
import { FR_ADV_VERBS_IDIOMS } from './advanced3';
import { FR_ADV_IDEAS_SOCIETY } from './advanced4';
import { FR_ADV_ARGUING } from './advanced5';
import { FR_EXAM_TCF, FR_EXAM_TEF } from './exam';

/**
 * The complete French Learn course (TCF Canada and TEF Canada):
 * - Beginner: 8 units (96 lessons)
 * - Intermediate: 7 units (84 lessons)
 * - Advanced: 5 units (60 lessons)
 * - Exam task units (last unit on every path): TCF (18 lessons), TEF (16 lessons)
 *
 * Every taught unit gets extra listening questions via `withListening`.
 */
export const FRENCH_UNITS: Unit[] = [
  ...[
    FR_SOUNDS,
    FR_ARTICLES,
    FR_NUMBERS,
    FR_EVERYDAY,
    FR_PRESENT,
    FR_SENTENCES,
    FR_PAST_FUTURE,
    FR_DAILY,
    FR_INT_IMPERFECT_FUTURE,
    FR_INT_COND_SUBJ,
    FR_INT_PREPS_VERBS,
    FR_INT_PRONOUNS,
    FR_INT_ADJ_ADV,
    FR_INT_CONVO_NEWS,
    FR_INT_CANADA,
    FR_ADV_TENSES_VOICE,
    FR_ADV_CONNECTORS_LETTERS,
    FR_ADV_VERBS_IDIOMS,
    FR_ADV_IDEAS_SOCIETY,
    FR_ADV_ARGUING,
  ].map(withListening),
  FR_EXAM_TCF,
  FR_EXAM_TEF,
];
