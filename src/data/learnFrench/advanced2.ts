import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Advanced unit 2: C1-C2 connectors, discourse markers, formal letters,
 * academic openings and structured conclusions.
 */
export const FR_ADV_CONNECTORS_LETTERS: Unit = {
  id: 'fr-adv-connectors-letters',
  number: 2,
  title: 'Connectors and Formal Letters',
  description: 'Upgrade C1-C2 writing with precise logical transitions, formal email openings, diplomatic phrasing and strong closings.',
  emoji: '✉️',
  lessons: [
    vocabLesson('conn-addition', 'Addition and emphasis', 'Move beyond "et" and "aussi"', [
      { ko: 'de surcroît', roman: 'duh soor-KRWAH', en: 'moreover; furthermore' },
      { ko: 'en outre', roman: 'ahn NOO-truh', en: 'in addition' },
      { ko: 'par ailleurs', roman: 'par a-YUHR', en: 'besides; furthermore' },
      { ko: 'qui plus est', roman: 'kee ploo ZEH', en: 'what is more' },
      { ko: 'non seulement... mais aussi', roman: 'nohn suhl-mahn meh zoh-SEE', en: 'not only... but also' },
      { ko: 'notamment', roman: 'noh-ta-MAHN', en: 'notably; in particular' },
    ], F),
    vocabLesson('conn-contrast', 'Contrast and opposition', 'Nuanced ways to present opposing views', [
      { ko: 'néanmoins', roman: 'nay-ahn-MWEHN', en: 'nevertheless' },
      { ko: 'toutefois', roman: 'toot-FWAH', en: 'however; yet' },
      { ko: 'en contrepartie', roman: 'ahn kohn-truh-par-TEE', en: 'in return; on the flip side' },
      { ko: 'tandis que', roman: 'tahn-dee KUH', en: 'whereas' },
      { ko: 'alors que', roman: 'a-lohr KUH', en: 'while; whereas' },
      { ko: 'au contraire', roman: 'oh kohn-TREHR', en: 'on the contrary' },
    ], F),
    vocabLesson('conn-concession', 'Concession', 'Acknowledge the other side before countering', [
      { ko: 'certes', roman: 'SEHRT', en: 'admittedly; certainly' },
      { ko: 'il n’en demeure pas moins que', roman: 'eel nahn duh-muhr pah mwehn KUH', en: 'the fact remains that' },
      { ko: 'force est de constater que', roman: 'fohrss eh duh kohn-sta-tay KUH', en: 'one must observe that' },
      { ko: 'bien entendu', roman: 'byehn nahn-tahn-DOO', en: 'of course' },
      { ko: 'quand même', roman: 'kahn MEHM', en: 'still; all the same' },
      { ko: 'même si', roman: 'mehm SEE', en: 'even if' },
    ], F),
    vocabLesson('conn-cause-c1', 'Formal cause', 'Explain origins with register precision', [
      { ko: 'étant donné que', roman: 'ay-tahn doh-nay KUH', en: 'given that' },
      { ko: 'puisque', roman: 'pwees-KUH', en: 'since (already known)' },
      { ko: 'faute de', roman: 'foht DUH', en: 'for lack of' },
      { ko: 'compte tenu de', roman: 'kohnt tuh-noo DUH', en: 'taking into account' },
      { ko: 'vu que', roman: 'voo KUH', en: 'seeing that' },
      { ko: 'd’autant plus que', roman: 'doh-tahn ploo KUH', en: 'all the more so since' },
    ], F),
    vocabLesson('conn-consequence-c1', 'Formal consequence', 'State results and implications crisply', [
      { ko: 'de ce fait', roman: 'duh suh FEH', en: 'because of this fact' },
      { ko: 'd’où', roman: 'DOO', en: 'hence; from which' },
      { ko: 'par voie de conséquence', roman: 'par vwa duh kohn-say-KAHNS', en: 'consequently (very formal)' },
      { ko: 'ainsi', roman: 'ehn-SEE', en: 'thus; thereby' },
      { ko: 'si bien que', roman: 'see byehn KUH', en: 'so much so that' },
      { ko: 'ce qui implique que', roman: 'suh kee ehm-pleek KUH', en: 'which implies that' },
    ], F),
    vocabLesson('conn-structure', 'Structuring an essay', 'Guide the reader through each paragraph', [
      { ko: 'en premier lieu', roman: 'ahn pruh-myay LYUH', en: 'in the first place' },
      { ko: 'dans un second temps', roman: 'dahn zuhn suh-gohn TAHN', en: 'secondly; next' },
      { ko: 'enfin et surtout', roman: 'ahn-fehn ay soor-TOO', en: 'last and above all' },
      { ko: 'pour résumer', roman: 'poor ray-zoo-MAY', en: 'to summarize' },
      { ko: 'en somme', roman: 'ahn SOHM', en: 'in short; all in all' },
      { ko: 'en définitive', roman: 'ahn day-fee-nee-TEEV', en: 'ultimately' },
    ], F),
    vocabLesson('letter-openings', 'Formal letter openings', 'Standard French salutations and first lines', [
      { ko: 'Madame, Monsieur', roman: 'ma-dam muh-SYUH', en: 'Dear Sir or Madam' },
      { ko: 'je me permets de vous écrire', roman: 'zhuh muh pehr-meh duh voo zay-KREER', en: 'I am taking the liberty of writing to you' },
      { ko: 'suite à notre entretien', roman: 'sweet ah noh-trahn-truh-TYEHN', en: 'following our meeting' },
      { ko: 'en réponse à votre courrier', roman: 'ahn ray-pohnss ah voh-truh koo-RYAY', en: 'in reply to your letter' },
      { ko: 'j’ai l’honneur de', roman: 'zhay loh-nuhr DUH', en: 'I have the honor of' },
      { ko: 'par la présente', roman: 'par la pray-ZAHNT', en: 'hereby (by this letter)' },
    ], F),
    vocabLesson('letter-body', 'Formal letter body phrases', 'Request, attach and confirm politely', [
      { ko: 'veuillez trouver ci-joint', roman: 'vuh-yay troo-vay see-ZHWEHN', en: 'please find attached' },
      { ko: 'je vous prie de bien vouloir', roman: 'zhuh voo pree duh byehn voo-LWAHR', en: 'kindly; please be so good as to' },
      { ko: 'je reste à votre disposition', roman: 'zhuh rehst ah voh-truh dees-poh-zee-SYOHN', en: 'I remain at your disposal' },
      { ko: 'pour tout renseignement complémentaire', roman: 'poor too rahn-seh-nyuh-mahn kohm-play-mahn-TEHR', en: 'for any further information' },
      { ko: 'je tiens à vous informer', roman: 'zhuh tyehn ah voo zehn-fohr-MAY', en: 'I wish to inform you' },
      { ko: 'je vous remercie par avance', roman: 'zhuh voo ruh-mehr-see par a-VAHNS', en: 'thank you in advance' },
    ], F),
    vocabLesson('letter-closings', 'Formal letter closings', 'Classic French sign-offs', [
      { ko: 'dans l’attente de votre réponse', roman: 'dahn la-tahnt duh voh-truh ray-POHNSS', en: 'looking forward to your reply' },
      { ko: 'cordialement', roman: 'kohr-dyal-MAHN', en: 'kind regards' },
      { ko: 'bien cordialement', roman: 'byehn kohr-dyal-MAHN', en: 'warm regards' },
      { ko: 'veuillez agréer', roman: 'vuh-yay za-gray-AY', en: 'please accept (formal closing)' },
      { ko: 'mes salutations distinguées', roman: 'may sa-loo-ta-syohn dees-tehn-GAY', en: 'yours faithfully' },
      { ko: 'respectueusement', roman: 'rehs-pehk-too-uhz-MAHN', en: 'respectfully' },
    ], F),
    vocabLesson('complaints-formal', 'Writing a formal complaint', 'Stay firm, factual and courteous', [
      { ko: 'je déplore vivement', roman: 'zhuh day-plohr veev-MAHN', en: 'I strongly regret / deplore' },
      { ko: 'je vous saurais gré de', roman: 'zhuh voo soh-reh gray DUH', en: 'I would be grateful if you' },
      { ko: 'un préjudice', roman: 'uhn pray-zhoo-DEES', en: 'harm; loss; inconvenience' },
      { ko: 'remédier à la situation', roman: 'ruh-may-dyay ah la see-too-a-SYOHN', en: 'to remedy the situation' },
      { ko: 'un dédommagement', roman: 'uhn day-doh-mazh-MAHN', en: 'compensation' },
      { ko: 'dans les plus brefs délais', roman: 'dahn lay ploo brehf day-LEH', en: 'as soon as possible' },
    ], F),
    vocabLesson('academic-verbs', 'Academic reporting verbs', 'Replace "dire" and "penser" in essays', [
      { ko: 'soutenir', roman: 'soo-tuh-NEER', en: 'to argue; to maintain' },
      { ko: 'nuancer', roman: 'noo-ahn-SAY', en: 'to qualify; to add nuance' },
      { ko: 'réfuter', roman: 'ray-foo-TAY', en: 'to refute' },
      { ko: 'illustrer', roman: 'ee-loos-TRAY', en: 'to illustrate' },
      { ko: 'corroborer', roman: 'koh-roh-boh-RAY', en: 'to corroborate' },
      { ko: 'démontrer', roman: 'day-mohn-TRAY', en: 'to demonstrate' },
    ], F),
    vocabLesson('nuance-c1', 'Hedging and precision', 'Sound measured and objective', [
      { ko: 'il conviendrait de', roman: 'eel kohn-vyehn-dreh DUH', en: 'it would be appropriate to' },
      { ko: 'dans une certaine mesure', roman: 'dahn zoon sehr-tehn muh-ZOOR', en: 'to a certain extent' },
      { ko: 'à première vue', roman: 'ah pruh-myehr VOO', en: 'at first glance' },
      { ko: 'en apparence', roman: 'ahn na-pa-RAHNS', en: 'apparently; on the surface' },
      { ko: 'à vrai dire', roman: 'ah vreh DEER', en: 'to tell the truth' },
      { ko: 'tout compte fait', roman: 'too kohnt FEH', en: 'all things considered' },
    ], F),
  ],
};
