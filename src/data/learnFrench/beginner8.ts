import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Beginner unit 8: practical daily life and meeting people — restaurant,
 * shopping, hotel, directions, doctor, phone, hobbies, work and travel.
 */
export const FR_DAILY: Unit = {
  id: 'fr-daily',
  number: 8,
  title: 'Daily Life and Meeting People',
  description: 'Handle everyday situations: cafés, shopping, directions, health, appointments, hobbies, phone calls and travel.',
  emoji: '☕',
  lessons: [
    vocabLesson('cafe-restaurant', 'At the café', 'Order food and ask for the bill', [
      { ko: "l'addition, s'il vous plaît", roman: 'la-dee-syohn seel voo PLEH', en: 'the bill, please' },
      { ko: 'je voudrais un café', roman: 'zhuh voo-dreh uhn ka-FAY', en: 'I would like a coffee' },
      { ko: 'un verre d’eau', roman: 'uhn vehr DOH', en: 'a glass of water' },
      { ko: 'le plat du jour', roman: 'luh plah doo ZHOOR', en: 'the dish of the day' },
      { ko: "c'est délicieux", roman: 'seh day-lee-SYUH', en: 'it is delicious' },
      { ko: 'à emporter', roman: 'ah ahm-pohr-TAY', en: 'to go; takeaway' },
    ], F),
    vocabLesson('shopping', 'Shopping', 'Ask for sizes and prices', [
      { ko: 'combien coûte ceci ?', roman: 'kohm-byehn koot suh-SEE', en: 'how much does this cost?' },
      { ko: 'je regarde seulement', roman: 'zhuh ruh-gard suhl-MAHN', en: 'I am just looking' },
      { ko: 'quelle taille ?', roman: 'kehl TY', en: 'what size?' },
      { ko: 'plus grand', roman: 'ploo GRAHN', en: 'bigger; larger' },
      { ko: 'plus petit', roman: 'ploo puh-TEE', en: 'smaller' },
      { ko: "c'est trop cher", roman: 'seh troh SHEHR', en: 'it is too expensive' },
    ], F),
    vocabLesson('directions', 'Asking for directions', 'Find your way around a city', [
      { ko: 'je suis perdu', roman: 'zhuh swee pehr-DOO', en: 'I am lost' },
      { ko: 'tournez à droite', roman: 'toor-nay ah DRWAT', en: 'turn right' },
      { ko: 'traverser la rue', roman: 'tra-vehr-say la ROO', en: 'to cross the street' },
      { ko: "c'est tout près", roman: 'seh too PREH', en: 'it is very close' },
      { ko: "c'est loin d'ici", roman: 'seh lwehn dee-SEE', en: 'it is far from here' },
      { ko: 'au feu rouge', roman: 'oh fuh ROOZH', en: 'at the traffic light' },
    ], F),
    vocabLesson('hotel-stay', 'At the hotel', 'Check in and ask about your room', [
      { ko: "j'ai une réservation", roman: 'zhay oon ray-zehr-va-SYOHN', en: 'I have a reservation' },
      { ko: 'une chambre simple', roman: 'oon shahm-bruh SEHM-pluh', en: 'a single room' },
      { ko: 'le petit-déjeuner', roman: 'luh puh-tee day-zhuh-NAY', en: 'breakfast' },
      { ko: 'le mot de passe wifi', roman: 'luh moh duh pas wee-FEE', en: 'the wifi password' },
      { ko: "l'ascenseur", roman: 'la-sahn-SUHR', en: 'the elevator' },
      { ko: 'la clé de la chambre', roman: 'la klay duh la SHAHM-bruh', en: 'the room key' },
    ], F),
    vocabLesson('health-doctor', 'At the doctor', 'Explain symptoms simply', [
      { ko: "j'ai mal à la tête", roman: 'zhay mal ah la TEHT', en: 'I have a headache' },
      { ko: 'je suis malade', roman: 'zhuh swee ma-LAD', en: 'I am sick' },
      { ko: 'la fièvre', roman: 'la FYEH-vruh', en: 'the fever' },
      { ko: 'le médicament', roman: 'luh may-dee-ka-MAHN', en: 'the medicine' },
      { ko: "l'ordonnance", roman: 'lohr-doh-NAHNS', en: 'the prescription' },
      { ko: 'je tousse', roman: 'zhuh TOOS', en: 'I have a cough' },
    ], F),
    vocabLesson('appointments', 'Making appointments', 'Schedule meetings and visits', [
      { ko: 'un rendez-vous', roman: 'uhn rahn-day-VOO', en: 'an appointment' },
      { ko: 'je suis disponible', roman: 'zhuh swee dees-poh-NEE-bluh', en: 'I am available' },
      { ko: 'lundi matin', roman: 'luhn-dee ma-TEHN', en: 'Monday morning' },
      { ko: 'à dix heures', roman: 'ah dee ZUHR', en: 'at ten o’clock' },
      { ko: 'je suis en retard', roman: 'zhuh swee zahn ruh-TAR', en: 'I am late' },
      { ko: "à l'heure", roman: 'ah LUHR', en: 'on time' },
    ], F),
    vocabLesson('hobbies', 'Hobbies and free time', 'Talk about what you enjoy', [
      { ko: 'la musique', roman: 'la moo-ZEEK', en: 'music', picture: '🎵' },
      { ko: 'le cinéma', roman: 'luh see-nay-MAH', en: 'the movies', picture: '🎬' },
      { ko: 'la lecture', roman: 'la lehk-TOOR', en: 'reading', picture: '📖' },
      { ko: 'le voyage', roman: 'luh vwa-YAZH', en: 'travel', picture: '🧳' },
      { ko: 'la cuisine française', roman: 'la kwee-zeen frahn-SEHZ', en: 'French cooking' },
      { ko: 'la natation', roman: 'la na-ta-SYOHN', en: 'swimming', picture: '🏊' },
    ], F),
    vocabLesson('phone-calls', 'On the phone', 'Answer and leave a short message', [
      { ko: 'allô ?', roman: 'a-LOH', en: 'hello? (on the phone)' },
      { ko: "c'est de la part de qui ?", roman: 'seh duh la par duh KEE', en: 'who is calling?' },
      { ko: 'un instant, s’il vous plaît', roman: 'uhn nehn-stahn seel voo PLEH', en: 'one moment, please' },
      { ko: 'je rappelle plus tard', roman: 'zhuh ra-pehl ploo TAR', en: 'I will call back later' },
      { ko: 'laisser un message', roman: 'leh-say uhn meh-SAZH', en: 'to leave a message' },
      { ko: 'le numéro de téléphone', roman: 'luh noo-may-roh duh tay-lay-FOHN', en: 'the phone number' },
    ], F),
    vocabLesson('meeting-people', 'Meeting new people', 'Friendly small talk phrases', [
      { ko: 'que faites-vous dans la vie ?', roman: 'kuh feht-voo dahn la VEE', en: 'what do you do for a living?' },
      { ko: 'je suis enchanté de vous rencontrer', roman: 'zhuh swee zahn-shahn-tay duh voo rahn-kohn-TRAY', en: 'pleased to meet you' },
      { ko: 'depuis quand ?', roman: 'duh-pwee KAHN', en: 'since when?' },
      { ko: 'bon courage !', roman: 'bohn koo-RAZH', en: 'good luck; keep going!' },
      { ko: 'à tout à l’heure', roman: 'ah too-ta-LUHR', en: 'see you later today' },
      { ko: 'bon week-end', roman: 'bohn wee-KEHND', en: 'have a good weekend' },
    ], F),
    vocabLesson('work-basics', 'At work', 'Common office and workplace words', [
      { ko: 'le travail', roman: 'luh tra-VY', en: 'work; the job' },
      { ko: 'la réunion', roman: 'la ray-oo-NYOHN', en: 'the meeting' },
      { ko: 'le collègue', roman: 'luh koh-LEHG', en: 'the colleague' },
      { ko: 'le patron', roman: 'luh pa-TROHN', en: 'the boss' },
      { ko: 'le courriel', roman: 'luh koo-RYEHL', en: 'the email' },
      { ko: "l'horaire", roman: 'loh-REHR', en: 'the schedule' },
    ], F),
    vocabLesson('travel-airport', 'At the airport', 'Documents and boarding essentials', [
      { ko: 'le vol', roman: 'luh VOHL', en: 'the flight' },
      { ko: 'la valise', roman: 'la va-LEEZ', en: 'the suitcase', picture: '🧳' },
      { ko: 'la porte d’embarquement', roman: 'la pohrt dahm-bar-kuh-MAHN', en: 'the boarding gate' },
      { ko: 'la douane', roman: 'la DWAN', en: 'customs' },
      { ko: 'le visa', roman: 'luh vee-ZAH', en: 'the visa' },
      { ko: 'un aller-retour', roman: 'uhn na-lay ruh-TOOR', en: 'a round-trip ticket' },
    ], F),
    vocabLesson('feelings', 'Feelings and needs', 'Express how you feel simply', [
      { ko: 'je suis content', roman: 'zhuh swee kohn-TAHN', en: 'I am happy' },
      { ko: 'je suis fatigué', roman: 'zhuh swee fa-tee-GAY', en: 'I am tired' },
      { ko: 'je suis inquiet', roman: 'zhuh swee zehn-KYEH', en: 'I am worried' },
      { ko: "j'ai peur", roman: 'zhay PUHR', en: 'I am afraid' },
      { ko: "j'ai besoin d'aide", roman: 'zhay buh-zwehn DEHD', en: 'I need help' },
      { ko: 'tout va bien', roman: 'too vah BYEHN', en: 'everything is fine' },
    ], F),
  ],
};
