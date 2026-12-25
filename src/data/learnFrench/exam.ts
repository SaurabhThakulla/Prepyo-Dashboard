import { Lesson, Unit } from '../learnKorean/types';
import { typeKey } from '@/lib/syllabus';
import { EXAM_QUESTIONS } from './examQuestions';

function taskLesson(
  id: string,
  code: string,
  skill: 'reading' | 'listening' | 'writing' | 'speaking',
  name: string,
  summary: string,
  what: string,
  howTo: string[],
  tip: string,
  keyWords: [string, string][],
): Lesson {
  return {
    id,
    title: `${code} · ${name}`,
    summary,
    practice: { code, skill, typeKey: typeKey(name) },
    exercises: [
      {
        kind: 'taskIntro',
        instructionEn: summary,
        keyWords,
        what,
        howTo,
        tip,
      },
      // Three pairs at a time, so the board stays short on a phone.
      { kind: 'match', prompt: 'Match the words you just learned.', pairs: keyWords.slice(0, 3) },
      { kind: 'match', prompt: 'Now match these.', pairs: keyWords.slice(3) },
      ...EXAM_QUESTIONS[id],
    ],
  };
}

const SHARED_TASK_LESSONS: Lesson[] = [
  taskLesson(
    'fr-ce1', 'CE1', 'reading', 'Notices and Signs',
    'Read short everyday notices, posters and warning signs (A1).',
    'Read a short sign. Choose what it means.',
    [
      'Scan for key facts first: who, where, when, open/closed, allowed/forbidden.',
      'Watch out for negations such as ne... pas, interdit, fermé or sauf.',
      'Eliminate options that invent a detail not printed in the sign.',
    ],
    'Read the question before the sign so you look for the exact fact you need.',
    [['ouvert', 'open'], ['fermé', 'closed'], ['interdit', 'forbidden'], ['sauf', 'except'], ['en panne', 'out of order'], ['soldes', 'sales']],
  ),
  taskLesson(
    'fr-ce2', 'CE2', 'reading', 'Messages and Emails',
    'Understand short personal emails, texts and invitations (A1–A2).',
    'Read a short message. Choose what the writer wants.',
    [
      'Check the sender, greeting and closing line to know the relationship and tone.',
      'Underline dates, times, places and any change of plan.',
      'Verify why the person wrote: to invite, thank, cancel, ask or apologize.',
    ],
    'Trap answers often repeat a word from the message with the wrong time or person.',
    [['merci pour', 'thank you for'], ['rendez-vous', 'appointment'], ['annulé', 'cancelled'], ['désolé', 'sorry'], ['malade', 'ill'], ['avant', 'before']],
  ),
  taskLesson(
    'fr-ce3', 'CE3', 'reading', 'Articles and Reports',
    'Read informative press articles and factual reports (B1–B2).',
    'Read a news article. Choose the main idea or a detail.',
    [
      'Read the headline and first sentence to grasp the topic right away.',
      'Look for paraphrases in the answer choices rather than identical wording.',
      'Distinguish facts reported from the author’s opinion or someone’s quote.',
    ],
    'Notice contrast connectors (mais, cependant, toutefois) — answers often sit right after them.',
    [['selon', 'according to'], ['cependant', 'however'], ['craint', 'fears'], ['augmenté', 'gone up'], ['baissé', 'gone down'], ['faute de', 'for lack of']],
  ),
  taskLesson(
    'fr-ce4', 'CE4', 'reading', 'Letters and Opinions',
    'Read formal letters, reader reactions and opinion pieces (B1–B2).',
    'Read a letter or opinion. Choose what the writer thinks.',
    [
      'Identify whether the writer is supportive, critical, cautious or neutral.',
      'Spot modal verbs and opinion phrases (il faudrait, je déplore, à mon avis).',
      'Watch for concessions (certes... mais...) before the writer’s true conclusion.',
    ],
    'A strong writer often concedes one small point before stating their main view.',
    [['certes', 'admittedly'], ['je déplore', 'I regret'], ['à mon avis', 'in my opinion'], ['je souhaite', 'I wish'], ['remboursé', 'refunded'], ['reconnaissant', 'grateful']],
  ),
  taskLesson(
    'fr-ce5', 'CE5', 'reading', 'Essays and Analysis',
    'Analyze complex argumentative essays and studies (C1–C2).',
    'Read a hard text with ideas and arguments. Choose what the author means.',
    [
      'Map each paragraph in one short mental phrase: claim, evidence, nuance, conclusion.',
      'Be wary of extreme answers using "toujours", "jamais" or "uniquement" when the text hedges.',
      'Focus on logical links: cause, consequence, paradox and concession.',
    ],
    'At C1–C2, the correct answer is usually balanced and faithful to the author’s nuance.',
    [['affirmer', 'to claim'], ['interdire', 'to ban'], ['loin de', 'far from'], ['dérange', 'disturbs'], ['fragilise', 'weakens'], ['maintenu', 'kept']],
  ),
  taskLesson(
    'fr-ce6', 'CE6', 'reading', 'Literary and Specialist Texts',
    'Interpret literary excerpts and specialized documents (C1–C2).',
    'Read part of a story or an expert text. Choose the meaning behind the words.',
    [
      'Do not panic over one unfamiliar word — read the full sentence for context.',
      'Pay attention to verb tense and register (passé simple, formal phrasing, irony).',
      'Test each option against the author’s overall intent, not one isolated phrase.',
    ],
    'Trust tone words and imagery to guide you when a passage is implicit rather than literal.',
    [['souffle', 'breath'], ['tempête', 'storm'], ['brume', 'mist'], ['tremblaient', 'were trembling'], ['caution', 'deposit'], ['désormais', 'from now on']],
  ),
  taskLesson(
    'fr-co1', 'CO1', 'listening', 'Choose the Reply',
    'Listen to a short prompt and pick the most natural reply (A1–A2).',
    'Hear one sentence. Choose the best reply.',
    [
      'Catch the question word (qui, où, quand, combien, pourquoi) immediately.',
      'Notice the register: tu vs vous, casual vs polite.',
      'Eliminate replies that answer a different question type (e.g. a place for "when?").',
    ],
    'Stay calm and lock onto the first three words — they usually reveal the question type.',
    [['quelle heure', 'what time'], ['où', 'where'], ['d’où', 'from where'], ['comment', 'how'], ['combien', 'how much'], ['quand', 'when']],
  ),
  taskLesson(
    'fr-co2', 'CO2', 'listening', 'Announcements and Conversations',
    'Understand public announcements and short dialogues (A1–A2).',
    'Hear a phrase from an announcement or a call. Choose what it means. The real test uses longer recordings.',
    [
      'Skim the four choices before the audio plays so you know what to listen for.',
      'Listen for numbers, times, platform changes, prices and reasons.',
      'Check if a speaker corrects themselves ("en fait", "plutôt", "non, finalement").',
    ],
    'Remember that the recording plays only once in the exam, so stay focused from the first second.',
    [['vient de', 'has just'], ['annulée', 'cancelled'], ['en retard', 'late'], ['je rappelle', 'I will call back'], ['un instant', 'a moment'], ['compris', 'understood']],
  ),
  taskLesson(
    'fr-co3', 'CO3', 'listening', 'News and Reports',
    'Follow broadcast news stories and journalistic reports (B1–B2).',
    'Hear a phrase from the news. Choose what it tells you. The real test uses longer recordings.',
    [
      'Use the lead sentence to set the topic and setting.',
      'Ignore filler and focus on action verbs, consequences and reactions.',
      'Match the meaning by paraphrase, not by repeating a single familiar word.',
    ],
    'If you miss one detail, let it go right away so you do not miss the next question.',
    [['lancé', 'launched'], ['les chiffres', 'the figures'], ['la loi', 'the law'], ['rien', 'nothing'], ['l’accord', 'the deal'], ['construit', 'built']],
  ),
  taskLesson(
    'fr-co4', 'CO4', 'listening', 'Talks and Messages',
    'Understand workplace messages, interviews and presentations (B1–B2).',
    'Hear a phrase from a talk or a message. Choose what the speaker means. The real test uses longer recordings.',
    [
      'Track the speaker’s goal: informing, persuading, warning or recommending.',
      'Listen for signposts like "d’abord", "ensuite", "en revanche" and "enfin".',
      'Watch out for options that describe only a minor example instead of the main point.',
    ],
    'Intonation tells you whether a speaker is enthusiastic, hesitant or critical.',
    [['objectif', 'goal'], ['préciser', 'to be more specific'], ['tu devrais', 'you should'], ['pas d’accord', 'not in agreement'], ['je comprends', 'I understand'], ['point de vue', 'point of view']],
  ),
  taskLesson(
    'fr-co5', 'CO5', 'listening', 'Lectures and Talks',
    'Comprehend academic talks and detailed explanations (C1–C2).',
    'Hear a phrase from a lecture. Choose what it tells you. The real test uses longer recordings.',
    [
      'Focus on the thesis and the contrast between past, present and future claims.',
      'Distinguish the speaker’s own view from theories they summarize or critique.',
      'Eliminate choices that overstate or reverse a subtle limitation.',
    ],
    'Track words like "pourtant", "néanmoins" and "en réalité" — they often signal the answer.',
    [['cependant', 'however'], ['preuves', 'evidence'], ['faute de', 'for lack of'], ['en guise de', 'by way of'], ['implique', 'implies'], ['repose sur', 'is based on']],
  ),
  taskLesson(
    'fr-co6', 'CO6', 'listening', 'Radio Commentary',
    'Analyze debates, editorials and implicit attitudes on radio (C1–C2).',
    'Hear a phrase from a radio debate. Choose what the speaker thinks. The real test uses longer recordings.',
    [
      'Listen for attitude cues: skepticism, irony, approval or caution.',
      'Pay attention to concessions ("bien sûr... mais...") before the real point.',
      'Choose the answer that captures the nuance, not a caricature of the speaker.',
    ],
    'Practise listening to French radio daily so natural speed and liaison feel effortless.',
    [['nuancer', 'to qualify'], ['réductrice', 'too simple'], ['objecter', 'to object'], ['résoudre', 'to solve'], ['reconnaître', 'to admit'], ['loin de', 'far from']],
  ),
];

