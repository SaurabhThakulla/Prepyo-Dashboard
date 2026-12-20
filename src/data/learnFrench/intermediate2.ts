import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Intermediate unit 2: present and past conditional, polite requests,
 * could/should/would, and the present and past subjunctive.
 */
export const FR_INT_COND_SUBJ: Unit = {
  id: 'fr-int-cond-subj',
  number: 2,
  title: 'Conditional and Subjunctive',
  description: 'Make polite requests, imagine hypothetical situations with si + imparfait, give advice, and use the subjunctive naturally.',
  emoji: '💭',
  lessons: [
    vocabLesson('cond-present', 'Present conditional', 'Future stem + imperfect endings (-ais, -ais, -ait...)', [
      { ko: 'je voudrais', roman: 'zhuh voo-DREH', en: 'I would like' },
      { ko: "j'aimerais", roman: 'zheh-muh-REH', en: 'I would love to' },
      { ko: 'je serais', roman: 'zhuh suh-REH', en: 'I would be' },
      { ko: "j'aurais", roman: 'zhoh-REH', en: 'I would have' },
      { ko: "j'irais", roman: 'zhee-REH', en: 'I would go' },
      { ko: 'nous préférerions', roman: 'noo pray-fay-ruh-RYOHN', en: 'we would prefer' },
    ], F),
    vocabLesson('could-should-would', 'Could, should and ought to', 'Essential polite and advisory modals', [
      { ko: 'je pourrais', roman: 'zhuh poo-REH', en: 'I could' },
      { ko: 'tu devrais', roman: 'too duh-VREH', en: 'you should' },
      { ko: 'il faudrait', roman: 'eel foh-DREH', en: 'it would be necessary; one should' },
      { ko: 'vous devriez', roman: 'voo duh-vree-YAY', en: 'you ought to (polite)' },
      { ko: 'pourriez-vous ?', roman: 'poo-ryay-VOO', en: 'could you? (polite)' },
      { ko: 'à votre place', roman: 'ah voh-truh PLAS', en: 'in your place' },
    ], F),
    vocabLesson('cond-hypothetical', 'Hypothetical if clauses', 'si + imperfect → conditional', [
      { ko: "si j'avais plus de temps", roman: 'see zha-veh ploo duh TAHN', en: 'if I had more time' },
      { ko: "j'apprendrais le piano", roman: 'zha-prahn-dreh luh pya-NOH', en: 'I would learn the piano' },
      { ko: "si j'étais riche", roman: 'see zhay-teh REESH', en: 'if I were rich' },
      { ko: 'si nous habitions à Québec', roman: 'see noo za-bee-tyohn ah kay-BEHK', en: 'if we lived in Quebec' },
      { ko: 'ça serait génial', roman: 'sa suh-reh zhay-NYAL', en: 'that would be great' },
      { ko: 'ce serait mieux', roman: 'suh suh-reh MYUH', en: 'it would be better' },
    ], F),
    vocabLesson('cond-past', 'Past conditional (regrets)', 'Conditional of avoir/être + past participle', [
      { ko: "j'aurais dû", roman: 'zhoh-reh DOO', en: 'I should have' },
      { ko: "j'aurais pu", roman: 'zhoh-reh POO', en: 'I could have' },
      { ko: "j'aurais aimé", roman: 'zhoh-reh zeh-MAY', en: 'I would have liked' },
      { ko: "je serais venu", roman: 'zhuh suh-reh vuh-NOO', en: 'I would have come' },
      { ko: "vous auriez dû appeler", roman: 'voo zoh-ryay doo a-PLAY', en: 'you should have called' },
      { ko: "il aurait fallu", roman: 'eel oh-reh fa-LOO', en: 'it would have been necessary' },
    ], F),
    vocabLesson('polite-requests-b1', 'Polite requests and offers', 'Sound courteous in interviews and emails', [
      { ko: 'je souhaiterais', roman: 'zhuh sweh-tuh-REH', en: 'I would wish to' },
      { ko: 'serait-il possible de ?', roman: 'suh-reh-teel poh-see-bluh DUH', en: 'would it be possible to?' },
      { ko: 'auriez-vous la gentillesse de ?', roman: 'oh-ryay-voo la zhahn-tee-yehs DUH', en: 'would you be so kind as to?' },
      { ko: 'avec plaisir', roman: 'a-vehk pleh-ZEER', en: 'with pleasure' },
      { ko: 'si ça ne vous dérange pas', roman: 'see sa nuh voo day-rahnzh PAH', en: 'if you do not mind' },
      { ko: 'je vous serais reconnaissant', roman: 'zhuh voo suh-reh ruh-koh-neh-SAHN', en: 'I would be grateful to you' },
    ], F),
    vocabLesson('subj-necessity', 'Subjunctive of necessity', 'il faut que + subjunctive', [
      { ko: 'il faut que je parte', roman: 'eel foh kuh zhuh PART', en: 'I have to leave' },
      { ko: 'il faut que tu fasses', roman: 'eel foh kuh too FAS', en: 'you must do' },
      { ko: 'il faut que nous allions', roman: 'eel foh kuh noo za-LYOHN', en: 'we must go' },
      { ko: 'il faut que vous soyez', roman: 'eel foh kuh voo swa-YAY', en: 'you must be' },
      { ko: 'il est nécessaire que', roman: 'eel eh nay-seh-sehr KUH', en: 'it is necessary that' },
      { ko: 'il vaut mieux que', roman: 'eel voh myuh KUH', en: 'it is better that' },
    ], F),
    vocabLesson('subj-irregular', 'Irregular subjunctive verbs', 'Core verbs that appear in every exam', [
      { ko: 'que je sois', roman: 'kuh zhuh SWAH', en: 'that I be (être)' },
      { ko: "que j'aie", roman: 'kuh ZHEH', en: 'that I have (avoir)' },
      { ko: 'que je fasse', roman: 'kuh zhuh FAS', en: 'that I do (faire)' },
      { ko: "que j'aille", roman: 'kuh ZHY', en: 'that I go (aller)' },
      { ko: 'que je puisse', roman: 'kuh zhuh PWEES', en: 'that I can (pouvoir)' },
      { ko: 'que je sache', roman: 'kuh zhuh SASH', en: 'that I know (savoir)' },
    ], F),
    vocabLesson('subj-will', 'Subjunctive of wishes and doubt', 'Wants, fears and uncertainty after que', [
      { ko: 'je veux que tu viennes', roman: 'zhuh vuh kuh too VYEHN', en: 'I want you to come' },
      { ko: 'je souhaite que', roman: 'zhuh sweht KUH', en: 'I wish that' },
      { ko: 'je doute que', roman: 'zhuh doot KUH', en: 'I doubt that' },
      { ko: 'je ne pense pas que', roman: 'zhuh nuh pahns pah KUH', en: 'I do not think that' },
      { ko: 'il est possible que', roman: 'eel eh poh-see-bluh KUH', en: 'it is possible that' },
      { ko: 'je crains que', roman: 'zhuh krehn KUH', en: 'I fear that' },
    ], F),
    vocabLesson('subj-emotion', 'Subjunctive of emotion', 'Express joy, surprise and regret', [
      { ko: 'je suis content que', roman: 'zhuh swee kohn-tahn KUH', en: 'I am glad that' },
      { ko: 'je suis désolé que', roman: 'zhuh swee day-zoh-lay KUH', en: 'I am sorry that' },
      { ko: "c'est dommage que", roman: 'seh doh-mazh KUH', en: 'it is a pity that' },
      { ko: "j'ai peur que", roman: 'zhay puhr KUH', en: 'I am afraid that' },
      { ko: 'il est important que', roman: 'eel eh tehm-pohr-tahn KUH', en: 'it is important that' },
      { ko: 'je suis surpris que', roman: 'zhuh swee soor-pree KUH', en: 'I am surprised that' },
    ], F),
    vocabLesson('subj-conjunctions', 'Subjunctive conjunctions', 'High-scoring connectors for writing', [
      { ko: 'bien que', roman: 'byehn KUH', en: 'although' },
      { ko: 'pour que', roman: 'poor KUH', en: 'so that; in order that' },
      { ko: 'avant que', roman: 'a-vahn KUH', en: 'before' },
      { ko: 'sans que', roman: 'sahn KUH', en: 'without' },
      { ko: 'à moins que', roman: 'ah mwehn KUH', en: 'unless' },
      { ko: "jusqu'à ce que", roman: 'zhoos-ka suh KUH', en: 'until' },
    ], F),
    vocabLesson('indicative-vs-subj', 'When NOT to use subjunctive', 'Certainty takes the indicative', [
      { ko: 'je pense que c’est vrai', roman: 'zhuh pahns kuh seh VREH', en: 'I think that it is true' },
      { ko: 'je crois que', roman: 'zhuh krwa KUH', en: 'I believe that' },
      { ko: 'je suis sûr que', roman: 'zhuh swee soor KUH', en: 'I am sure that' },
      { ko: 'il est évident que', roman: 'eel eh tay-vee-dahn KUH', en: 'it is obvious that' },
      { ko: 'il est clair que', roman: 'eel eh klehr KUH', en: 'it is clear that' },
      { ko: "j'espère que", roman: 'zhehs-pehr KUH', en: 'I hope that' },
    ], F),
    vocabLesson('giving-advice', 'Giving strong advice', 'Mix conditional and subjunctive', [
      { ko: 'je te conseille de', roman: 'zhuh tuh kohn-sehy DUH', en: 'I advise you to' },
      { ko: 'tu ferais mieux de', roman: 'too fuh-reh myuh DUH', en: 'you would do better to' },
      { ko: 'il vaudrait mieux', roman: 'eel voh-dreh MYUH', en: 'it would be better' },
      { ko: 'ne t’inquiète pas', roman: 'nuh tehn-kyeht PAH', en: 'do not worry' },
      { ko: 'essayer de', roman: 'eh-seh-yay DUH', en: 'to try to' },
      { ko: 'éviter de', roman: 'ay-vee-tay DUH', en: 'to avoid' },
    ], F),
  ],
};
