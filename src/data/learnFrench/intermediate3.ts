import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Intermediate unit 3: prepositions (à, de, en, chez, depuis/pendant/pour),
 * infinitive constructions, imperative with pronouns, present participle and gerund.
 */
export const FR_INT_PREPS_VERBS: Unit = {
  id: 'fr-int-preps-verbs',
  number: 3,
  title: 'Prepositions and Verb Forms',
  description: 'Choose the right preposition, link verbs with à or de, use depuis vs pendant vs pour, and form the gerund.',
  emoji: '🔗',
  lessons: [
    vocabLesson('duration-preps', 'Since, during and for', 'depuis, pendant and pour explained cleanly', [
      { ko: 'depuis deux ans', roman: 'duh-pwee duh ZAHN', en: 'for two years (still ongoing)' },
      { ko: 'pendant deux ans', roman: 'pahn-dahn duh ZAHN', en: 'for two years (completed or whole duration)' },
      { ko: 'pour deux semaines', roman: 'poor duh suh-MEHN', en: 'for two weeks (future plan)' },
      { ko: 'il y a trois mois', roman: 'eel ya trwa MWAH', en: 'three months ago' },
      { ko: 'dans dix minutes', roman: 'dahn dee mee-NOOT', en: 'in ten minutes (from now)' },
      { ko: 'en deux heures', roman: 'ahn duh ZUHR', en: 'in two hours (time taken)' },
    ], F),
    vocabLesson('place-preps-b1', 'Prepositions with places', 'Countries, cities and people', [
      { ko: 'au Canada', roman: 'oh ka-na-DAH', en: 'in / to Canada', note: 'Masculine countries take au.' },
      { ko: 'en France', roman: 'ahn FRAHNSS', en: 'in / to France', note: 'Feminine countries take en.' },
      { ko: 'aux États-Unis', roman: 'oh zay-ta-zoo-NEE', en: 'in / to the United States', note: 'Plural countries take aux.' },
      { ko: 'chez le médecin', roman: 'shay luh mehd-SEHN', en: 'at the doctor’s office' },
      { ko: 'entre', roman: 'AHN-truh', en: 'between' },
      { ko: 'vers', roman: 'VEHR', en: 'toward; around (time)' },
    ], F),
    vocabLesson('verbs-with-a', 'Verbs followed by à', 'Memorize the à link with these common verbs', [
      { ko: 'commencer à', roman: 'koh-mahn-say AH', en: 'to begin to' },
      { ko: 'réussir à', roman: 'ray-oo-seer AH', en: 'to succeed in' },
      { ko: 'apprendre à', roman: 'a-prahn-druh AH', en: 'to learn to' },
      { ko: 'aider à', roman: 'eh-day AH', en: 'to help to' },
      { ko: 'penser à', roman: 'pahn-say AH', en: 'to think about' },
      { ko: "s'intéresser à", roman: 'sehn-tay-reh-say AH', en: 'to be interested in' },
    ], F),
    vocabLesson('verbs-with-de', 'Verbs followed by de', 'Memorize the de link with these common verbs', [
      { ko: 'décider de', roman: 'day-see-day DUH', en: 'to decide to' },
      { ko: 'arrêter de', roman: 'a-reh-tay DUH', en: 'to stop doing' },
      { ko: 'oublier de', roman: 'oo-blee-ay DUH', en: 'to forget to' },
      { ko: 'refuser de', roman: 'ruh-foo-zay DUH', en: 'to refuse to' },
      { ko: 'promettre de', roman: 'proh-meh-truh DUH', en: 'to promise to' },
      { ko: 'avoir besoin de', roman: 'a-vwahr buh-zwehn DUH', en: 'to need to' },
    ], F),
    vocabLesson('verbs-no-prep', 'Verbs with NO preposition', 'No à or de before the next infinitive', [
      { ko: 'préférer', roman: 'pray-fay-RAY', en: 'to prefer' },
      { ko: 'espérer', roman: 'ehs-pay-RAY', en: 'to hope' },
      { ko: 'compter', roman: 'kohn-TAY', en: 'to intend; to count' },
      { ko: 'oser', roman: 'oh-ZAY', en: 'to dare' },
      { ko: 'sembler', roman: 'sahm-BLAY', en: 'to seem' },
      { ko: 'devoir', roman: 'duh-VWAHR', en: 'to have to' },
    ], F),
    vocabLesson('infinitive-past', 'Past infinitive', 'après avoir / après être + past participle', [
      { ko: 'après avoir travaillé', roman: 'a-preh za-vwahr tra-va-YAY', en: 'after working' },
      { ko: 'après être arrivé', roman: 'a-preh zeh-truh a-ree-VAY', en: 'after arriving' },
      { ko: 'merci de m’avoir aidé', roman: 'mehr-see duh ma-vwahr eh-DAY', en: 'thank you for helping me' },
      { ko: 'sans avoir vu', roman: 'sahn za-vwahr VOO', en: 'without having seen' },
      { ko: 'pour réussir', roman: 'poor ray-oo-SEER', en: 'in order to succeed' },
      { ko: 'au lieu de', roman: 'oh lyuh DUH', en: 'instead of' },
    ], F),
    vocabLesson('gerund-en-ant', 'The gerund (en + -ant)', 'Express "while doing" or "by doing"', [
      { ko: 'en travaillant', roman: 'ahn tra-va-YAHN', en: 'while working; by working' },
      { ko: 'en écoutant', roman: 'ahn nay-koo-TAHN', en: 'while listening' },
      { ko: 'en marchant', roman: 'ahn mar-SHAHN', en: 'while walking' },
      { ko: 'en lisant', roman: 'ahn lee-ZAHN', en: 'by reading' },
      { ko: 'en faisant', roman: 'ahn fuh-ZAHN', en: 'while doing' },
      { ko: 'en allant', roman: 'ahn na-LAHN', en: 'while going' },
    ], F),
    vocabLesson('pres-participle', 'Present participle (-ant)', 'Irregular stems: étant, ayant, sachant', [
      { ko: 'étant donné', roman: 'ay-tahn doh-NAY', en: 'given that' },
      { ko: 'ayant', roman: 'eh-YAHN', en: 'having' },
      { ko: 'sachant', roman: 'sa-SHAHN', en: 'knowing' },
      { ko: 'souriant', roman: 'soo-RYAHN', en: 'smiling' },
      { ko: 'intéressant', roman: 'ehn-tay-reh-SAHN', en: 'interesting' },
      { ko: 'tout en parlant', roman: 'too tahn par-LAHN', en: 'all while speaking' },
    ], F),
    vocabLesson('imperative-b1', 'Imperative with pronouns', 'Affirmative puts the pronoun after with a hyphen', [
      { ko: 'donne-le-moi', roman: 'dohn-luh-MWAH', en: 'give it to me' },
      { ko: 'dites-moi', roman: 'deet-MWAH', en: 'tell me (polite)' },
      { ko: 'ne le faites pas', roman: 'nuh luh feht PAH', en: 'do not do it' },
      { ko: 'parlons-en', roman: 'par-lohn-ZAHN', en: 'let us talk about it' },
      { ko: 'vas-y', roman: 'va-ZEE', en: 'go ahead' },
      { ko: 'attendez-moi', roman: 'a-tahn-day-MWAH', en: 'wait for me' },
    ], F),
    vocabLesson('prep-phrases-b1', 'Useful prepositional phrases', 'Add precision to essays and reports', [
      { ko: 'grâce à', roman: 'grahss AH', en: 'thanks to (positive)' },
      { ko: 'à cause de', roman: 'ah kohz DUH', en: 'because of (negative)' },
      { ko: 'malgré', roman: 'mal-GRAY', en: 'despite; in spite of' },
      { ko: 'selon', roman: 'suh-LOHN', en: 'according to' },
      { ko: 'en face de', roman: 'ahn fas DUH', en: 'across from' },
      { ko: 'loin de', roman: 'lwehn DUH', en: 'far from' },
    ], F),
    vocabLesson('prep-transport-b1', 'Prepositions for transport', 'en for enclosed, à for open or on foot', [
      { ko: 'en voiture', roman: 'ahn vwa-TOOR', en: 'by car' },
      { ko: 'en train', roman: 'ahn TREHN', en: 'by train' },
      { ko: 'en avion', roman: 'ahn na-VYOHN', en: 'by plane' },
      { ko: 'à pied', roman: 'ah PYAY', en: 'on foot' },
      { ko: 'à vélo', roman: 'ah vay-LOH', en: 'by bicycle' },
      { ko: 'en métro', roman: 'ahn may-TROH', en: 'by subway' },
    ], F),
    vocabLesson('causative-faire', 'Having something done (faire + verb)', 'Describe repairs and services', [
      { ko: 'faire réparer', roman: 'fehr ray-pa-RAY', en: 'to have repaired' },
      { ko: 'faire construire', roman: 'fehr kohn-STRWEER', en: 'to have built' },
      { ko: 'faire venir', roman: 'fehr vuh-NEER', en: 'to send for; to summon' },
      { ko: 'se faire couper les cheveux', roman: 'suh fehr koo-pay lay shuh-VUH', en: 'to get a haircut' },
      { ko: 'laisser tomber', roman: 'leh-say tohm-BAY', en: 'to drop; to give up' },
      { ko: 'laisser passer', roman: 'leh-say pa-SAY', en: 'to let pass' },
    ], F),
  ],
};