const TCF_PICTURE = taskLesson(
  'fr-co0-tcf', 'CO0', 'listening', 'Picture and Statements',
  'Look at a picture and choose the one spoken statement that matches it (A1–A2).',
  'Look at the picture and listen. Say if they match. In the real test you hear four sentences and choose one.',
  [
    'Before the audio, look at who is there, where they are and what they are doing.',
    'Judge each statement as you hear it: right, wrong or maybe.',
    'Reject a statement as soon as one detail is wrong: the place, the person or the action.',
  ],
  'Wrong statements often name something you can see but get the action or the place wrong.',
  [['immeuble', 'building'], ['neige', 'snow'], ['les dents', 'the teeth'], ['petit-déjeuner', 'breakfast'], ['salle d’attente', 'waiting room'], ['transports', 'transport']],
);

const TEF_DRAWING = taskLesson(
  'fr-co0-tef', 'CO0', 'listening', 'Match the Drawing',
  'Listen to a short conversation and choose the drawing that matches (A1–A2).',
  'Listen. Choose the picture that matches. In the real test you hear a short conversation.',
  [
    'Compare the drawings first and find what changes from one to the next.',
    'Listen for exactly those details: objects, places, times or clothes.',
    'Watch for « ne… pas », « avant » and « maintenant »: a thing that is mentioned may not be the answer.',
  ],
  'Two drawings usually share one correct detail, so wait for the second detail before you answer.',
  [['parapluie', 'umbrella'], ['je voudrais', 'I would like'], ['la clé', 'the key'], ['un gâteau', 'a cake'], ['les bottes', 'the boots'], ['heure', 'hour; time']],
);

