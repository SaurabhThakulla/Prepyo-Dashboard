import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Beginner unit 4: everyday vocabulary — family, food, home, clothes,
 * colors, body, weather, places in town, jobs and transport.
 */
export const FR_EVERYDAY: Unit = {
  id: 'fr-everyday',
  number: 4,
  title: 'Everyday Words',
  description: 'Essential A1 vocabulary for family, food, drinks, home, clothing, colors, weather, town and transport.',
  emoji: '🏠',
  lessons: [
    vocabLesson('family', 'Family', 'People in your family', [
      { ko: 'la famille', roman: 'la fa-MEEY', en: 'the family', picture: '👪' },
      { ko: 'le père', roman: 'luh PEHR', en: 'the father', picture: '👨' },
      { ko: 'le frère', roman: 'luh FREHR', en: 'the brother' },
      { ko: 'la sœur', roman: 'la SUHR', en: 'the sister' },
      { ko: 'le mari', roman: 'luh ma-REE', en: 'the husband' },
      { ko: 'la femme', roman: 'la FAM', en: 'the wife; woman', note: 'Even with "em", femme is pronounced "FAM".' },
    ], F),
    vocabLesson('food-basics', 'Food', 'Staple foods every day', [
      { ko: 'le riz', roman: 'luh REE', en: 'the rice', picture: '🍚' },
      { ko: 'le poulet', roman: 'luh poo-LEH', en: 'the chicken', picture: '🍗' },
      { ko: 'le poisson', roman: 'luh pwa-SOHN', en: 'the fish', picture: '🐟' },
      { ko: "l'œuf", roman: 'LUHF', en: 'the egg', picture: '🥚' },
      { ko: 'le légume', roman: 'luh lay-GOOM', en: 'the vegetable', picture: '🥕' },
      { ko: 'le fruit', roman: 'luh FRWEE', en: 'the fruit', picture: '🍊' },
    ], F),
    vocabLesson('drinks', 'Drinks', 'Ordering hot and cold drinks', [
      { ko: 'le thé', roman: 'luh TAY', en: 'the tea', picture: '🍵' },
      { ko: 'le lait', roman: 'luh LEH', en: 'the milk', picture: '🥛' },
      { ko: 'le jus', roman: 'luh ZHOO', en: 'the juice', picture: '🧃' },
      { ko: 'le sucre', roman: 'luh SOO-kruh', en: 'the sugar' },
      { ko: 'la bouteille', roman: 'la boo-TEHY', en: 'the bottle', picture: '🍾' },
      { ko: 'la boisson', roman: 'la bwa-SOHN', en: 'the drink' },
    ], F),
    vocabLesson('home-rooms', 'Rooms of the house', 'Inside an apartment or house', [
      { ko: "l'appartement", roman: 'la-par-tuh-MAHN', en: 'the apartment', picture: '🏢' },
      { ko: 'la cuisine', roman: 'la kwee-ZEEN', en: 'the kitchen', picture: '🍳' },
      { ko: 'le salon', roman: 'luh sa-LOHN', en: 'the living room', picture: '🛋️' },
      { ko: 'la chambre', roman: 'la SHAHM-bruh', en: 'the bedroom', picture: '🛏️' },
      { ko: 'la salle de bain', roman: 'la sal duh BEHN', en: 'the bathroom', picture: '🚿' },
      { ko: 'le jardin', roman: 'luh zhar-DEHN', en: 'the garden', picture: '🌷' },
    ], F),
    vocabLesson('colors', 'Colors', 'Basic colors (adjectives match gender)', [
      { ko: 'rouge', roman: 'ROOZH', en: 'red', picture: '🔴' },
      { ko: 'bleu', roman: 'BLUH', en: 'blue', picture: '🔵' },
      { ko: 'vert', roman: 'VEHR', en: 'green', picture: '🟢' },
      { ko: 'jaune', roman: 'ZHOHN', en: 'yellow', picture: '🟡' },
      { ko: 'noir', roman: 'NWAHR', en: 'black', picture: '⚫' },
      { ko: 'blanc', roman: 'BLAHN', en: 'white', picture: '⚪', note: 'Feminine is blanche (BLAHNSH).' },
    ], F),
    vocabLesson('clothes', 'Clothes', 'What you wear every day', [
      { ko: 'la chemise', roman: 'la shuh-MEEZ', en: 'the shirt', picture: '👔' },
      { ko: 'le pantalon', roman: 'luh pahn-ta-LOHN', en: 'the pants', picture: '👖' },
      { ko: 'la robe', roman: 'la ROHB', en: 'the dress', picture: '👗' },
      { ko: 'le manteau', roman: 'luh mahn-TOH', en: 'the coat', picture: '🧥' },
      { ko: 'les chaussures', roman: 'lay shoh-SOOR', en: 'the shoes', picture: '👟' },
      { ko: 'le chapeau', roman: 'luh sha-POH', en: 'the hat', picture: '👒' },
    ], F),
    vocabLesson('body', 'Parts of the body', 'Useful for health and daily talk', [
      { ko: 'la tête', roman: 'la TEHT', en: 'the head' },
      { ko: 'la main', roman: 'la MEHN', en: 'the hand', picture: '✋' },
      { ko: 'le pied', roman: 'luh PYAY', en: 'the foot', picture: '🦶' },
      { ko: "l'œil", roman: 'LUHY', en: 'the eye', picture: '👁️', note: 'Plural is irregular: les yeux.' },
      { ko: 'la bouche', roman: 'la BOOSH', en: 'the mouth', picture: '👄' },
      { ko: 'le cœur', roman: 'luh KUHR', en: 'the heart', picture: '❤️' },
    ], F),
    vocabLesson('weather', 'Weather', 'Talking about the sky and temperature', [
      { ko: 'il fait beau', roman: 'eel feh BOH', en: 'the weather is nice', picture: '☀️' },
      { ko: 'il pleut', roman: 'eel PLUH', en: 'it is raining', picture: '🌧️' },
      { ko: 'il neige', roman: 'eel NEHZH', en: 'it is snowing', picture: '🌨️' },
      { ko: 'il fait chaud', roman: 'eel feh SHOH', en: 'it is hot', picture: '🔥' },
      { ko: 'il fait froid', roman: 'eel feh FRWAH', en: 'it is cold', picture: '🥶' },
      { ko: 'le soleil', roman: 'luh soh-LEHY', en: 'the sun' },
    ], F),
    vocabLesson('town-places', 'Places in town', 'Getting around your neighborhood', [
      { ko: 'la pharmacie', roman: 'la far-ma-SEE', en: 'the pharmacy', picture: '💊' },
      { ko: 'la boulangerie', roman: 'la boo-lahn-zhuh-REE', en: 'the bakery', picture: '🥖' },
      { ko: 'le parc', roman: 'luh PARK', en: 'the park', picture: '🌳' },
      { ko: 'la poste', roman: 'la POHST', en: 'the post office', picture: '📮' },
      { ko: 'la bibliothèque', roman: 'la bee-blee-oh-TEHK', en: 'the library', picture: '📚' },
      { ko: 'le magasin', roman: 'luh ma-ga-ZEHN', en: 'the store', picture: '🏪' },
    ], F),
    vocabLesson('transport', 'Transport', 'Moving around the city and country', [
      { ko: 'le métro', roman: 'luh may-TROH', en: 'the subway', picture: '🚇' },
      { ko: "l'avion", roman: 'la-VYOHN', en: 'the airplane', picture: '✈️' },
      { ko: 'le taxi', roman: 'luh tak-SEE', en: 'the taxi', picture: '🚕' },
      { ko: 'la gare', roman: 'la GAR', en: 'the train station', picture: '🚉' },
      { ko: "l'arrêt de bus", roman: 'la-reh duh BOOS', en: 'the bus stop' },
      { ko: 'la route', roman: 'la ROOT', en: 'the road' },
    ], F),
    vocabLesson('jobs', 'Common jobs', 'Say what you do for work', [
      { ko: 'le médecin', roman: 'luh mehd-SEHN', en: 'the doctor', picture: '👨‍⚕️' },
      { ko: "l'infirmière", roman: 'lehn-feer-MYEHR', en: 'the female nurse', picture: '👩‍⚕️' },
      { ko: "l'ingénieur", roman: 'lehn-zhay-NYUHR', en: 'the engineer' },
      { ko: 'le chauffeur', roman: 'luh shoh-FUHR', en: 'the driver' },
      { ko: 'le vendeur', roman: 'luh vahn-DUHR', en: 'the salesperson' },
      { ko: 'le cuisinier', roman: 'luh kwee-zee-NYAY', en: 'the chef', picture: '👨‍🍳' },
    ], F),
    vocabLesson('adjectives-a1', 'Common adjectives', 'Short everyday describing words', [
      { ko: 'petit', roman: 'puh-TEE', en: 'small' },
      { ko: 'nouveau', roman: 'noo-VOH', en: 'new' },
      { ko: 'vieux', roman: 'VYUH', en: 'old' },
      { ko: 'facile', roman: 'fa-SEEL', en: 'easy' },
      { ko: 'difficile', roman: 'dee-fee-SEEL', en: 'difficult' },
      { ko: 'cher', roman: 'SHEHR', en: 'expensive; dear' },
    ], F),
  ],
};
