import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Beginner unit 2: articles (le, la, l', les, un, une, des), gender patterns,
 * plurals, elision, contractions (du, au), and partitive articles.
 */
export const FR_ARTICLES: Unit = {
  id: 'fr-articles',
  number: 2,
  title: 'Articles and Gender',
  description: 'Master masculine and feminine nouns, definite, indefinite and partitive articles, plurals and contractions.',
  emoji: '📚',
  lessons: [
    vocabLesson('def-masc', 'Masculine nouns (le)', 'Common objects and people with le', [
      { ko: 'le livre', roman: 'luh LEE-vruh', en: 'the book', picture: '📕', note: 'Nouns ending in -re can be masculine or feminine, so learn the article with each word.' },
      { ko: 'le stylo', roman: 'luh stee-LOH', en: 'the pen', picture: '🖊️' },
      { ko: 'le bureau', roman: 'luh boo-ROH', en: 'the desk; office', note: 'Almost all nouns ending in -eau are masculine.' },
      { ko: 'le téléphone', roman: 'luh tay-lay-FOHN', en: 'the phone', picture: '📱' },
      { ko: 'le sac', roman: 'luh SAK', en: 'the bag', picture: '👜' },
      { ko: 'le mur', roman: 'luh MOOR', en: 'the wall' },
    ], F),
    vocabLesson('def-fem', 'Feminine nouns (la)', 'Common objects and places with la', [
      { ko: 'la table', roman: 'la TAH-bluh', en: 'the table' },
      { ko: 'la chaise', roman: 'la SHEHZ', en: 'the chair', picture: '🪑' },
      { ko: 'la porte', roman: 'la POHRT', en: 'the door', picture: '🚪' },
      { ko: 'la fenêtre', roman: 'la fuh-NEH-truh', en: 'the window', picture: '🪟' },
      { ko: 'la clé', roman: 'la KLAY', en: 'the key', picture: '🔑' },
      { ko: 'la lampe', roman: 'la LAHMP', en: 'the lamp', picture: '💡' },
    ], F),
    vocabLesson('elision-l', "Elision with l'", 'Dropping the vowel before a, e, i, o, u or silent h', [
      { ko: "l'école", roman: 'lay-KOHL', en: 'the school', picture: '🏫', note: "Both le and la become l' before a vowel sound or silent h." },
      { ko: "l'hôtel", roman: 'loh-TEHL', en: 'the hotel', picture: '🏨' },
      { ko: "l'hôpital", roman: 'loh-pee-TAL', en: 'the hospital', picture: '🏥' },
      { ko: "l'eau", roman: 'LOH', en: 'the water', picture: '💧', note: 'Eau is feminine: une eau.' },
      { ko: "l'heure", roman: 'LUHR', en: 'the hour; time', picture: '⏰' },
      { ko: "l'arbre", roman: 'LAR-bruh', en: 'the tree', picture: '🌳' },
    ], F),
    vocabLesson('indef-un', 'A / an masculine (un)', 'Everyday masculine nouns with un', [
      { ko: 'un chien', roman: 'uhn SHYEHN', en: 'a dog', picture: '🐕' },
      { ko: 'un vélo', roman: 'uhn vay-LOH', en: 'a bicycle', picture: '🚲' },
      { ko: 'un train', roman: 'uhn TREHN', en: 'a train', picture: '🚆' },
      { ko: 'un billet', roman: 'uhn bee-YEH', en: 'a ticket', picture: '🎫' },
      { ko: 'un crayon', roman: 'uhn kreh-YOHN', en: 'a pencil', picture: '✏️' },
      { ko: 'un verre', roman: 'uhn VEHR', en: 'a glass', picture: '🥛' },
    ], F),
    vocabLesson('indef-une', 'A / an feminine (une)', 'Everyday feminine nouns with une', [
      { ko: 'une pomme', roman: 'oon POHM', en: 'an apple', picture: '🍎' },
      { ko: 'une voiture', roman: 'oon vwa-TOOR', en: 'a car', picture: '🚗' },
      { ko: 'une fleur', roman: 'oon FLUHR', en: 'a flower', picture: '🌸' },
      { ko: 'une montre', roman: 'oon MOHN-truh', en: 'a watch', picture: '⌚' },
      { ko: 'une boîte', roman: 'oon BWAT', en: 'a box', picture: '📦' },
      { ko: 'une tasse', roman: 'oon TAS', en: 'a cup', picture: '🍵' },
    ], F),
    vocabLesson('plurals-les-des', 'Plurals (les and des)', 'Adding -s (usually silent) for more than one', [
      { ko: 'les livres', roman: 'lay LEE-vruh', en: 'the books', note: 'The plural -s is normally silent, so les tells your ear it is plural.' },
      { ko: 'les écoles', roman: 'lay zay-KOHL', en: 'the schools' },
      { ko: 'des pommes', roman: 'day POHM', en: 'some apples', note: 'des is the plural of both un and une.' },
      { ko: 'des chiens', roman: 'day SHYEHN', en: 'some dogs' },
      { ko: 'des fleurs', roman: 'day FLUHR', en: 'some flowers' },
      { ko: 'des clés', roman: 'day KLAY', en: 'some keys' },
    ], F),
    vocabLesson('gender-endings-m', 'Typical masculine endings', '-age, -ment, -eau and -isme are usually masculine', [
      { ko: 'le fromage', roman: 'luh froh-MAZH', en: 'the cheese', picture: '🧀', note: 'Most nouns ending in -age are masculine.' },
      { ko: 'le village', roman: 'luh vee-LAZH', en: 'the village' },
      { ko: 'le moment', roman: 'luh moh-MAHN', en: 'the moment', note: 'Nouns ending in -ment are masculine.' },
      { ko: 'le cadeau', roman: 'luh ka-DOH', en: 'the gift', picture: '🎁' },
      { ko: 'le bateau', roman: 'luh ba-TOH', en: 'the boat', picture: '⛵' },
      { ko: 'le tourisme', roman: 'luh too-REEZM', en: 'tourism' },
    ], F),
    vocabLesson('gender-endings-f', 'Typical feminine endings', '-tion, -sion, -té and -ure are usually feminine', [
      { ko: 'la station', roman: 'la sta-SYOHN', en: 'the station', note: 'Almost every noun ending in -tion is feminine.' },
      { ko: 'la question', roman: 'la kehs-TYOHN', en: 'the question' },
      { ko: 'la télévision', roman: 'la tay-lay-vee-ZYOHN', en: 'the television', picture: '📺' },
      { ko: 'la liberté', roman: 'la lee-behr-TAY', en: 'freedom', note: 'Most nouns ending in -té are feminine.' },
      { ko: 'la culture', roman: 'la kool-TOOR', en: 'the culture' },
      { ko: 'la nature', roman: 'la na-TOOR', en: 'nature', picture: '🌿' },
    ], F),
    vocabLesson('special-plurals', 'Special plurals (-eau, -al)', 'Plurals that take -x or change to -aux', [
      { ko: 'les bateaux', roman: 'lay ba-TOH', en: 'the boats', note: 'Nouns ending in -eau add -x in the plural (still silent).' },
      { ko: 'les cadeaux', roman: 'lay ka-DOH', en: 'the gifts' },
      { ko: 'le journal', roman: 'luh zhoor-NAL', en: 'the newspaper', picture: '📰' },
      { ko: 'les journaux', roman: 'lay zhoor-NOH', en: 'the newspapers', note: 'Most -al nouns change to -aux in the plural.' },
      { ko: "l'animal", roman: 'la-nee-MAL', en: 'the animal', picture: '🐾' },
      { ko: 'les animaux', roman: 'lay za-nee-MOH', en: 'the animals' },
    ], F),
    vocabLesson('contractions-de', 'Contractions with de (du, des)', 'de + le becomes du; de + les becomes des', [
      { ko: 'du café', roman: 'doo ka-FAY', en: 'some coffee', note: 'de + le always contracts to du.' },
      { ko: 'de la soupe', roman: 'duh la SOOP', en: 'some soup' },
      { ko: "de l'eau", roman: 'duh LOH', en: 'some water' },
      { ko: 'du pain', roman: 'doo PEHN', en: 'some bread' },
      { ko: 'le nom du film', roman: 'luh nohn doo FEELM', en: 'the name of the movie' },
      { ko: 'la couleur des yeux', roman: 'la koo-LUHR day ZYUH', en: 'the color of the eyes' },
    ], F),
    vocabLesson('contractions-a', 'Contractions with à (au, aux)', 'à + le becomes au; à + les becomes aux', [
      { ko: 'au bureau', roman: 'oh boo-ROH', en: 'to / at the office', note: 'à + le always contracts to au.' },
      { ko: 'au restaurant', roman: 'oh rehs-toh-RAHN', en: 'at the restaurant', picture: '🍽️' },
      { ko: 'à la banque', roman: 'ah la BAHNK', en: 'at the bank', picture: '🏦' },
      { ko: "à l'aéroport", roman: 'ah la-ay-roh-POHR', en: 'at the airport', picture: '✈️' },
      { ko: 'aux toilettes', roman: 'oh twa-LEHT', en: 'at / to the restroom', note: 'à + les contracts to aux.' },
      { ko: 'au marché', roman: 'oh mar-SHAY', en: 'at the market', picture: '🛒' },
    ], F),
    vocabLesson('people-gender', 'Masculine and feminine people', 'Adding -e or changing the ending for gender', [
      { ko: 'le voisin', roman: 'luh vwa-ZEHN', en: 'the male neighbor' },
      { ko: 'la voisine', roman: 'la vwa-ZEEN', en: 'the female neighbor', note: 'With the -e, the nasal sound disappears and the n is pronounced.' },
      { ko: 'le serveur', roman: 'luh sehr-VUHR', en: 'the waiter' },
      { ko: 'la serveuse', roman: 'la sehr-VUHZ', en: 'the waitress' },
      { ko: 'un étudiant', roman: 'uhn nay-too-DYAHN', en: 'a male university student' },
      { ko: 'une étudiante', roman: 'oon nay-too-DYAHNT', en: 'a female university student' },
    ], F),
  ],
};
