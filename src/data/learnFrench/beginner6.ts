import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Beginner unit 6: building sentences, negation, question words,
 * est-ce que, possession, demonstratives, imperatives and connectors.
 */
export const FR_SENTENCES: Unit = {
  id: 'fr-sentences',
  number: 6,
  title: 'Sentences and Questions',
  description: 'Make negatives with ne... pas, ask questions cleanly, show ownership, give polite commands and link ideas.',
  emoji: '❓',
  lessons: [
    vocabLesson('negation-basic', 'Negation (ne... pas)', 'Wrap ne and pas around the verb', [
      { ko: 'je ne parle pas', roman: 'zhuh nuh parl PAH', en: 'I do not speak' },
      { ko: 'ce n’est pas vrai', roman: 'suh neh pah VREH', en: 'that is not true' },
      { ko: 'je n’aime pas', roman: 'zhuh nehm PAH', en: 'I do not like' },
      { ko: 'elle ne travaille pas', roman: 'ehl nuh tra-vay PAH', en: 'she does not work' },
      { ko: 'nous ne sommes pas prêts', roman: 'noo nuh sohm pah PREH', en: 'we are not ready' },
      { ko: 'il n’y a pas', roman: 'eel nya PAH', en: 'there is not; there are not' },
    ], F),
    vocabLesson('negation-more', 'More negatives', 'Never, nothing, no one and no longer', [
      { ko: 'ne... jamais', roman: 'nuh zha-MEH', en: 'never' },
      { ko: 'ne... rien', roman: 'nuh RYEHN', en: 'nothing' },
      { ko: 'ne... plus', roman: 'nuh PLOO', en: 'no longer; not anymore' },
      { ko: 'ne... personne', roman: 'nuh pehr-SOHN', en: 'nobody; no one' },
      { ko: 'je ne fume jamais', roman: 'zhuh nuh foom zha-MEH', en: 'I never smoke' },
      { ko: 'je ne vois rien', roman: 'zhuh nuh vwa RYEHN', en: 'I see nothing' },
    ], F),
    vocabLesson('question-words', 'Question words', 'Who, what, where, when, why, how', [
      { ko: 'qui ?', roman: 'KEE', en: 'who?' },
      { ko: 'où ?', roman: 'OO', en: 'where?' },
      { ko: 'quand ?', roman: 'KAHN', en: 'when?' },
      { ko: 'pourquoi ?', roman: 'poor-KWAH', en: 'why?' },
      { ko: 'comment ?', roman: 'koh-MAHN', en: 'how?' },
      { ko: 'combien ?', roman: 'kohm-BYEHN', en: 'how much / how many?' },
    ], F),
    vocabLesson('est-ce-que', 'Asking with est-ce que', 'The easiest way to turn a statement into a question', [
      { ko: 'est-ce que tu viens ?', roman: 'ehs-kuh too VYEHN', en: 'are you coming?' },
      { ko: 'est-ce que vous parlez français ?', roman: 'ehs-kuh voo par-lay frahn-SEH', en: 'do you speak French?' },
      { ko: 'est-ce que c’est loin ?', roman: 'ehs-kuh seh LWEHN', en: 'is it far?' },
      { ko: 'qu’est-ce que c’est ?', roman: 'kehs-kuh SEH', en: 'what is it?' },
      { ko: 'où est la gare ?', roman: 'oo eh la GAR', en: 'where is the train station?' },
      { ko: 'quand part le train ?', roman: 'kahn par luh TREHN', en: 'when does the train leave?' },
    ], F),
    vocabLesson('possessives-my-your', 'My, your, his and her', 'Match the gender of the noun, not the owner', [
      { ko: 'mon frère', roman: 'mohn FREHR', en: 'my brother', note: 'mon for masc., ma for fem., mes for plural.' },
      { ko: 'ma sœur', roman: 'ma SUHR', en: 'my sister' },
      { ko: 'mes parents', roman: 'may pa-RAHN', en: 'my parents' },
      { ko: 'ton téléphone', roman: 'tohn tay-lay-FOHN', en: 'your phone (casual)' },
      { ko: 'votre passeport', roman: 'voh-truh pas-POHR', en: 'your passport (polite)' },
      { ko: 'son appartement', roman: 'sohn na-par-tuh-MAHN', en: 'his or her apartment' },
    ], F),
    vocabLesson('demonstratives', 'This and that (ce, cette, ces)', 'Point out things around you', [
      { ko: 'ce livre', roman: 'suh LEE-vruh', en: 'this book', note: 'Use ce before masculine consonants, cet before vowels.' },
      { ko: 'cet hôtel', roman: 'seht oh-TEHL', en: 'this hotel' },
      { ko: 'cette maison', roman: 'seht meh-ZOHN', en: 'this house' },
      { ko: 'ces chaussures', roman: 'say shoh-SOOR', en: 'these shoes' },
      { ko: 'c’est ici', roman: 'seh tee-SEE', en: 'it is here' },
      { ko: 'c’est là-bas', roman: 'seh la-BAH', en: 'it is over there' },
    ], F),
    vocabLesson('there-is-il-y-a', 'There is / there are', 'Describe what exists in a place', [
      { ko: 'il y a', roman: 'eel ya', en: 'there is; there are' },
      { ko: 'il y a un parc', roman: 'eel ya uhn PARK', en: 'there is a park' },
      { ko: 'il y a du monde', roman: 'eel ya doo MOHND', en: 'it is crowded' },
      { ko: 'voici le menu', roman: 'vwa-see luh muh-NOO', en: 'here is the menu' },
      { ko: 'voilà la sortie', roman: 'vwa-la la sohr-TEE', en: 'there is the exit' },
      { ko: 'y a-t-il un bus ?', roman: 'ya-teel uhn BOOS', en: 'is there a bus?' },
    ], F),
    vocabLesson('basic-preps', 'Where things are', 'Common place prepositions', [
      { ko: 'dans', roman: 'DAHN', en: 'in; inside' },
      { ko: 'sur', roman: 'SOOR', en: 'on; on top of' },
      { ko: 'sous', roman: 'SOO', en: 'under' },
      { ko: 'devant', roman: 'duh-VAHN', en: 'in front of' },
      { ko: 'derrière', roman: 'deh-RYEHR', en: 'behind' },
      { ko: 'à côté de', roman: 'ah koh-tay DUH', en: 'next to' },
    ], F),
    vocabLesson('polite-commands', 'Simple commands', 'Directions and helpful instructions', [
      { ko: 'entrez !', roman: 'ahn-TRAY', en: 'come in!' },
      { ko: 'asseyez-vous', roman: 'a-seh-yay VOO', en: 'sit down' },
      { ko: 'écoutez bien', roman: 'ay-koo-tay BYEHN', en: 'listen carefully' },
      { ko: 'ouvrez le livre', roman: 'oo-vray luh LEE-vruh', en: 'open the book' },
      { ko: 'tournez à gauche', roman: 'toor-nay ah GOHSH', en: 'turn left' },
      { ko: 'allez tout droit', roman: 'a-lay too DRWAH', en: 'go straight ahead' },
    ], F),
    vocabLesson('basic-connectors', 'Linking clauses', 'And, but, or, because, so', [
      { ko: 'parce que', roman: 'par-skuh', en: 'because' },
      { ko: 'mais', roman: 'MEH', en: 'but' },
      { ko: 'donc', roman: 'DOHN', en: 'so; therefore' },
      { ko: 'alors', roman: 'a-LOHR', en: 'then; so' },
      { ko: 'aussi', roman: 'oh-SEE', en: 'also; too' },
      { ko: 'et', roman: 'AY', en: 'and' },
    ], F),
    vocabLesson('frequency-words', 'How often?', 'Always, often, sometimes, rarely', [
      { ko: 'toujours', roman: 'too-ZHOOR', en: 'always' },
      { ko: 'souvent', roman: 'soo-VAHN', en: 'often' },
      { ko: 'parfois', roman: 'par-FWAH', en: 'sometimes' },
      { ko: 'rarement', roman: 'rar-MAHN', en: 'rarely' },
      { ko: 'tous les jours', roman: 'too lay ZHOOR', en: 'every day' },
      { ko: 'chaque semaine', roman: 'shak suh-MEHN', en: 'every week' },
    ], F),
    vocabLesson('cest-vs-il-est', 'Using c’est and il est', 'Describe things and people naturally', [
      { ko: 'c’est bon', roman: 'seh BOHN', en: 'it is good' },
      { ko: 'c’est facile', roman: 'seh fa-SEEL', en: 'it is easy' },
      { ko: 'c’est important', roman: 'seh tehm-pohr-TAHN', en: 'it is important' },
      { ko: 'il est sympa', roman: 'eel eh sehm-PAH', en: 'he is friendly' },
      { ko: 'elle est prête', roman: 'ehl eh PREHT', en: 'she is ready' },
      { ko: 'ce sont mes amis', roman: 'suh sohn may za-MEE', en: 'they are my friends' },
    ], F),
  ],
};
