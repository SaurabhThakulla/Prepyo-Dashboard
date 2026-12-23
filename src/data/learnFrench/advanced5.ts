import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Advanced unit 5: high-level argumentation, debating, synthesis,
 * refuting counterarguments, evaluating evidence and rhetorical polish.
 */
export const FR_ADV_ARGUING: Unit = {
  id: 'fr-adv-arguing',
  number: 5,
  title: 'Arguing and Debating',
  description: 'Build persuasive C1-C2 arguments for TCF Task 3 and TEF Section B: thesis statements, rebuttals, synthesis and rhetoric.',
  emoji: '🎤',
  lessons: [
    vocabLesson('thesis-openers', 'Introducing a thesis', 'Open an essay or speech with authority', [
      { ko: 'il convient de s’interroger sur', roman: 'eel kohn-vyehn duh sehn-teh-roh-zhay SOOR', en: 'it is worth asking about' },
      { ko: 'cette question suscite un vif débat', roman: 'seht kehs-tyohn soo-seet uhn veef day-BAH', en: 'this question sparks lively debate' },
      { ko: 'je défends la thèse selon laquelle', roman: 'zhuh day-fahn la tehz suh-lohn la-KEHL', en: 'I defend the thesis that' },
      { ko: 'nous analyserons tout d’abord', roman: 'noo za-na-lee-zuh-rohn too da-BOHR', en: 'we will first analyze' },
      { ko: 'un sujet d’actualité brûlant', roman: 'uhn soo-zheh dak-too-a-lee-tay broo-LAHN', en: 'a pressing current topic' },
      { ko: 'il est légitime de se demander', roman: 'eel eh lay-zhee-teem duh suh duh-mahn-DAY', en: 'it is legitimate to wonder' },
    ], F),
    vocabLesson('presenting-arguments', 'Building strong arguments', 'Frame points logically and clearly', [
      { ko: 'un argument de poids', roman: 'uhn nar-goo-mahn duh PWAH', en: 'a weighty argument' },
      { ko: 'il est indéniable que', roman: 'eel eh tehn-day-nya-bluh KUH', en: 'it is undeniable that' },
      { ko: 'à l’appui de cette idée', roman: 'ah la-pwee duh seht ee-DAY', en: 'in support of this idea' },
      { ko: 'en témoigne', roman: 'ahn tay-MWAN-yuh', en: 'as shown by' },
      { ko: 'force est de reconnaître', roman: 'fohrss eh duh ruh-koh-NEH-truh', en: 'one must acknowledge' },
      { ko: 'cela s’explique par', roman: 'suh-la sehks-pleek PAR', en: 'this is explained by' },
    ], F),
    vocabLesson('counter-arguments', 'Counterarguments and rebuttals', 'Concede gracefully, then refute firmly', [
      { ko: 'on pourrait objecter que', roman: 'ohn poo-reh ohb-zhehk-tay KUH', en: 'one could object that' },
      { ko: 'certains avancent que', roman: 'sehr-tehn a-vahns KUH', en: 'some argue that' },
      { ko: 'cet argument a ses limites', roman: 'seht ar-goo-mahn a say lee-MEET', en: 'this argument has its limits' },
      { ko: 'cette vision est réductrice', roman: 'seht vee-zyohn eh ray-dook-TREES', en: 'this view is overly simplistic' },
      { ko: 'il faut cependant relativiser', roman: 'eel foh suh-pahn-dahn ruh-la-tee-vee-ZAY', en: 'however, this must be put in perspective' },
      { ko: 'loin de résoudre le problème', roman: 'lwehn duh ray-zoo-druh luh proh-BLEHM', en: 'far from solving the problem' },
    ], F),
    vocabLesson('comparing-views', 'Comparing two viewpoints', 'Essential for TCF Writing Task 3', [
      { ko: 'les deux documents s’accordent sur', roman: 'lay duh doh-koo-mahn sa-kohrd SOOR', en: 'both documents agree on' },
      { ko: 'le premier auteur privilégie', roman: 'luh pruh-myay oh-tuhr pree-vee-lay-ZHEE', en: 'the first author favors' },
      { ko: 'le second adopte une position opposée', roman: 'luh suh-gohn a-dohpt oon poh-zee-syohn oh-poh-ZAY', en: 'the second takes the opposite stance' },
      { ko: 'ils divergent quant à', roman: 'eel dee-vehrzh kahn TAH', en: 'they differ as to' },
      { ko: 'un point de convergence', roman: 'uhn pwehn duh kohn-vehr-ZHAHNS', en: 'a point of agreement' },
      { ko: 'un point de divergence', roman: 'uhn pwehn duh dee-vehr-ZHAHNS', en: 'a point of disagreement' },
    ], F),
    vocabLesson('evaluating-evidence', 'Evaluating claims and data', 'Weigh reliability and strength', [
      { ko: 'cette étude repose sur', roman: 'seht ay-tood ruh-pohz SOOR', en: 'this study is based on' },
      { ko: 'les chiffres révèlent que', roman: 'lay shee-fruh ray-vehl KUH', en: 'the figures reveal that' },
      { ko: 'il serait imprudent de conclure', roman: 'eel suh-reh tehm-proo-dahn duh kohn-KLOOR', en: 'it would be rash to conclude' },
      { ko: 'corrélation n’est pas causalité', roman: 'koh-ray-la-syohn neh pah koh-za-lee-TAY', en: 'correlation is not causation' },
      { ko: 'à l’échelle mondiale', roman: 'ah lay-shehl mohn-DYAL', en: 'on a global scale' },
      { ko: 'faute de preuves solides', roman: 'foht duh pruhv soh-LEED', en: 'for lack of solid proof' },
    ], F),
    vocabLesson('expressing-certainty', 'Shades of certainty', 'From cautious to decisive', [
      { ko: 'sans l’ombre d’un doute', roman: 'sahn lohm-bruh duhn DOOT', en: 'beyond a shadow of a doubt' },
      { ko: 'il va sans dire que', roman: 'eel vah sahn deer KUH', en: 'it goes without saying that' },
      { ko: 'il est fort probable que', roman: 'eel eh fohr proh-ba-bluh KUH', en: 'it is very likely that' },
      { ko: 'il est peu vraisemblable que', roman: 'eel eh puh vreh-sahm-bla-bluh KUH', en: 'it is unlikely that' },
      { ko: 'rien n’indique que', roman: 'ryehn nehn-deek KUH', en: 'nothing indicates that' },
      { ko: 'jusqu’à preuve du contraire', roman: 'zhoos-ka pruhv doo kohn-TREHR', en: 'until proven otherwise' },
    ], F),
    vocabLesson('proposals-solutions', 'Proposing realistic solutions', 'End debates with constructive actions', [
      { ko: 'il serait judicieux de', roman: 'eel suh-reh zhoo-dee-syuh DUH', en: 'it would be wise to' },
      { ko: 'une piste envisageable', roman: 'oon peest ahn-vee-za-ZHA-bluh', en: 'a possible avenue' },
      { ko: 'à court et long terme', roman: 'ah koor ay lohn TEHRM', en: 'in the short and long term' },
      { ko: 'trouver un juste milieu', roman: 'troo-vay uhn zhoost mee-LYUH', en: 'to find a happy medium' },
      { ko: 'sensibiliser le public', roman: 'sahn-see-bee-lee-zay luh poo-BLEEK', en: 'to raise public awareness' },
      { ko: 'un plan d’action concret', roman: 'uhn plahn dak-syohn kohn-KREH', en: 'a concrete action plan' },
    ], F),
    vocabLesson('debate-phrases', 'Managing a live debate', 'Respond quickly in speaking exams', [
      { ko: 'permettez-moi de nuancer', roman: 'pehr-meh-tay-mwa duh noo-ahn-SAY', en: 'allow me to qualify that' },
      { ko: 'c’est une excellente question', roman: 'seh toon ehk-seh-lahnt kehs-TYOHN', en: 'that is an excellent question' },
      { ko: 'je m’inscris en faux contre', roman: 'zhuh mehn-skree zahn foh KOHN-truh', en: 'I strongly disagree with' },
      { ko: 'remettons les choses dans leur contexte', roman: 'ruh-meh-tohn lay shohz dahn luhr kohn-TEHKST', en: 'let us put things in context' },
      { ko: 'mon propos n’est pas de', roman: 'mohn proh-poh neh pah DUH', en: 'my point is not to' },
      { ko: 'sur ce point précis', roman: 'soor suh pwehn pray-SEE', en: 'on this specific point' },
    ], F),
    vocabLesson('conclusions-c2', 'Strong conclusions', 'Leave a lasting impression', [
      { ko: 'en guise de conclusion', roman: 'ahn geez duh kohn-kloo-ZYOHN', en: 'by way of conclusion' },
      { ko: 'il ressort de cette analyse que', roman: 'eel ruh-sohr duh seht a-na-leez KUH', en: 'it emerges from this analysis that' },
      { ko: 'il appartient désormais à', roman: 'eel a-par-tyehn day-zohr-meh AH', en: 'it is now up to' },
      { ko: 'ouvrir la voie à', roman: 'oo-vreer la vwa AH', en: 'to pave the way for' },
      { ko: 'un équilibre fragile', roman: 'uhn nay-kee-lee-bruh fra-ZHEEL', en: 'a fragile balance' },
      { ko: 'l’avenir nous le dira', roman: 'la-vuh-neer noo luh dee-RAH', en: 'time will tell' },
    ], F),
    vocabLesson('rhetorical-polish', 'Rhetorical polish', 'Sound eloquent and idiomatic', [
      { ko: 'il ne s’agit pas seulement de', roman: 'eel nuh sa-zhee pah suhl-mahn DUH', en: 'it is not only a matter of' },
      { ko: 'loin s’en faut', roman: 'lwehn sahn FOH', en: 'far from it' },
      { ko: 'à bien des égards', roman: 'ah byehn day zay-GAR', en: 'in many respects' },
      { ko: 'qu’on le veuille ou non', roman: 'kohn luh vuhy oo NOHN', en: 'whether we like it or not' },
      { ko: 'le jeu en vaut la chandelle', roman: 'luh zhuh ahn voh la shahn-DEHL', en: 'the game is worth the candle' },
      { ko: 'ne pas jeter l’éponge', roman: 'nuh pah zhuh-tay lay-POHNZH', en: 'not to throw in the towel' },
    ], F),
    vocabLesson('synthesis-verbs', 'Synthesis verbs', 'Condense multiple texts cleanly', [
      { ko: 'synthétiser', roman: 'sehn-tay-tee-ZAY', en: 'to synthesize' },
      { ko: 'mettre en lumière', roman: 'meh-truh ahn loo-MYEHR', en: 'to shed light on' },
      { ko: 'mettre en garde contre', roman: 'meh-truh ahn gard KOHN-truh', en: 'to warn against' },
      { ko: 'remettre en question', roman: 'ruh-meh-truh ahn kehs-TYOHN', en: 'to call into question' },
      { ko: 'plaider en faveur de', roman: 'pleh-day ahn fa-vuhr DUH', en: 'to plead in favor of' },
      { ko: 'tempérer', roman: 'tahm-pay-RAY', en: 'to moderate; to temper' },
    ], F),
    vocabLesson('exam-reflection', 'Self-evaluation phrases', 'Reflect on fluency and exam strategy', [
      { ko: 'la cohérence', roman: 'la koh-ay-RAHNS', en: 'coherence' },
      { ko: 'la fluidité', roman: 'la floo-ee-dee-TAY', en: 'fluency' },
      { ko: 'le registre soutenu', roman: 'luh ruh-zhees-truh soot-NOO', en: 'formal register' },
      { ko: 'la maîtrise lexicale', roman: 'la meh-treez lehk-see-KAL', en: 'vocabulary mastery' },
      { ko: 'la précision grammaticale', roman: 'la pray-see-zyohn gra-ma-tee-KAL', en: 'grammatical accuracy' },
      { ko: 'l’argumentation structurée', roman: 'lar-goo-mahn-ta-syohn strook-too-RAY', en: 'structured argumentation' },
    ], F),
  ],
};
