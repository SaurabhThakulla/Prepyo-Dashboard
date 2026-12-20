import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Intermediate unit 6: conversation skills, expressing opinions, agreeing,
 * disagreeing, reading news, environment, technology and society.
 */
export const FR_INT_CONVO_NEWS: Unit = {
  id: 'fr-int-convo-news',
  number: 6,
  title: 'Conversation and News',
  description: 'Express opinions, agree and disagree politely, understand news reports, and discuss society and technology.',
  emoji: '📰',
  lessons: [
    vocabLesson('opinions-b1', 'Giving your opinion', 'Openers for TCF/TEF speaking and writing', [
      { ko: 'à mon avis', roman: 'ah mohn na-VEE', en: 'in my opinion' },
      { ko: "d'après moi", roman: 'da-preh MWAH', en: 'according to me' },
      { ko: 'je trouve que', roman: 'zhuh troov KUH', en: 'I find that' },
      { ko: 'il me semble que', roman: 'eel muh sahm-bluh KUH', en: 'it seems to me that' },
      { ko: 'je suis convaincu que', roman: 'zhuh swee kohn-vehn-koo KUH', en: 'I am convinced that' },
      { ko: 'en ce qui me concerne', roman: 'ahn suh kee muh kohn-SEHRN', en: 'as far as I am concerned' },
    ], F),
    vocabLesson('agree-disagree', 'Agreeing and disagreeing', 'Stay polite while debating', [
      { ko: "je suis d'accord", roman: 'zhuh swee da-KOHR', en: 'I agree' },
      { ko: 'exactement', roman: 'ehg-zak-tuh-MAHN', en: 'exactly' },
      { ko: "je ne suis pas d'accord", roman: 'zhuh nuh swee pah da-KOHR', en: 'I disagree' },
      { ko: 'pas vraiment', roman: 'pah vreh-MAHN', en: 'not really' },
      { ko: 'vous avez raison', roman: 'voo za-vay reh-ZOHN', en: 'you are right' },
      { ko: 'en revanche', roman: 'ahn ruh-VAHNSH', en: 'on the other hand' },
    ], F),
    vocabLesson('news-vocab', 'Understanding the news', 'Core words from radio and newspapers', [
      { ko: "l'actualité", roman: 'lak-too-a-lee-TAY', en: 'current events' },
      { ko: 'le gouvernement', roman: 'luh goo-vehr-nuh-MAHN', en: 'the government' },
      { ko: 'la loi', roman: 'la LWAH', en: 'the law' },
      { ko: 'la grève', roman: 'la GREHV', en: 'the strike' },
      { ko: 'le sondage', roman: 'luh sohn-DAZH', en: 'the poll; survey' },
      { ko: 'le témoin', roman: 'luh tay-MWEHN', en: 'the witness' },
    ], F),
    vocabLesson('environment', 'Environment and climate', 'Frequent exam topic at B1-B2', [
      { ko: "l'environnement", roman: 'lahn-vee-rohn-MAHN', en: 'the environment' },
      { ko: 'le réchauffement climatique', roman: 'luh ray-shohf-mahn klee-ma-TEEK', en: 'global warming' },
      { ko: 'le recyclage', roman: 'luh ruh-see-KLAZH', en: 'recycling' },
      { ko: 'les énergies renouvelables', roman: 'lay zay-nehr-zhee ruh-noo-vuh-LA-bluh', en: 'renewable energy' },
      { ko: 'la pollution', roman: 'la poh-loo-SYOHN', en: 'pollution' },
      { ko: 'les transports en commun', roman: 'lay trahn-spohr zahn koh-MUHN', en: 'public transit' },
    ], F),
    vocabLesson('technology', 'Technology and digital life', 'Talk about work, phones and online habits', [
      { ko: 'le réseau social', roman: 'luh ray-zoh soh-SYAL', en: 'social network' },
      { ko: 'le télétravail', roman: 'luh tay-lay-tra-VY', en: 'remote work' },
      { ko: 'la vie privée', roman: 'la vee pree-VAY', en: 'privacy' },
      { ko: 'les données', roman: 'lay doh-NAY', en: 'data' },
      { ko: 'télécharger', roman: 'tay-lay-shar-ZHAY', en: 'to download' },
      { ko: 'partager', roman: 'par-ta-ZHAY', en: 'to share' },
    ], F),
    vocabLesson('education-b1', 'Education and learning', 'School, university and lifelong study', [
      { ko: "l'enseignement", roman: 'lahn-seh-nyuh-MAHN', en: 'teaching; education' },
      { ko: 'le diplôme', roman: 'luh dee-PLOHM', en: 'the diploma; degree' },
      { ko: 'la bourse', roman: 'la BOORS', en: 'the scholarship' },
      { ko: "l'examen", roman: 'lehg-za-MEHN', en: 'the exam' },
      { ko: 'la formation', roman: 'la fohr-ma-SYOHN', en: 'training; course' },
      { ko: 'réviser', roman: 'ray-vee-ZAY', en: 'to review; to study for an exam' },
    ], F),
    vocabLesson('economy-b1', 'Economy and prices', 'Talk about budgets and the cost of living', [
      { ko: 'le coût de la vie', roman: 'luh koo duh la VEE', en: 'the cost of living' },
      { ko: 'le salaire', roman: 'luh sa-LEHR', en: 'the salary' },
      { ko: 'le budget', roman: 'luh bood-ZHEH', en: 'the budget' },
      { ko: 'épargner', roman: 'ay-par-NYAY', en: 'to save money' },
      { ko: 'le loyer', roman: 'luh lwa-YAY', en: 'the rent' },
      { ko: 'le chômage', roman: 'luh shoh-MAZH', en: 'unemployment' },
    ], F),
    vocabLesson('health-lifestyle', 'Health and lifestyle', 'Wellbeing, sleep and exercise', [
      { ko: 'la santé', roman: 'la sahn-TAY', en: 'health' },
      { ko: 'le bien-être', roman: 'luh byehn-NEH-truh', en: 'wellbeing' },
      { ko: 'le stress', roman: 'luh STREHS', en: 'stress' },
      { ko: "une alimentation équilibrée", roman: 'oon na-lee-mahn-ta-syohn ay-kee-lee-BRAY', en: 'a balanced diet' },
      { ko: 'le sommeil', roman: 'luh soh-MEHY', en: 'sleep' },
      { ko: 'garder la forme', roman: 'gar-day la FOHRM', en: 'to stay in shape' },
    ], F),
    vocabLesson('advantages-disadv', 'Pros and cons', 'Balance an essay or speaking answer', [
      { ko: "l'avantage", roman: 'la-vahn-TAZH', en: 'the advantage' },
      { ko: "l'inconvénient", roman: 'lehn-kohn-vay-NYAHN', en: 'the disadvantage' },
      { ko: "d'une part", roman: 'doon PAR', en: 'on one hand' },
      { ko: "d'autre part", roman: 'doh-truh PAR', en: 'on the other hand' },
      { ko: 'en conclusion', roman: 'ahn kohn-kloo-ZYOHN', en: 'in conclusion' },
      { ko: 'par exemple', roman: 'par ehg-ZAHM-pluh', en: 'for example' },
    ], F),
    vocabLesson('cause-effect', 'Cause and effect', 'Explain why things happen', [
      { ko: 'par conséquent', roman: 'par kohn-say-KAHN', en: 'consequently' },
      { ko: "c'est pourquoi", roman: 'seh poor-KWAH', en: 'that is why' },
      { ko: 'en raison de', roman: 'ahn reh-zohn DUH', en: 'because of (formal)' },
      { ko: 'entraîner', roman: 'ahn-treh-NAY', en: 'to lead to; to cause' },
      { ko: 'provoquer', roman: 'proh-voh-KAY', en: 'to provoke; to trigger' },
      { ko: 'résoudre', roman: 'ray-ZOO-druh', en: 'to solve' },
    ], F),
    vocabLesson('persuasion-b1', 'Persuading someone', 'Core phrases for TEF B / TCF 2', [
      { ko: 'je vous assure', roman: 'zhuh voo za-SOOR', en: 'I assure you' },
      { ko: 'pensez aux bénéfices', roman: 'pahn-say zoh bay-nay-FEES', en: 'think of the benefits' },
      { ko: 'ça vaut vraiment la peine', roman: 'sa voh vreh-mahn la PEHN', en: 'it is really worth it' },
      { ko: 'tu devrais essayer', roman: 'too duh-vreh eh-seh-YAY', en: 'you should try' },
      { ko: 'je comprends ton point de vue', roman: 'zhuh kohm-prahn tohn pwehn duh VOO', en: 'I understand your point of view' },
      { ko: 'on pourrait faire un essai', roman: 'ohn poo-reh fehr uhn neh-SEH', en: 'we could give it a try' },
    ], F),
    vocabLesson('clarifying-b1', 'Clarifying and rephrasing', 'Keep speaking smoothly under exam pressure', [
      { ko: 'autrement dit', roman: 'oh-truh-mahn DEE', en: 'in other words' },
      { ko: "c'est-à-dire", roman: 'seh-ta-DEER', en: 'that is to say' },
      { ko: 'pour être précis', roman: 'poor eh-truh pray-SEE', en: 'to be precise' },
      { ko: 'ce que je veux dire', roman: 'suh kuh zhuh vuh DEER', en: 'what I mean is' },
      { ko: 'pouvez-vous préciser ?', roman: 'poo-vay-voo pray-see-ZAY', en: 'can you clarify?' },
      { ko: 'si je comprends bien', roman: 'see zhuh kohm-prahn BYEHN', en: 'if I understand correctly' },
    ], F),
  ],
};
