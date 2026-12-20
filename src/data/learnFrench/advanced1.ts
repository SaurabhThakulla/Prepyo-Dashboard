import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Advanced unit 1: recognizing passé simple, passive voice, indirect/reported
 * speech, past participle agreement and literary style.
 */
export const FR_ADV_TENSES_VOICE: Unit = {
  id: 'fr-adv-tenses-voice',
  number: 1,
  title: 'Literary Tenses, Passive and Reported Speech',
  description: 'Recognize passé simple in reading, master the passive voice, transform direct into indirect speech, and refine agreement.',
  emoji: '📜',
  lessons: [
    vocabLesson('passe-simple-er', 'Passé simple (-er verbs)', 'Recognize written narrative past forms', [
      { ko: 'il parla', roman: 'eel par-LAH', en: 'he spoke (literary)' },
      { ko: 'elle arriva', roman: 'ehl a-ree-VAH', en: 'she arrived (literary)' },
      { ko: 'ils donnèrent', roman: 'eel doh-NEHR', en: 'they gave (literary)' },
      { ko: 'il décida', roman: 'eel day-see-DAH', en: 'he decided (literary)' },
      { ko: 'elle regarda', roman: 'ehl ruh-gar-DAH', en: 'she looked (literary)' },
      { ko: 'ils entrèrent', roman: 'eel zahn-TREHR', en: 'they entered (literary)' },
    ], F),
    vocabLesson('passe-simple-irreg', 'Passé simple (common irregulars)', 'Spot être, avoir, faire, dire in articles and literature', [
      { ko: 'il fut', roman: 'eel FOO', en: 'he was (être)' },
      { ko: 'elle eut', roman: 'ehl OO', en: 'she had (avoir)' },
      { ko: 'il fit', roman: 'eel FEE', en: 'he did / made (faire)' },
      { ko: 'elle dit', roman: 'ehl DEE', en: 'she said (dire)' },
      { ko: 'il vint', roman: 'eel VEHN', en: 'he came (venir)' },
      { ko: 'ils virent', roman: 'eel VEER', en: 'they saw (voir)' },
    ], F),
    vocabLesson('passe-simple-more', 'More literary forms', 'Frequent verbs in historical and journalistic French', [
      { ko: 'il sut', roman: 'eel SOO', en: 'he learned / found out (savoir)' },
      { ko: 'elle put', roman: 'ehl POO', en: 'she was able to (pouvoir)' },
      { ko: 'il prit', roman: 'eel PREE', en: 'he took (prendre)' },
      { ko: 'ils voulurent', roman: 'eel voo-LOOR', en: 'they wanted (vouloir)' },
      { ko: 'il devint', roman: 'eel duh-VEHN', en: 'he became (devenir)' },
      { ko: 'elle écrivit', roman: 'ehl ay-kree-VEE', en: 'she wrote (écrire)' },
    ], F),
    vocabLesson('passive-present', 'Passive voice: present', 'être + past participle (+ par / de)', [
      { ko: 'le rapport est rédigé', roman: 'luh ra-pohr eh ray-dee-ZHAY', en: 'the report is drafted' },
      { ko: 'la loi est adoptée', roman: 'la lwa eh ta-dohp-TAY', en: 'the law is adopted' },
      { ko: 'ces règles sont respectées', roman: 'say reh-gluh sohn rehs-pehk-TAY', en: 'these rules are respected' },
      { ko: 'il est apprécié de tous', roman: 'eel eh ta-pray-syay duh TOOS', en: 'he is appreciated by all' },
      { ko: 'le site est géré par', roman: 'luh seet eh zhay-ray PAR', en: 'the site is managed by' },
      { ko: 'les données sont protégées', roman: 'lay doh-nay sohn proh-tay-ZHAY', en: 'the data is protected' },
    ], F),
    vocabLesson('passive-past-future', 'Passive voice: past and future', 'Shift être into any tense', [
      { ko: 'le pont a été construit', roman: 'luh pohn a ay-tay kohn-STRWEE', en: 'the bridge was built' },
      { ko: 'la réunion a été annulée', roman: 'la ray-oo-nyohn a ay-tay a-noo-LAY', en: 'the meeting was canceled' },
      { ko: 'le projet sera lancé', roman: 'luh proh-zheh suh-ra lahn-SAY', en: 'the project will be launched' },
      { ko: 'une solution sera trouvée', roman: 'oon soh-loo-syohn suh-ra troo-VAY', en: 'a solution will be found' },
      { ko: 'il était accusé de', roman: 'eel eh-teh ta-koo-zay DUH', en: 'he was accused of' },
      { ko: 'le livre avait été publié', roman: 'luh lee-vruh a-veh tay-tay poo-blee-AY', en: 'the book had been published' },
    ], F),
    vocabLesson('passive-alternatives', 'Avoiding the passive voice', 'Use on or reflexive verbs for natural French', [
      { ko: 'on dit que', roman: 'ohn dee KUH', en: 'it is said that' },
      { ko: 'cela se vend bien', roman: 'suh-la suh vahn BYEHN', en: 'that sells well' },
      { ko: 'ça se prononce ainsi', roman: 'sa suh proh-nohn tehn-SEE', en: 'it is pronounced like this' },
      { ko: 'il se trouve que', roman: 'eel suh troov KUH', en: 'it happens that' },
      { ko: 'on considère que', roman: 'ohn kohn-see-dehr KUH', en: 'it is considered that' },
      { ko: 'on estime que', roman: 'ohn nehs-teem KUH', en: 'it is estimated that' },
    ], F),
    vocabLesson('reported-present', 'Reported speech (present)', 'Introduce statements with que, si, or ce que', [
      { ko: 'il affirme que', roman: 'eel a-feerm KUH', en: 'he states that' },
      { ko: 'elle demande si', roman: 'ehl duh-mahnd SEE', en: 'she asks whether' },
      { ko: 'il veut savoir ce qui', roman: 'eel vuh sa-vwahr suh KEE', en: 'he wants to know what (subject)' },
      { ko: 'elle ignore ce que', roman: 'ehl ee-nyohr suh KUH', en: 'she does not know what (object)' },
      { ko: 'ils précisent que', roman: 'eel pray-seez KUH', en: 'they specify that' },
      { ko: 'elle souligne que', roman: 'ehl soo-leen KUH', en: 'she emphasizes that' },
    ], F),
    vocabLesson('reported-past', 'Reported speech (tense shifts)', 'Past main verb shifts present → imperfect', [
      { ko: 'il a dit qu’il venait', roman: 'eel a dee keel vuh-NEH', en: 'he said he was coming' },
      { ko: 'elle a annoncé qu’elle partirait', roman: 'ehl a a-nohn-say kehl par-tee-REH', en: 'she announced she would leave' },
      { ko: 'ils ont expliqué qu’ils avaient fini', roman: 'eel zohn tehks-plee-kay keel za-veh fee-NEE', en: 'they explained they had finished' },
      { ko: 'elle m’a demandé de venir', roman: 'ehl ma duh-mahn-day duh vuh-NEER', en: 'she asked me to come' },
      { ko: 'il a ajouté que', roman: 'eel a a-zhoo-tay KUH', en: 'he added that' },
      { ko: 'le lendemain', roman: 'luh lahn-duh-MEHN', en: 'the next day' },
    ], F),
    vocabLesson('reported-time', 'Reported speech time markers', 'Adjust time expressions in indirect speech', [
      { ko: 'la veille', roman: 'la VEHY', en: 'the day before' },
      { ko: 'le mois précédent', roman: 'luh mwa pray-say-DAHN', en: 'the previous month' },
      { ko: 'la semaine suivante', roman: 'la suh-mehn swee-VAHNT', en: 'the following week' },
      { ko: 'deux jours plus tôt', roman: 'duh zhoor ploo TOH', en: 'two days earlier' },
      { ko: 'à ce moment-là', roman: 'ah suh moh-mahn-LAH', en: 'at that moment' },
      { ko: 'dorénavant', roman: 'doh-ray-na-VAHN', en: 'from now on' },
    ], F),
    vocabLesson('agreement-advanced', 'Past participle agreement', 'When direct objects precede avoir', [
      { ko: 'la lettre que j’ai écrite', roman: 'la leh-truh kuh zhay ay-KREET', en: 'the letter that I wrote' },
      { ko: 'les livres que j’ai lus', roman: 'lay lee-vruh kuh zhay LOO', en: 'the books that I read' },
      { ko: 'je l’ai vue', roman: 'zhuh lay VOO', en: 'I saw her' },
      { ko: 'elle s’est lavé les mains', roman: 'ehl seh la-vay lay MEHN', en: 'she washed her hands' },
      { ko: 'elle s’est blessée', roman: 'ehl seh bleh-SAY', en: 'she hurt herself' },
      { ko: 'les décisions prises', roman: 'lay day-see-zyohn PREEZ', en: 'the decisions taken' },
    ], F),
    vocabLesson('cond-past-2', 'Reporting unverified facts', 'Journalistic conditional (allegedly)', [
      { ko: 'selon les médias, il aurait', roman: 'suh-lohn lay may-dya eel oh-REH', en: 'according to media, he allegedly' },
      { ko: 'le suspect aurait fui', roman: 'luh soos-peh oh-reh FWEE', en: 'the suspect reportedly fled' },
      { ko: 'l’accord serait signé', roman: 'la-kohr suh-reh see-NYAY', en: 'the deal would reportedly be signed' },
      { ko: 'ils auraient refusé', roman: 'eel zoh-reh ruh-foo-ZAY', en: 'they reportedly refused' },
      { ko: 'la mesure entrerait en vigueur', roman: 'la muh-zoor ahn-truh-reh tahn vee-GUHR', en: 'the measure would take effect' },
      { ko: 'rien n’est confirmé', roman: 'ryehn neh kohn-feer-MAY', en: 'nothing is confirmed' },
    ], F),
    vocabLesson('literary-inversions', 'Formal inversions', 'Elevated style in essays and speeches', [
      { ko: 'peut-être viendra-t-il', roman: 'puh-teh-truh vyehn-dra-TEEL', en: 'perhaps he will come' },
      { ko: 'ainsi peut-on dire', roman: 'ehn-see puh-tohn DEER', en: 'thus one can say' },
      { ko: 'encore faut-il que', roman: 'ahn-kohr foh-teel KUH', en: 'it is still necessary that' },
      { ko: 'sans doute a-t-il raison', roman: 'sahn doot a-teel reh-ZOHN', en: 'no doubt he is right' },
      { ko: 'à peine avait-il fini', roman: 'ah pehn a-veh-teel fee-NEE', en: 'hardly had he finished' },
      { ko: 'quoi qu’il en soit', roman: 'kwa keel ahn SWAH', en: 'be that as it may' },
    ], F),
  ],
};
