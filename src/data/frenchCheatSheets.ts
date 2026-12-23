import { FRENCH_GRAMMAR_SHEETS } from './frenchGrammarSheets';
import { FR_EXAM_TCF, FR_EXAM_TEF } from './learnFrench/exam';

export interface FrenchCheatSheet {
  /** The steps and the tip of the task's own lesson; a grammar chapter has rules instead. */
  steps?: string[];
  tip?: string;
  rules?: [french: string, english: string][];
  /** Writing and speaking: a skeleton to fill in, each "…" is the learner's own words. */
  template?: string;
  phrases?: [french: string, english: string][];
  mistakes: string[];
}

type Written = Omit<FrenchCheatSheet, 'steps' | 'tip' | 'rules'> & { lesson: string };

/** By question type id. The steps and tip come from the exam lessons, so they are written once. */
const SHEETS: Record<string, Written> = {
  'tcf-ee-tache1': {
    lesson: 'fr-ee1',
    template: 'Salut … / Bonjour …,\n\nJe t’écris pour … (why you write)\n\nD’abord, … Ensuite, … (each point of the task)\n\nEst-ce que tu peux … ? / Dis-moi si … (what you want back)\n\nÀ bientôt,\n… (your name)',
    phrases: [
      ['Je t’écris pour te dire que…', 'I am writing to tell you that…'],
      ['Je suis désolé(e), mais…', 'I am sorry, but…'],
      ['Est-ce que tu es libre samedi ?', 'Are you free on Saturday?'],
      ['Je te conseille de…', 'I advise you to…'],
      ['Merci d’avance pour ta réponse.', 'Thank you in advance for your reply.'],
    ],
    mistakes: ['Mixing « tu » and « vous » in one message.', 'Leaving out one point of the task, such as the time or the place.'],
  },
  'tcf-ee-tache2': {
    lesson: 'fr-ee2',
    template: '… (a title, for an article)\n\nLe week-end dernier, j’ai participé à … (what, where, when)\n\nIl y avait … Nous avons … Ensuite, … (what happened)\n\nCe que j’ai le plus aimé, c’est … parce que … (your feelings)\n\nÀ mon avis, … Je vous conseille de … (your opinion and advice)',
    phrases: [
      ['J’ai eu la chance de…', 'I was lucky enough to…'],
      ['Ce qui m’a surpris, c’est que…', 'What surprised me is that…'],
      ['L’ambiance était chaleureuse.', 'The atmosphere was warm.'],
      ['Malgré la pluie, …', 'In spite of the rain, …'],
      ['Cela vaut vraiment la peine.', 'It is really worth it.'],
    ],
    mistakes: ['Telling the story without giving an opinion.', 'Using only the passé composé: descriptions need the imparfait (« il faisait beau »).'],
  },
  'tcf-ee-tache3': {
    lesson: 'fr-ee3',
    template: 'Les deux documents parlent de … Pour la première personne, … En revanche, la seconde pense que … (40 to 60 words, in your own words)\n\nÀ mon avis, … D’abord, … Par exemple, … De plus, … Certes, … mais … C’est pourquoi … (80 to 120 words)',
    phrases: [
      ['Les avis sont partagés sur…', 'Opinions are divided on…'],
      ['Selon le premier document, …', 'According to the first document, …'],
      ['À l’inverse, …', 'Conversely, …'],
      ['Pour ma part, je pense que…', 'For my part, I think that…'],
      ['Il est vrai que…, mais…', 'It is true that…, but…'],
    ],
    mistakes: ['Giving your opinion in the first part: it only sums up the two views.', 'Copying sentences from the documents.'],
  },
  'tcf-eo-tache1': {
    lesson: 'fr-eo1',
    template: 'Je m’appelle … et je viens de …\n\nJ’habite à … depuis … avec …\n\nJe travaille comme … / J’étudie … Ce qui me plaît, c’est …\n\nPendant mon temps libre, j’aime … parce que …\n\nPlus tard, je voudrais … pour …',
    phrases: [
      ['J’habite ici depuis deux ans.', 'I have lived here for two years.'],
      ['Ce que je préfère, c’est…', 'What I like best is…'],
      ['Par exemple, le week-end dernier…', 'For example, last weekend…'],
      ['J’ai l’intention de…', 'I intend to…'],
      ['Pouvez-vous répéter, s’il vous plaît ?', 'Could you repeat that, please?'],
    ],
    mistakes: ['Answering with one word: add a reason or an example each time.', 'Saying « j’ai habité depuis »: with « depuis » use the present, « j’habite depuis ».'],
  },
  'tcf-eo-tache2': {
    lesson: 'fr-eo2',
    template: 'Bonjour ! Je voudrais des informations sur …\n\nCombien coûte … ? Est-ce que … est compris ?\n\nQuels sont les horaires ? À partir de quand … ?\n\nQu’est-ce qu’il faut faire pour … ?\n\nD’accord. Et si …, est-ce que je peux … ?\n\nMerci beaucoup, c’est très clair. Au revoir !',
    phrases: [
      ['Pourriez-vous me dire si… ?', 'Could you tell me if… ?'],
      ['Combien de temps est-ce que cela dure ?', 'How long does it last?'],
      ['Est-ce qu’il y a une réduction pour… ?', 'Is there a discount for… ?'],
      ['Et en ce qui concerne… ?', 'And as for… ?'],
      ['Qu’est-ce que vous me conseillez ?', 'What do you recommend?'],
    ],
    mistakes: ['Reading a list of questions without reacting to the answers.', 'Starting every question with « Est-ce que »: change the form.'],
  },
  'tcf-eo-tache3': {
    lesson: 'fr-eo3',
    template: 'C’est une question intéressante, car …\n\nPersonnellement, je pense que …\n\nPremièrement, … Par exemple, …\n\nDeuxièmement, … J’ai moi-même …\n\nCertains diront que … Pourtant, …\n\nPour conclure, …',
    phrases: [
      ['Je suis convaincu(e) que…', 'I am convinced that…'],
      ['Prenons l’exemple de…', 'Let us take the example of…'],
      ['Cela permet de…', 'This makes it possible to…'],
      ['Tout dépend de…', 'It all depends on…'],
      ['Je ne pense pas que ce soit…', 'I do not think it is… (subjunctive)'],
    ],
    mistakes: ['Stopping after one argument: you need enough to speak for 4 minutes 30.', 'Changing your mind in the middle: choose a side and keep it.'],
  },
  'tef-ee-section-a': {
    lesson: 'fr-eea',
    template: 'Tout a commencé … (when and where)\n\nSelon …, « … » (a witness speaks)\n\nQuelques heures plus tard, … (what happened next)\n\nFinalement, … (how it ended)\n\nAujourd’hui, … (what happens now)',
    phrases: [
      ['Les faits se sont déroulés…', 'The events took place…'],
      ['D’après un témoin, …', 'According to a witness, …'],
      ['« Je n’en croyais pas mes yeux », raconte-t-elle.', '“I could not believe my eyes”, she says.'],
      ['Alertés par…, les pompiers…', 'Alerted by…, the firefighters…'],
      ['Personne n’a été blessé.', 'Nobody was hurt.'],
    ],
    mistakes: ['Writing « je »: a news article is told in the third person.', 'Repeating the opening instead of continuing it.', 'Writing one block: use several paragraphs.'],
  },
  'tef-ee-section-b': {
    lesson: 'fr-eeb',
    template: 'Madame, Monsieur,\n\nJ’ai lu dans votre journal que … Je souhaite réagir, car …\n\nTout d’abord, … Par exemple, …\n\nEnsuite, … En effet, …\n\nEnfin, … Prenons le cas de …\n\nCertes, … Cependant, …\n\nPour toutes ces raisons, je pense que …\n\nVeuillez agréer, Madame, Monsieur, mes salutations distinguées.\n\n… (your name)',
    phrases: [
      ['Je ne partage pas cet avis.', 'I do not share this opinion.'],
      ['Je suis tout à fait d’accord avec…', 'I completely agree with…'],
      ['Il ne faut pas oublier que…', 'We must not forget that…'],
      ['Cela entraîne…', 'This leads to…'],
      ['Il serait préférable de…', 'It would be better to…'],
    ],
    mistakes: ['Giving fewer than three arguments, or arguments with no example.', 'Forgetting the letter form: greeting, closing and name.'],
  },
  'tef-eo-section-a': {
    lesson: 'fr-eoa',
    template: 'Bonjour, je vous appelle au sujet de votre annonce pour …\n\nPremièrement, pourriez-vous me dire … ?\n\nQuel est le prix de … ? Est-ce que … est inclus ?\n\nOù … ? À quelle heure … ?\n\nFaut-il … pour s’inscrire ?\n\nUne dernière question : … ?\n\nJe vous remercie pour ces informations. Bonne journée !',
    phrases: [
      ['J’ai vu votre annonce et je suis intéressé(e).', 'I saw your advert and I am interested.'],
      ['J’aimerais savoir si…', 'I would like to know if…'],
      ['Y a-t-il encore de la place ?', 'Are there still places left?'],
      ['Que se passe-t-il si je dois annuler ?', 'What happens if I have to cancel?'],
      ['Comment peut-on payer ?', 'How can one pay?'],
    ],
    mistakes: ['Asking what the advert already says.', 'Using « tu »: this section needs « vous ».', 'Asking fewer than about ten questions.'],
  },
  'tef-eo-section-b': {
    lesson: 'fr-eob',
    template: 'Salut … ! J’ai une super idée : …\n\nC’est … (what it is, when, where, how much)\n\nÇa va te plaire parce que tu …\n\nJe comprends que …, mais …\n\nEt si on … ? Comme ça, tu …\n\nAllez, dis oui ! On se retrouve … ?',
    phrases: [
      ['Tu ne vas pas le regretter !', 'You will not regret it!'],
      ['Ne t’inquiète pas pour ça.', 'Do not worry about that.'],
      ['Je te propose un compromis : …', 'I suggest a compromise: …'],
      ['C’est l’occasion de…', 'It is the chance to…'],
      ['Imagine un peu : …', 'Just imagine: …'],
    ],
    mistakes: ['Repeating the same argument: answer each objection with a new one.', 'Using « vous »: you are talking to a friend.'],
  },
  'fr-ce-notices': {
    lesson: 'fr-ce1',
    phrases: [
      ['ouvert / fermé', 'open / closed'],
      ['sauf le dimanche', 'except on Sundays'],
      ['interdit, défense de', 'forbidden, do not'],
      ['obligatoire', 'compulsory'],
      ['gratuit, réservé aux', 'free, only for'],
      ['en panne, en travaux', 'out of order, under repair'],
    ],
    mistakes: ['Missing « sauf »: it changes the whole rule.', 'Choosing an option that is true in real life but is not on the sign.'],
  },
  'fr-ce-messages': {
    lesson: 'fr-ce2',
    phrases: [
      ['Je te propose de…', 'I suggest…'],
      ['Je ne peux plus venir.', 'I can no longer come.'],
      ['reporter, annuler', 'to postpone, to cancel'],
      ['plus tôt, plus tard', 'earlier, later'],
      ['Peux-tu me prévenir ?', 'Can you let me know?'],
      ['à la place', 'instead'],
    ],
    mistakes: ['Keeping the first time or place when the message changes it.', 'Mixing up who writes and who receives.'],
  },
  'fr-ce-articles': {
    lesson: 'fr-ce3',
    phrases: [
      ['d’après, selon', 'according to'],
      ['une hausse, une baisse', 'a rise, a fall'],
      ['la plupart des, la moitié de', 'most of, half of'],
      ['en raison de, grâce à', 'because of, thanks to'],
      ['afin de', 'in order to'],
      ['toutefois, en revanche', 'however, on the other hand'],
    ],
    mistakes: ['Choosing an option because it repeats a word of the article.', 'Taking one detail for the main idea.'],
  },
  'fr-ce-letters': {
    lesson: 'fr-ce4',
    phrases: [
      ['certes…, mais…', 'admittedly…, but…'],
      ['je regrette que, je déplore', 'I am sorry that, I deplore'],
      ['il faudrait', 'we should'],
      ['à mon sens', 'in my view'],
      ['je me réjouis de', 'I am glad about'],
      ['inadmissible', 'unacceptable'],
    ],
    mistakes: ['Taking what follows « certes » for the writer’s opinion: it comes after « mais ».', 'Mixing the writer’s view with the view they answer.'],
  },
  'fr-ce-essays': {
    lesson: 'fr-ce5',
    phrases: [
      ['or', 'yet, now (it opens the objection)'],
      ['loin de', 'far from'],
      ['quand bien même', 'even if'],
      ['à cet égard', 'in this respect'],
      ['remettre en cause', 'to call into question'],
      ['il n’en demeure pas moins que', 'the fact remains that'],
    ],
    mistakes: ['Choosing an option that is stronger than the text: « toujours », « uniquement ».', 'Taking an idea the author quotes for the author’s own.'],
  },
  'fr-ce-literary': {
    lesson: 'fr-ce6',
    phrases: [
      ['il fut, il eut, il fit', 'he was, he had, he did (passé simple)'],
      ['naguère, jadis', 'not long ago, in the past'],
      ['comme si, tel un', 'as if, like a'],
      ['à peine … que', 'hardly … when'],
      ['feindre', 'to pretend'],
      ['l’amertume, la tendresse', 'bitterness, tenderness'],
    ],
    mistakes: ['Reading an image word for word.', 'Missing irony: praise that is too strong may mean the opposite.'],
  },
  'fr-co-replies': {
    lesson: 'fr-co1',
    phrases: [
      ['Où… ? → À la gare.', 'where → a place'],
      ['Quand… ? → Demain matin.', 'when → a time'],
      ['Pourquoi… ? → Parce que…', 'why → a reason'],
      ['Combien… ? → Dix dollars.', 'how much → a number'],
      ['Ça te dit de… ? → Avec plaisir !', 'an invitation → yes or no'],
      ['Tu ne viens pas ? → Si !', 'yes, after a negative question'],
    ],
    mistakes: ['Choosing a reply because it repeats a word you heard.', 'Answering with tu when the speaker says vous.'],
  },
  'fr-co-messages': {
    lesson: 'fr-co2',
    phrases: [
      ['à destination de, en provenance de', 'going to, coming from'],
      ['la voie, le quai', 'the track, the platform'],
      ['en retard de dix minutes', 'ten minutes late'],
      ['treize heures quinze', '1.15 pm'],
      ['laissez un message', 'leave a message'],
      ['en fait, finalement', 'in fact, in the end'],
    ],
    mistakes: ['Taking the first number you hear: the right one may come later.', 'Mixing up six and dix, deux and douze, treize and seize.'],
  },
  'fr-co-reports': {
    lesson: 'fr-co3',
    phrases: [
      ['a annoncé, a déclaré', 'announced, stated'],
      ['selon les autorités', 'according to the authorities'],
      ['à la suite de', 'following'],
      ['environ, près de', 'about, nearly'],
      ['prévoir', 'to plan, to forecast'],
      ['une enquête', 'a survey or an investigation'],
    ],
    mistakes: ['Mixing up the cause and the result.', 'Taking what is planned for what has already happened.'],
  },
  'fr-co-talks': {
    lesson: 'fr-co4',
    phrases: [
      ['je vous appelle au sujet de', 'I am calling about'],
      ['ce qui compte, c’est', 'what matters is'],
      ['je vous conseille de', 'I advise you to'],
      ['par contre', 'on the other hand'],
      ['au départ…, mais…', 'at first…, but…'],
      ['n’hésitez pas à', 'feel free to'],
    ],
    mistakes: ['Choosing an example instead of the main point.', 'Stopping at the first idea: people often change their mind after « mais ».'],
  },
  'fr-co-lectures': {
    lesson: 'fr-co5',
    phrases: [
      ['on a longtemps cru que', 'for a long time people believed that (it is now wrong)'],
      ['en réalité', 'in reality'],
      ['autrement dit', 'in other words'],
      ['d’où', 'hence'],
      ['à l’inverse', 'conversely'],
      ['cela tient à', 'this is due to'],
    ],
    mistakes: ['Choosing the old theory instead of the speaker’s conclusion.', 'Choosing an option that forgets a limit the speaker gave.'],
  },
  'fr-co-commentary': {
    lesson: 'fr-co6',
    phrases: [
      ['soi-disant', 'so-called (the speaker doubts it)'],
      ['à en croire', 'if we are to believe'],
      ['encore faut-il que', 'but that only works if'],
      ['on peut se demander si', 'one may wonder whether'],
      ['force est de constater que', 'we must admit that'],
      ['il est grand temps de', 'it is high time to'],
    ],
    mistakes: ['Taking an ironic sentence as praise.', 'Taking the view the speaker attacks for the speaker’s own.'],
  },
  'tcf-co-image': {
    lesson: 'fr-co0-tcf',
    phrases: [
      ['il est assis / debout', 'he is sitting / standing'],
      ['elle porte', 'she is wearing, or carrying'],
      ['au premier plan, au fond', 'in the foreground, in the background'],
      ['à côté de, derrière', 'next to, behind'],
      ['en train de', 'in the middle of doing'],
      ['ils font la queue', 'they are queuing'],
    ],
    mistakes: ['Choosing a statement for one word that matches the picture: every detail must be right.', 'Mixing up similar sounds: il / ils, dessus / dessous.'],
  },
  'tef-co-dessins': {
    lesson: 'fr-co0-tef',
    phrases: [
      ['à gauche, à droite', 'on the left, on the right'],
      ['sur, sous, dans', 'on, under, in'],
      ['plutôt', 'rather, instead'],
      ['il n’y en a plus', 'there are none left'],
      ['celui avec, celle avec', 'the one with'],
      ['rayé, à carreaux', 'striped, checked'],
    ],
    mistakes: ['Choosing the first thing named: the second person often corrects it.', 'Answering before the end of the conversation.'],
  },
};

export function frenchCheatSheet(typeId: string): FrenchCheatSheet | undefined {
  if (FRENCH_GRAMMAR_SHEETS[typeId]) return FRENCH_GRAMMAR_SHEETS[typeId];
  const sheet = SHEETS[typeId];
  const intro = [...FR_EXAM_TCF.lessons, ...FR_EXAM_TEF.lessons].find(l => l.id === sheet?.lesson)?.exercises[0];
  if (!sheet || intro?.kind !== 'taskIntro') return undefined;
  const { template, phrases, mistakes } = sheet;
  return { steps: intro.howTo, tip: intro.tip, template, phrases, mistakes };
}
