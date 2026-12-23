import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Advanced unit 3: confusing verbs (savoir/connaître, amener/apporter,
 * retourner/revenir/rentrer, faux amis) and natural French idioms.
 */
export const FR_ADV_VERBS_IDIOMS: Unit = {
  id: 'fr-adv-verbs-idioms',
  number: 3,
  title: 'Confusing Verbs and Idioms',
  description: 'Avoid classic traps with confusing verb pairs, false friends, tricky prepositions and idiomatic expressions.',
  emoji: '🧠',
  lessons: [
    vocabLesson('bring-take', 'Bring and take (amener / apporter)', 'People use mener; things use porter', [
      { ko: 'amener un ami', roman: 'a-muh-nay uhn na-MEE', en: 'to bring a friend (person)' },
      { ko: 'apporter un gâteau', roman: 'a-pohr-tay uhn ga-TOH', en: 'to bring a cake (object)' },
      { ko: 'emmener les enfants', roman: 'ahm-muh-nay lay zahn-FAHN', en: 'to take the children along' },
      { ko: 'emporter son parapluie', roman: 'ahm-pohr-tay sohn pa-ra-PLWEE', en: 'to take one’s umbrella away' },
      { ko: 'ramener', roman: 'ra-muh-NAY', en: 'to bring back (person)' },
      { ko: 'rapporter', roman: 'ra-pohr-TAY', en: 'to bring back (object)' },
    ], F),
    vocabLesson('return-verbs', 'Three ways to say "return"', 'revenir, rentrer and retourner', [
      { ko: 'revenir ici', roman: 'ruh-vuh-neer ee-SEE', en: 'to come back here' },
      { ko: 'rentrer chez soi', roman: 'rahn-tray shay SWAH', en: 'to go back home' },
      { ko: 'retourner à Paris', roman: 'ruh-toor-nay ah pa-REE', en: 'to go back to a place' },
      { ko: 'rendre un livre', roman: 'rahn-druh uhn LEE-vruh', en: 'to return (give back) a book' },
      { ko: 'renvoyer', roman: 'rahn-vwa-YAY', en: 'to send back; to dismiss' },
      { ko: 'repartir', roman: 'ruh-par-TEER', en: 'to leave again' },
    ], F),
    vocabLesson('leave-verbs', 'Partir, sortir, quitter, laisser', 'Four verbs that all translate as "leave"', [
      { ko: 'partir en voyage', roman: 'par-teer ahn vwa-YAZH', en: 'to depart on a trip' },
      { ko: 'sortir de la salle', roman: 'sohr-teer duh la SAL', en: 'to go out of the room' },
      { ko: 'quitter la ville', roman: 'kee-tay la VEEL', en: 'to leave the city (needs object)' },
      { ko: 'laisser les clés', roman: 'leh-say lay KLAY', en: 'to leave the keys behind' },
      { ko: "s'en aller", roman: 'sahn na-LAY', en: 'to go away' },
      { ko: 'abandonner', roman: 'a-bahn-doh-NAY', en: 'to abandon; to give up' },
    ], F),
    vocabLesson('look-hear-verbs', 'See vs watch, hear vs listen', 'Active vs passive perception', [
      { ko: 'apercevoir', roman: 'a-pehr-suh-VWAHR', en: 'to catch sight of' },
      { ko: 'observer', roman: 'ohb-sehr-VAY', en: 'to observe closely' },
      { ko: 'entendre parler de', roman: 'ahn-tahn-druh par-lay DUH', en: 'to hear about' },
      { ko: 'assister à', roman: 'a-sees-tay AH', en: 'to attend (NOT assist!)' },
      { ko: 'remarquer', roman: 'ruh-mar-KAY', en: 'to notice' },
      { ko: 'constater', roman: 'kohn-sta-TAY', en: 'to note; to observe a fact' },
    ], F),
    vocabLesson('false-friends', 'Classic false friends', 'Words that look like English but differ', [
      { ko: 'actuel', roman: 'ak-too-EHL', en: 'current (NOT actual)' },
      { ko: 'éventuellement', roman: 'ay-vahn-too-ehl-MAHN', en: 'possibly (NOT eventually)' },
      { ko: 'la librairie', roman: 'la lee-breh-REE', en: 'the bookstore (NOT library)' },
      { ko: 'blesser', roman: 'bleh-SAY', en: 'to injure; to hurt (NOT bless)' },
      { ko: 'sensible', roman: 'sahn-SEE-bluh', en: 'sensitive (NOT sensible)' },
      { ko: 'formidable', roman: 'fohr-mee-DA-bluh', en: 'wonderful (NOT frightening)' },
    ], F),
    vocabLesson('more-false-friends', 'More false friends', 'Catch these in reading tests', [
      { ko: 'prétendre', roman: 'pray-TAHN-druh', en: 'to claim (NOT pretend)' },
      { ko: 'rester', roman: 'rehs-TAY', en: 'to stay (NOT rest)' },
      { ko: 'passer un examen', roman: 'pa-say uhn nekg-za-MEHN', en: 'to take an exam (NOT pass)' },
      { ko: 'réussir un examen', roman: 'ray-oo-seer uhn nekg-za-MEHN', en: 'to pass an exam' },
      { ko: 'la monnaie', roman: 'la moh-NEH', en: 'currency; loose change' },
      { ko: 'demander', roman: 'duh-mahn-DAY', en: 'to ask (NOT demand)' },
    ], F),
    vocabLesson('avoir-idioms', 'Idioms with avoir', 'States English expresses with "to be"', [
      { ko: 'avoir raison', roman: 'a-vwahr reh-ZOHN', en: 'to be right' },
      { ko: 'avoir tort', roman: 'a-vwahr TOHR', en: 'to be wrong' },
      { ko: 'avoir honte', roman: 'a-vwahr OHNT', en: 'to be ashamed' },
      { ko: 'avoir sommeil', roman: 'a-vwahr soh-MEHY', en: 'to be sleepy' },
      { ko: 'avoir lieu', roman: 'a-vwahr LYUH', en: 'to take place' },
      { ko: 'avoir l’air', roman: 'a-vwahr LEHR', en: 'to seem; to look like' },
    ], F),
    vocabLesson('faire-idioms', 'Idioms with faire', 'Natural C1 collocations', [
      { ko: 'faire attention', roman: 'fehr a-tahn-SYOHN', en: 'to pay attention' },
      { ko: 'faire partie de', roman: 'fehr par-tee DUH', en: 'to be part of' },
      { ko: 'faire semblant', roman: 'fehr sahm-BLAHN', en: 'to pretend' },
      { ko: 'faire la queue', roman: 'fehr la KUH', en: 'to stand in line' },
      { ko: 'faire face à', roman: 'fehr fas AH', en: 'to face (a problem)' },
      { ko: 'faire appel à', roman: 'fehr a-pehl AH', en: 'to call upon' },
    ], F),
    vocabLesson('mettre-idioms', 'Idioms with mettre', 'Time, effort and setting in motion', [
      { ko: 'mettre en place', roman: 'meh-truh ahn PLAS', en: 'to set up; to implement' },
      { ko: 'mettre en valeur', roman: 'meh-truh ahn va-LUHR', en: 'to highlight' },
      { ko: 'se mettre à', roman: 'suh meh-truh AH', en: 'to start doing' },
      { ko: 'mettre du temps', roman: 'meh-truh doo TAHN', en: 'to take time' },
      { ko: 'mettre fin à', roman: 'meh-truh fehn AH', en: 'to put an end to' },
      { ko: 'mettre au point', roman: 'meh-truh oh PWEHN', en: 'to finalize; to develop' },
    ], F),
    vocabLesson('prendre-idioms', 'Idioms with prendre', 'Common spoken and written phrases', [
      { ko: 'prendre conscience', roman: 'prahn-druh kohn-SYAHNS', en: 'to realize' },
      { ko: 'prendre en compte', roman: 'prahn-druh ahn KOHNT', en: 'to take into account' },
      { ko: 'prendre la parole', roman: 'prahn-druh la pa-ROHL', en: 'to take the floor; to speak up' },
      { ko: 'prendre son temps', roman: 'prahn-druh sohn TAHN', en: 'to take one’s time' },
      { ko: 'se prendre pour', roman: 'suh prahn-druh POOR', en: 'to think oneself to be' },
      { ko: 'prendre congé', roman: 'prahn-druh kohn-ZHAY', en: 'to take one’s leave' },
    ], F),
    vocabLesson('spoken-idioms', 'Everyday French idioms', 'Sound genuinely fluent in conversation', [
      { ko: 'avoir le coup de foudre', roman: 'a-vwahr luh koo duh FOO-druh', en: 'love at first sight' },
      { ko: 'casser les pieds', roman: 'ka-say lay PYAY', en: 'to annoy someone' },
      { ko: 'donner un coup de main', roman: 'doh-nay uhn koo duh MEHN', en: 'to lend a hand' },
      { ko: 'être dans la lune', roman: 'eh-truh dahn la LOON', en: 'to be daydreaming' },
      { ko: 'avoir un trou de mémoire', roman: 'a-vwahr uhn troo duh may-MWAHR', en: 'to draw a blank' },
      { ko: 'couper la parole', roman: 'koo-pay la pa-ROHL', en: 'to interrupt' },
    ], F),
    vocabLesson('register-shifts', 'Formal vs informal pairs', 'Switch register smoothly for exams', [
      { ko: 'boulot / emploi', roman: 'boo-LOH / ahm-PLWAH', en: 'job (casual / formal)' },
      { ko: 'fric / finances', roman: 'FREEK / fee-NAHNS', en: 'money (casual / formal)' },
      { ko: 'génial / remarquable', roman: 'zhay-NYAL / ruh-mar-KA-bluh', en: 'great / remarkable' },
      { ko: 'bizarre / étrange', roman: 'bee-ZAR / ay-TRAHNZH', en: 'weird / strange' },
      { ko: 'marre / lassé', roman: 'MAR / la-SAY', en: 'fed up / weary' },
      { ko: 'pote / connaissance', roman: 'POHT / koh-neh-SAHNS', en: 'buddy / acquaintance' },
    ], F),
  ],
};
