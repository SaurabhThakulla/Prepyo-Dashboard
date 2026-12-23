import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Beginner unit 3: numbers 0 to 100+, telling time, days of the week,
 * months, seasons, dates, money and everyday quantities.
 */
export const FR_NUMBERS: Unit = {
  id: 'fr-numbers',
  number: 3,
  title: 'Numbers and Time',
  description: 'Count from zero to one hundred, tell the time, talk about days, months, seasons, dates and prices.',
  emoji: '🕒',
  lessons: [
    vocabLesson('nums-0-6', 'Numbers 0 to 6', 'Your first French numbers', [
      { ko: 'zéro', roman: 'zay-ROH', en: 'zero' },
      { ko: 'deux', roman: 'DUH', en: 'two', note: 'The final x is silent.' },
      { ko: 'trois', roman: 'TRWAH', en: 'three' },
      { ko: 'quatre', roman: 'KA-truh', en: 'four' },
      { ko: 'cinq', roman: 'SEHNK', en: 'five' },
      { ko: 'six', roman: 'SEES', en: 'six' },
    ], F),
    vocabLesson('nums-7-12', 'Numbers 7 to 12', 'Count up to a dozen', [
      { ko: 'sept', roman: 'SEHT', en: 'seven', note: 'The p is silent, the t is pronounced.' },
      { ko: 'huit', roman: 'WEET', en: 'eight' },
      { ko: 'neuf', roman: 'NUHF', en: 'nine' },
      { ko: 'dix', roman: 'DEES', en: 'ten' },
      { ko: 'onze', roman: 'OHNZ', en: 'eleven' },
      { ko: 'douze', roman: 'DOOZ', en: 'twelve' },
    ], F),
    vocabLesson('nums-13-20', 'Numbers 13 to 20', 'Teens and twenty', [
      { ko: 'treize', roman: 'TREHZ', en: 'thirteen' },
      { ko: 'quatorze', roman: 'ka-TOHRZ', en: 'fourteen' },
      { ko: 'quinze', roman: 'KEHNZ', en: 'fifteen' },
      { ko: 'seize', roman: 'SEHZ', en: 'sixteen' },
      { ko: 'dix-sept', roman: 'dee-SEHT', en: 'seventeen', note: 'From 17 to 19, French combines 10 + 7, 10 + 8, 10 + 9.' },
      { ko: 'vingt', roman: 'VEHN', en: 'twenty' },
    ], F),
    vocabLesson('nums-tens', 'Counting by tens', '30, 40, 50, 60, 70, 80, 90, 100', [
      { ko: 'trente', roman: 'TRAHNT', en: 'thirty' },
      { ko: 'quarante', roman: 'ka-RAHNT', en: 'forty' },
      { ko: 'cinquante', roman: 'sehn-KAHNT', en: 'fifty' },
      { ko: 'soixante', roman: 'swa-SAHNT', en: 'sixty' },
      { ko: 'soixante-dix', roman: 'swa-sahnt-DEES', en: 'seventy', note: 'Literally "sixty-ten".' },
      { ko: 'quatre-vingts', roman: 'ka-truh-VEHN', en: 'eighty', note: 'Literally "four-twenties".' },
      { ko: 'quatre-vingt-dix', roman: 'ka-truh-vehn-DEES', en: 'ninety' },
      { ko: 'cent', roman: 'SAHN', en: 'one hundred' },
    ], F),
    vocabLesson('telling-time', 'Telling time', 'Ask and say what time it is', [
      { ko: 'quelle heure est-il ?', roman: 'kehl uhr eh-TEEL', en: 'what time is it?' },
      { ko: 'il est midi', roman: 'eel eh mee-DEE', en: 'it is noon', picture: '☀️' },
      { ko: 'il est minuit', roman: 'eel eh mee-NWEE', en: 'it is midnight', picture: '🌑' },
      { ko: 'et demie', roman: 'ay duh-MEE', en: 'half past' },
      { ko: 'et quart', roman: 'ay KAR', en: 'quarter past' },
      { ko: 'moins le quart', roman: 'mwehn luh KAR', en: 'quarter to' },
    ], F),
    vocabLesson('parts-of-day', 'Parts of the day', 'Morning, afternoon, evening, today, yesterday', [
      { ko: 'le matin', roman: 'luh ma-TEHN', en: 'the morning', picture: '🌅' },
      { ko: "l'après-midi", roman: 'la-preh mee-DEE', en: 'the afternoon' },
      { ko: 'le soir', roman: 'luh SWAHR', en: 'the evening', picture: '🌆' },
      { ko: "aujourd'hui", roman: 'oh-zhoor-DWEE', en: 'today' },
      { ko: 'demain', roman: 'duh-MEHN', en: 'tomorrow' },
      { ko: 'hier', roman: 'YEHR', en: 'yesterday' },
    ], F),
    vocabLesson('days-week', 'Days of the week', 'Monday through Sunday (no capitals in French)', [
      { ko: 'lundi', roman: 'luhn-DEE', en: 'Monday', note: 'Days of the week are not capitalized in French.' },
      { ko: 'mardi', roman: 'mar-DEE', en: 'Tuesday' },
      { ko: 'mercredi', roman: 'mehr-kruh-DEE', en: 'Wednesday' },
      { ko: 'jeudi', roman: 'zhuh-DEE', en: 'Thursday' },
      { ko: 'vendredi', roman: 'vahn-druh-DEE', en: 'Friday' },
      { ko: 'samedi', roman: 'sam-DEE', en: 'Saturday' },
      { ko: 'dimanche', roman: 'dee-MAHNSH', en: 'Sunday' },
    ], F),
    vocabLesson('months-1', 'Months (Jan to Jun)', 'First half of the year', [
      { ko: 'janvier', roman: 'zhahn-VYAY', en: 'January', note: 'Months are also lowercase in French.' },
      { ko: 'février', roman: 'fay-vree-YAY', en: 'February' },
      { ko: 'mars', roman: 'MARS', en: 'March' },
      { ko: 'avril', roman: 'a-VREEL', en: 'April' },
      { ko: 'mai', roman: 'MEH', en: 'May' },
      { ko: 'juin', roman: 'ZHWEHN', en: 'June' },
    ], F),
    vocabLesson('months-2', 'Months (Jul to Dec)', 'Second half of the year', [
      { ko: 'juillet', roman: 'zhwee-YEH', en: 'July' },
      { ko: 'août', roman: 'OOT', en: 'August' },
      { ko: 'septembre', roman: 'sehp-TAHM-bruh', en: 'September' },
      { ko: 'octobre', roman: 'ohk-TOH-bruh', en: 'October' },
      { ko: 'novembre', roman: 'noh-VAHM-bruh', en: 'November' },
      { ko: 'décembre', roman: 'day-SAHM-bruh', en: 'December' },
    ], F),
    vocabLesson('seasons-date', 'Seasons and dates', 'Talk about the year and dates', [
      { ko: 'le printemps', roman: 'luh prehn-TAHN', en: 'spring', picture: '🌱', note: 'Use "au printemps", and "en" for the other three seasons.' },
      { ko: "l'été", roman: 'lay-TAY', en: 'summer', picture: '🏖️' },
      { ko: "l'automne", roman: 'loh-TOHN', en: 'autumn; fall', picture: '🍂' },
      { ko: "l'hiver", roman: 'lee-VEHR', en: 'winter', picture: '❄️' },
      { ko: 'la semaine', roman: 'la suh-MEHN', en: 'the week' },
      { ko: "l'année", roman: 'la-NAY', en: 'the year' },
    ], F),
    vocabLesson('ordinals', 'First, second, third', 'Order numbers for floors and dates', [
      { ko: 'le premier', roman: 'luh pruh-MYAY', en: 'the first', note: 'Use "le premier" for the 1st of a month: le premier mai.' },
      { ko: 'le deuxième', roman: 'luh duh-ZYEHM', en: 'the second' },
      { ko: 'le troisième', roman: 'luh trwa-ZYEHM', en: 'the third' },
      { ko: 'le dernier', roman: 'luh dehr-NYAY', en: 'the last' },
      { ko: "l'étage", roman: 'lay-TAZH', en: 'the floor (of a building)' },
      { ko: 'la fois', roman: 'la FWAH', en: 'the time (occasion)' },
    ], F),
    vocabLesson('money-prices', 'Money and prices', 'Ask how much something costs', [
      { ko: "c'est combien ?", roman: 'seh kohm-BYEHN', en: 'how much is it?' },
      { ko: "l'argent", roman: 'lar-ZHAHN', en: 'money', picture: '💵' },
      { ko: 'le dollar', roman: 'luh doh-LAR', en: 'the dollar' },
      { ko: 'la carte bancaire', roman: 'la kart bahn-KEHR', en: 'the bank card', picture: '💳' },
      { ko: 'en espèces', roman: 'ahn ehs-PEHS', en: 'in cash' },
      { ko: 'le reçu', roman: 'luh ruh-SOO', en: 'the receipt', picture: '🧾' },
    ], F),
  ],
};