const TCF_WRITING_SPEAKING: Lesson[] = [
  taskLesson(
    'fr-ee1', 'EE1', 'writing', 'Task 1 · Short Message',
    'Write a clear 60–120 word message to a friend or acquaintance.',
    'Practise the parts of a short message. In the test you write 60 to 120 words.',
    [
      'Use the right greeting and closing for the reader (tu for a friend, vous for formal).',
      'Answer every single bullet point asked in the prompt.',
      'Stay strictly inside 60–120 words and keep 2 minutes to check accents and agreement.',
    ],
    'A clear, error-free 90-word message scores higher than a rushed 130-word message.',
    [['salut', 'hi (casual)'], ['merci pour', 'thanks for'], ['à bientôt', 'see you soon'], ['désolé', 'sorry'], ['bises', 'love (to a friend)'], ['apporter', 'to bring']],
  ),
  taskLesson(
    'fr-ee2', 'EE2', 'writing', 'Task 2 · Article or Letter',
    'Write a 120–150 word story, blog post or letter sharing an experience.',
    'Practise telling a story. In the test you write 120 to 150 words.',
    [
      'Plan a 3-part structure: intro (context), body (experience + feelings), closing (recommendation).',
      'Mix passé composé (events) and imparfait (background descriptions) accurately.',
      'Link ideas cleanly with d’abord, ensuite, cependant and finalement.',
    ],
    'Include one personal reflection or recommendation — examiners reward natural voice.',
    [['d’abord', 'first'], ['ensuite', 'next'], ['hier', 'yesterday'], ['contente', 'happy'], ['ému', 'moved'], ['je vous conseille', 'I advise you']],
  ),
  taskLesson(
    'fr-ee3', 'EE3', 'writing', 'Task 3 · Compare Two Views',
    'Write a 120–180 word summary comparing two texts plus your own opinion.',
    'Practise comparing two texts and giving your opinion. In the test you write 120 to 180 words.',
    [
      'Paragraph 1 (40–60 words): introduce the topic and summarize Document 1 and Document 2 without copying phrases.',
      'Paragraph 2 (80–110 words): state your position clearly with 2 concrete arguments and a brief nuance.',
      'Check word count carefully (120–180 words) and proofread verb agreement.',
    ],
    'Never copy sentences from the two documents — paraphrase using your own vocabulary.',
    [['d’une part', 'on one hand'], ['d’autre part', 'on the other hand'], ['traitent', 'deal with'], ['en revanche', 'in contrast'], ['pour ma part', 'as for me'], ['auteur', 'author']],
  ),
  taskLesson(
    'fr-eo1', 'EO1', 'speaking', 'Task 1 · Guided Interview',
    '2-minute conversation introducing yourself and answering simple questions.',
    'Practise answers about yourself. In the test you talk for 2 minutes.',
    [
      'Answer in full sentences instead of just "oui" or "non".',
      'Expand briefly with one reason or example ("parce que...", "par exemple...").',
      'If you do not understand, ask politely: "Pouvez-vous répéter, s’il vous plaît ?"',
    ],
    'Smile, breathe, and aim for steady, natural rhythm rather than rushing.',
    [['j’habite à', 'I live in'], ['parce que', 'because'], ['depuis', 'since; for'], ['pouvez-vous', 'can you'], ['répéter', 'to repeat'], ['projets', 'plans']],
  ),
  taskLesson(
    'fr-eo2', 'EO2', 'speaking', 'Task 2 · Role-play',
    '5.5 minutes: ask questions to gather information in an everyday situation.',
    'Practise asking for information. In the test you ask and the examiner answers.',
    [
      'During prep, jot down 8–10 question words: prix, horaires, durée, adresse, conditions, documents.',
      'Vary your question forms: est-ce que, inversion, and polite conditional ("pourriez-vous me dire...").',
      'React naturally to answers ("merci, c’est très clair", "et concernant...").',
    ],
    'Cover practical details first, then ask follow-up questions based on what the examiner says.',
    [['horaires', 'opening hours'], ['tarif', 'rate; price'], ['comprises', 'included'], ['pourriez-vous', 'could you'], ['concernant', 'about'], ['dure', 'lasts']],
  ),
  taskLesson(
    'fr-eo3', 'EO3', 'speaking', 'Task 3 · Give Your Opinion',
    '4.5-minute monologue expressing and defending your view on a topic.',
    'Practise giving your opinion and your reasons. In the test you speak alone.',
    [
      'Open with a clear stance ("À mon avis, cette question est importante...").',
      'Give 2–3 structured reasons with concrete everyday examples.',
      'Acknowledge one counterargument ("Certes... mais...") and conclude concisely.',
    ],
    'Use transition words aloud — they give you thinking time and boost your coherence score.',
    [['à mon avis', 'in my opinion'], ['car', 'because'], ['par exemple', 'for example'], ['tout d’abord', 'first of all'], ['certes', 'admittedly'], ['pour conclure', 'to conclude']],
  ),
];

