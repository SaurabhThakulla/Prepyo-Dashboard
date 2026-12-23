import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Beginner unit 5: present tense — subject pronouns, être, avoir, regular
 * -er/-ir/-re verbs, key irregular verbs (aller, faire, venir, prendre,
 * pouvoir, vouloir, devoir, savoir).
 */
export const FR_PRESENT: Unit = {
  id: 'fr-present',
  number: 5,
  title: 'Present Tense',
  description: 'Build real sentences in the present with être, avoir, regular -er, -ir and -re verbs, and essential irregular verbs.',
  emoji: '⚡',
  lessons: [
    vocabLesson('subject-pronouns', 'Subject pronouns', 'Who is doing the action', [
      { ko: 'je', roman: 'ZHUH', en: 'I', note: "Becomes j' before a vowel sound: j'ai, j'aime." },
      { ko: 'il', roman: 'EEL', en: 'he; it (masc.)' },
      { ko: 'elle', roman: 'EHL', en: 'she; it (fem.)' },
      { ko: 'on', roman: 'OHN', en: 'we; one (casual)', note: 'Very common in spoken French for "we", using the il/elle verb form.' },
      { ko: 'nous', roman: 'NOO', en: 'we (standard)' },
      { ko: 'ils', roman: 'EEL', en: 'they (masc. or mixed)' },
    ], F),
    vocabLesson('verb-etre', 'To be (être)', 'The most important verb in French', [
      { ko: 'je suis', roman: 'zhuh SWEE', en: 'I am' },
      { ko: 'tu es', roman: 'too EH', en: 'you are (casual)' },
      { ko: 'il est', roman: 'eel EH', en: 'he is' },
      { ko: 'nous sommes', roman: 'noo SOHM', en: 'we are' },
      { ko: 'vous êtes', roman: 'voo ZEHT', en: 'you are (polite / plural)' },
      { ko: 'ils sont', roman: 'eel SOHN', en: 'they are' },
    ], F),
    vocabLesson('verb-avoir', 'To have (avoir)', 'Also used for age and feelings (j’ai froid)', [
      { ko: "j'ai", roman: 'ZHAY', en: 'I have' },
      { ko: 'tu as', roman: 'too AH', en: 'you have (casual)' },
      { ko: 'elle a', roman: 'ehl AH', en: 'she has' },
      { ko: 'ils ont', roman: 'eel ZOHN', en: 'they have' },
      { ko: "j'ai faim", roman: 'zhay FEHN', en: 'I am hungry', note: 'Literally "I have hunger".' },
      { ko: "j'ai soif", roman: 'zhay SWAF', en: 'I am thirsty' },
    ], F),
    vocabLesson('er-verbs-1', 'Regular -er verbs (1)', 'Most French verbs end in -er', [
      { ko: 'je parle', roman: 'zhuh PARL', en: 'I speak' },
      { ko: "j'habite", roman: 'zha-BEET', en: 'I live' },
      { ko: 'je travaille', roman: 'zhuh tra-VAY', en: 'I work' },
      { ko: "j'étudie", roman: 'zhay-too-DEE', en: 'I study' },
      { ko: "j'aime", roman: 'ZHEHM', en: 'I like; I love' },
      { ko: "j'écoute", roman: 'zhay-KOOT', en: 'I listen' },
    ], F),
    vocabLesson('er-verbs-2', 'Regular -er verbs (2)', 'More everyday -er actions', [
      { ko: 'je regarde', roman: 'zhuh ruh-GARD', en: 'I watch; I look at' },
      { ko: 'je mange', roman: 'zhuh MAHNZH', en: 'I eat' },
      { ko: "j'achète", roman: 'zha-SHEHT', en: 'I buy' },
      { ko: 'je cherche', roman: 'zhuh SHEHRSH', en: 'I look for' },
      { ko: 'je marche', roman: 'zhuh MARSH', en: 'I walk' },
      { ko: 'je prépare', roman: 'zhuh pray-PAR', en: 'I prepare' },
    ], F),
    vocabLesson('ir-verbs', 'Regular -ir verbs', 'Drop -ir and add -is, -is, -it, -issons, -issez, -issent', [
      { ko: 'je finis', roman: 'zhuh fee-NEE', en: 'I finish' },
      { ko: 'je choisis', roman: 'zhuh shwa-ZEE', en: 'I choose' },
      { ko: 'je réussis', roman: 'zhuh ray-oo-SEE', en: 'I succeed' },
      { ko: 'nous finissons', roman: 'noo fee-nee-SOHN', en: 'we finish' },
      { ko: 'vous choisissez', roman: 'voo shwa-zee-SAY', en: 'you choose' },
      { ko: 'ils réussissent', roman: 'eel ray-oo-SEES', en: 'they succeed' },
    ], F),
    vocabLesson('re-verbs', 'Regular -re verbs', 'Drop -re and add -s, -s, -, -ons, -ez, -ent', [
      { ko: 'je vends', roman: 'zhuh VAHN', en: 'I sell' },
      { ko: "j'attends", roman: 'zha-TAHN', en: 'I wait' },
      { ko: "j'entends", roman: 'zhahn-TAHN', en: 'I hear' },
      { ko: 'je réponds', roman: 'zhuh ray-POHN', en: 'I answer' },
      { ko: 'nous attendons', roman: 'noo za-tahn-DOHN', en: 'we wait' },
      { ko: 'vous répondez', roman: 'voo ray-pohn-DAY', en: 'you answer' },
    ], F),
    vocabLesson('verb-aller', 'To go (aller)', 'Also used to build the near future', [
      { ko: 'je vais', roman: 'zhuh VEH', en: 'I go' },
      { ko: 'tu vas', roman: 'too VAH', en: 'you go (casual)' },
      { ko: 'il va', roman: 'eel VAH', en: 'he goes' },
      { ko: 'nous allons', roman: 'noo za-LOHN', en: 'we go' },
      { ko: 'vous allez', roman: 'voo za-LAY', en: 'you go (polite / plural)' },
      { ko: 'ils vont', roman: 'eel VOHN', en: 'they go' },
    ], F),
    vocabLesson('verb-faire', 'To do / make (faire)', 'Common in weather, sports and chores', [
      { ko: 'je fais', roman: 'zhuh FEH', en: 'I do; I make' },
      { ko: 'nous faisons', roman: 'noo fuh-ZOHN', en: 'we do; we make' },
      { ko: 'vous faites', roman: 'voo FEHT', en: 'you do (polite / plural)' },
      { ko: 'ils font', roman: 'eel FOHN', en: 'they do' },
      { ko: 'faire du sport', roman: 'fehr doo SPOHR', en: 'to play sports' },
      { ko: 'faire les courses', roman: 'fehr lay KOORS', en: 'to go grocery shopping' },
    ], F),
    vocabLesson('verbs-pouvoir-vouloir', 'Can and want', 'Pair with any infinitive verb', [
      { ko: 'je peux', roman: 'zhuh PUH', en: 'I can' },
      { ko: 'je veux', roman: 'zhuh VUH', en: 'I want' },
      { ko: 'vous pouvez', roman: 'voo poo-VAY', en: 'you can (polite)' },
      { ko: 'nous voulons', roman: 'noo voo-LOHN', en: 'we want' },
      { ko: 'je peux entrer ?', roman: 'zhuh puh ahn-TRAY', en: 'may I come in?' },
      { ko: 'je veux apprendre', roman: 'zhuh vuh a-PRAHN-druh', en: 'I want to learn' },
    ], F),
    vocabLesson('verbs-devoir-savoir', 'Must and know', 'Obligation and knowing facts', [
      { ko: 'je dois', roman: 'zhuh DWAH', en: 'I must; I have to' },
      { ko: 'je sais', roman: 'zhuh SEH', en: 'I know (a fact)' },
      { ko: 'je ne sais pas', roman: 'zhuh nuh seh PAH', en: "I don't know" },
      { ko: 'nous devons partir', roman: 'noo duh-vohn par-TEER', en: 'we must leave' },
      { ko: 'je connais', roman: 'zhuh koh-NEH', en: 'I know (a person or place)' },
      { ko: 'tu dois étudier', roman: 'too dwa zay-too-DYAY', en: 'you have to study' },
    ], F),
    vocabLesson('verbs-prendre-venir', 'To take and to come', 'Two irregular verbs used constantly', [
      { ko: 'je prends', roman: 'zhuh PRAHN', en: 'I take' },
      { ko: 'nous prenons', roman: 'noo pruh-NOHN', en: 'we take' },
      { ko: 'je viens', roman: 'zhuh VYEHN', en: 'I come' },
      { ko: 'nous venons', roman: 'noo vuh-NOHN', en: 'we come' },
      { ko: 'je prends le bus', roman: 'zhuh prahn luh BOOS', en: 'I take the bus' },
      { ko: 'elle vient ici', roman: 'ehl vyehn tee-SEE', en: 'she is coming here' },
    ], F),
  ],
};
