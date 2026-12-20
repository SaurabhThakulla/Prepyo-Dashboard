import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Beginner unit 7: near future (aller + infinitive), recent past (venir de),
 * passé composé with avoir and être, and reflexive/pronominal verbs.
 */
export const FR_PAST_FUTURE: Unit = {
  id: 'fr-past-future',
  number: 7,
  title: 'Past and Near Future',
  description: 'Talk about what you are going to do, what just happened, what you did yesterday, and daily reflexive routines.',
  emoji: '⏮️',
  lessons: [
    vocabLesson('near-future', 'Near future (aller + verb)', 'Express plans easily with aller', [
      { ko: 'je vais manger', roman: 'zhuh veh mahn-ZHAY', en: 'I am going to eat' },
      { ko: 'tu vas partir', roman: 'too vah par-TEER', en: 'you are going to leave' },
      { ko: 'il va pleuvoir', roman: 'eel vah pluh-VWAHR', en: 'it is going to rain' },
      { ko: 'nous allons voir', roman: 'noo za-lohn VWAHR', en: 'we are going to see' },
      { ko: 'vous allez aimer', roman: 'voo za-lay eh-MAY', en: 'you are going to like it' },
      { ko: 'ils vont arriver', roman: 'eel vohn ta-ree-VAY', en: 'they are going to arrive' },
    ], F),
    vocabLesson('recent-past', 'Recent past (venir de)', 'Say what just happened', [
      { ko: 'je viens de manger', roman: 'zhuh vyehn duh mahn-ZHAY', en: 'I just ate' },
      { ko: "je viens d'arriver", roman: 'zhuh vyehn da-ree-VAY', en: 'I just arrived' },
      { ko: 'elle vient de partir', roman: 'ehl vyehn duh par-TEER', en: 'she just left' },
      { ko: 'nous venons de finir', roman: 'noo vuh-nohn duh fee-NEER', en: 'we just finished' },
      { ko: 'le train vient de passer', roman: 'luh trehn vyehn duh pa-SAY', en: 'the train just passed' },
      { ko: 'il vient de téléphoner', roman: 'eel vyehn duh tay-lay-foh-NAY', en: 'he just called' },
    ], F),
    vocabLesson('pc-er-verbs', 'Passé composé (-er verbs)', 'avoir + past participle ending in -é', [
      { ko: "j'ai parlé", roman: 'zhay par-LAY', en: 'I spoke' },
      { ko: "j'ai mangé", roman: 'zhay mahn-ZHAY', en: 'I ate' },
      { ko: "j'ai travaillé", roman: 'zhay tra-va-YAY', en: 'I worked' },
      { ko: "j'ai acheté", roman: 'zhay ash-TAY', en: 'I bought' },
      { ko: "j'ai regardé", roman: 'zhay ruh-gar-DAY', en: 'I watched' },
      { ko: "j'ai écouté", roman: 'zhay ay-koo-TAY', en: 'I listened' },
    ], F),
    vocabLesson('pc-ir-re', 'Passé composé (-ir and -re)', 'Past participles ending in -i and -u', [
      { ko: "j'ai fini", roman: 'zhay fee-NEE', en: 'I finished' },
      { ko: "j'ai choisi", roman: 'zhay shwa-ZEE', en: 'I chose' },
      { ko: "j'ai vendu", roman: 'zhay vahn-DOO', en: 'I sold' },
      { ko: "j'ai attendu", roman: 'zhay a-tahn-DOO', en: 'I waited' },
      { ko: "j'ai répondu", roman: 'zhay ray-pohn-DOO', en: 'I answered' },
      { ko: "j'ai entendu", roman: 'zhay ahn-tahn-DOO', en: 'I heard' },
    ], F),
    vocabLesson('pc-irregular', 'Irregular past participles', 'Must-know past forms with avoir', [
      { ko: "j'ai fait", roman: 'zhay FEH', en: 'I did; I made' },
      { ko: "j'ai pris", roman: 'zhay PREE', en: 'I took' },
      { ko: "j'ai vu", roman: 'zhay VOO', en: 'I saw' },
      { ko: "j'ai bu", roman: 'zhay BOO', en: 'I drank' },
      { ko: "j'ai lu", roman: 'zhay LOO', en: 'I read' },
      { ko: "j'ai écrit", roman: 'zhay ay-KREE', en: 'I wrote' },
    ], F),
    vocabLesson('pc-avoir-etre', 'Passé composé with être', 'Verbs of motion and change agree with the subject', [
      { ko: 'je suis allé', roman: 'zhuh swee za-LAY', en: 'I went (masc.)', note: 'Add -e if you are a woman: je suis allée.' },
      { ko: 'je suis arrivé', roman: 'zhuh swee za-ree-VAY', en: 'I arrived' },
      { ko: 'elle est partie', roman: 'ehl eh par-TEE', en: 'she left' },
      { ko: 'il est venu', roman: 'eel eh vuh-NOO', en: 'he came' },
      { ko: 'nous sommes rentrés', roman: 'noo sohm rahn-TRAY', en: 'we returned home' },
      { ko: 'ils sont nés', roman: 'eel sohn NAY', en: 'they were born' },
    ], F),
    vocabLesson('pc-negative', 'Negative past tense', 'Wrap ne... pas around avoir or être', [
      { ko: "je n'ai pas compris", roman: 'zhuh nay pah kohm-PREE', en: 'I did not understand' },
      { ko: "je n'ai pas vu", roman: 'zhuh nay pah VOO', en: 'I did not see' },
      { ko: "elle n'est pas venue", roman: 'ehl neh pah vuh-NOO', en: 'she did not come' },
      { ko: "nous n'avons pas fini", roman: 'noo na-vohn pah fee-NEE', en: 'we did not finish' },
      { ko: "je n'ai rien dit", roman: 'zhuh nay ryehn DEE', en: 'I said nothing' },
      { ko: "il n'est jamais allé", roman: 'eel neh zha-meh za-LAY', en: 'he never went' },
    ], F),
    vocabLesson('reflexive-morning', 'Morning routine verbs', 'Pronominal verbs describe actions done to yourself', [
      { ko: 'je me réveille', roman: 'zhuh muh ray-VEHY', en: 'I wake up' },
      { ko: 'je me lève', roman: 'zhuh muh LEHV', en: 'I get up' },
      { ko: 'je me douche', roman: 'zhuh muh DOOSH', en: 'I take a shower' },
      { ko: "je m'habille", roman: 'zhuh ma-BEEY', en: 'I get dressed' },
      { ko: 'je me brosse les dents', roman: 'zhuh muh brohs lay DAHN', en: 'I brush my teeth' },
      { ko: 'je me couche', roman: 'zhuh muh KOOSH', en: 'I go to bed' },
    ], F),
    vocabLesson('reflexive-life', 'Everyday reflexive verbs', 'Other common pronominal verbs', [
      { ko: 'se reposer', roman: 'suh ruh-poh-ZAY', en: 'to rest' },
      { ko: 'se promener', roman: 'suh proh-muh-NAY', en: 'to take a walk' },
      { ko: 'se dépêcher', roman: 'suh day-peh-SHAY', en: 'to hurry up' },
      { ko: "s'asseoir", roman: 'sa-SWAHR', en: 'to sit down' },
      { ko: 'se souvenir', roman: 'suh soo-vuh-NEER', en: 'to remember' },
      { ko: 'se préparer', roman: 'suh pray-pa-RAY', en: 'to get ready' },
    ], F),
    vocabLesson('past-time-markers', 'Past time expressions', 'Signal words for the past', [
      { ko: 'hier soir', roman: 'yehr SWAHR', en: 'last night' },
      { ko: 'la semaine dernière', roman: 'la suh-mehn dehr-NYEHR', en: 'last week' },
      { ko: 'le mois dernier', roman: 'luh mwa dehr-NYAY', en: 'last month' },
      { ko: "l'année dernière", roman: 'la-nay dehr-NYEHR', en: 'last year' },
      { ko: 'il y a deux jours', roman: 'eel ya duh ZHOOR', en: 'two days ago' },
      { ko: 'ce matin', roman: 'suh ma-TEHN', en: 'this morning' },
    ], F),
    vocabLesson('future-time-markers', 'Future time expressions', 'Signal words for upcoming plans', [
      { ko: 'ce soir', roman: 'suh SWAHR', en: 'tonight; this evening' },
      { ko: 'demain matin', roman: 'duh-mehn ma-TEHN', en: 'tomorrow morning' },
      { ko: 'la semaine prochaine', roman: 'la suh-mehn proh-SHEHN', en: 'next week' },
      { ko: 'le mois prochain', roman: 'luh mwa proh-SHEHN', en: 'next month' },
      { ko: "l'année prochaine", roman: 'la-nay proh-SHEHN', en: 'next year' },
      { ko: 'plus tard', roman: 'ploo TAR', en: 'later' },
    ], F),
    vocabLesson('pc-reflexive', 'Reflexives in the past', 'Always use être in the passé composé', [
      { ko: 'je me suis levé', roman: 'zhuh muh swee luh-VAY', en: 'I got up' },
      { ko: 'je me suis couché tard', roman: 'zhuh muh swee koo-shay TAR', en: 'I went to bed late' },
      { ko: "elle s'est dépêchée", roman: 'ehl seh day-peh-SHAY', en: 'she hurried' },
      { ko: 'nous nous sommes promenés', roman: 'noo noo sohm proh-muh-NAY', en: 'we went for a walk' },
      { ko: "il s'est reposé", roman: 'eel seh ruh-poh-ZAY', en: 'he rested' },
      { ko: 'ils se sont rencontrés', roman: 'eel suh sohn rahn-kohn-TRAY', en: 'they met each other' },
    ], F),
  ],
};