const TEF_WRITING_SPEAKING: Lesson[] = [
  taskLesson(
    'fr-eea', 'EEA', 'writing', 'Section A · Continue the Story',
    'Continue a short news article in 80+ words using natural narrative flow.',
    'Practise continuing a news story. In the test you write 80 words or more.',
    [
      'Read the opening carefully to match its tense, tone and characters.',
      'Build a clear sequence: what happened next, how people reacted, and how it ended.',
      'Write comfortably over 80 words (aim for 150–200) with accurate passé composé and imparfait.',
    ],
    'Include one short direct quote or unexpected twist to keep the story engaging.',
    [['soudain', 'suddenly'], ['aussitôt', 'at once'], ['finalement', 'finally'], ['dormaient', 'were sleeping'], ['a retrouvé', 'found'], ['raconte', 'tells']],
  ),
  taskLesson(
    'fr-eeb', 'EEB', 'writing', 'Section B · Argue Your View',
    'Write a structured 200+ word letter or opinion essay arguing a position.',
    'Practise arguing your view in a letter. In the test you write 200 words or more.',
    [
      'Use a proper letter/article format with an opening hook and clear thesis.',
      'Develop 3 well-supported arguments, each with a specific example.',
      'Address one opposing view politely and close with a strong call to action or summary.',
    ],
    'Aim for 230–260 words so you have rich development and time to proofread grammar and accents.',
    [['par conséquent', 'consequently'], ['même si', 'even if'], ['en somme', 'in short'], ['inutiles', 'useless'], ['grâce à', 'thanks to'], ['réagir', 'to react']],
  ),
  taskLesson(
    'fr-eoa', 'EOA', 'speaking', 'Section A · Ask for Information',
    '5 minutes: call or speak to gather details from an ad or notice.',
    'Practise asking about an advert. In the test you ask about 10 questions.',
    [
      'Start with a polite greeting and explain why you are calling.',
      'Ask open and specific questions about price, dates, location, availability and rules.',
      'Close politely by thanking the person and summarizing your next step.',
    ],
    'Group your questions logically so it sounds like a real conversation, not a rushed checklist.',
    [['au sujet de', 'about'], ['disponible', 'available'], ['comprise', 'included'], ['le loyer', 'the rent'], ['se trouve', 'is located'], ['renseignements', 'information']],
  ),
  taskLesson(
    'fr-eob', 'EOB', 'speaking', 'Section B · Convince a Friend',
    '10 minutes: persuade a hesitant friend to accept an idea or opportunity.',
    'Practise persuading a friend. In the test your friend says no at first.',
    [
      'Present the idea enthusiastically with 2–3 benefits tailored to your friend.',
      'Listen to each objection, acknowledge it ("Je comprends, mais..."), and propose a practical solution.',
      'Use polite persuasion: tu devrais, ça vaut vraiment la peine, on pourrait essayer.',
    ],
    'Stay friendly and flexible — compromising on a detail shows real B2–C1 communication skill.',
    [['je comprends', 'I understand'], ['tu devrais', 'you should'], ['essayer', 'to try'], ['partager', 'to share'], ['les frais', 'the costs'], ['gratuite', 'free']],
  ),
];

export const FR_EXAM_TCF: Unit = {
  id: 'fr-exam-tcf',
  number: 9,
  title: 'TCF Canada Exam Tasks',
  description: 'A short guide to every TCF Canada task: what it tests, how to answer, and a few questions in its style.',
  emoji: '🎯',
  anyOrder: true,
  lessons: [...SHARED_TASK_LESSONS, TCF_PICTURE, ...TCF_WRITING_SPEAKING],
};

export const FR_EXAM_TEF: Unit = {
  id: 'fr-exam-tef',
  number: 9,
  title: 'TEF Canada Exam Tasks',
  description: 'A short guide to every TEF Canada task: what it tests, how to answer, and a few questions in its style.',
  emoji: '🎯',
  anyOrder: true,
  lessons: [...SHARED_TASK_LESSONS, TEF_DRAWING, ...TEF_WRITING_SPEAKING],
};
