import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Intermediate unit 1: imperfect (imparfait), pluperfect (plus-que-parfait),
 * simple future (futur simple), future perfect (futur antérieur), and
 * choosing between passé composé and imparfait.
 */
export const FR_INT_IMPERFECT_FUTURE: Unit = {
  id: 'fr-int-imperfect-future',
  number: 1,
  title: 'Imperfect and Future',
  description: 'Describe past habits and background scenes, tell stories with imparfait vs passé composé, and form the simple future.',
  emoji: '🕰️',
  lessons: [
    vocabLesson('imparfait-intro', 'Imperfect: regular forms', 'Used for habits, descriptions and ongoing past actions', [
      { ko: "j'habitais", roman: 'zha-bee-TEH', en: 'I used to live' },
      { ko: 'je travaillais', roman: 'zhuh tra-va-YEH', en: 'I was working' },
      { ko: 'nous parlions', roman: 'noo par-LYOHN', en: 'we used to speak' },
      { ko: 'vous regardiez', roman: 'voo ruh-gar-DYAY', en: 'you were watching' },
      { ko: 'ils mangeaient', roman: 'eel mahn-ZHEH', en: 'they used to eat' },
      { ko: 'je finissais', roman: 'zhuh fee-nee-SEH', en: 'I was finishing' },
    ], F),
    vocabLesson('imparfait-etre', 'Imperfect: être, avoir, faire', 'Essential irregular-feeling imperfect stems', [
      { ko: "j'étais", roman: 'zhay-TEH', en: 'I was', note: 'être is the only verb with an irregular imperfect stem (ét-).' },
      { ko: "j'avais", roman: 'zha-VEH', en: 'I had' },
      { ko: 'je faisais', roman: 'zhuh fuh-ZEH', en: 'I was doing' },
      { ko: "c'était", roman: 'seh-TEH', en: 'it was' },
      { ko: 'il y avait', roman: 'eel ya-VEH', en: 'there was; there were' },
      { ko: 'il faisait beau', roman: 'eel fuh-zeh BOH', en: 'the weather was nice' },
    ], F),
    vocabLesson('imparfait-habits', 'Past habits', 'Talk about childhood and routines', [
      { ko: 'quand j’étais enfant', roman: 'kahn zhay-teh zahn-FAHN', en: 'when I was a child' },
      { ko: 'autrefois', roman: 'oh-truh-FWAH', en: 'in the past; formerly' },
      { ko: 'd’habitude', roman: 'da-bee-TOOD', en: 'usually' },
      { ko: 'chaque été', roman: 'shak ay-TAY', en: 'every summer' },
      { ko: 'je lisais souvent', roman: 'zhuh lee-zeh soo-VAHN', en: 'I often used to read' },
      { ko: 'nous allions au lac', roman: 'noo za-lyohn zoh LAK', en: 'we used to go to the lake' },
    ], F),
    vocabLesson('pc-vs-imparfait', 'Passé composé vs imparfait', 'Background scene vs completed event', [
      { ko: 'il pleuvait quand je suis sorti', roman: 'eel pluh-veh kahn zhuh swee sohr-TEE', en: 'it was raining when I went out' },
      { ko: 'je dormais quand il a appelé', roman: 'zhuh dohr-meh kahn teel a a-play', en: 'I was sleeping when he called' },
      { ko: 'tout à coup', roman: 'too-ta-KOO', en: 'all of a sudden', note: 'Signals passé composé.' },
      { ko: 'soudain', roman: 'soo-DEHN', en: 'suddenly' },
      { ko: 'pendant que', roman: 'pahn-dahn KUH', en: 'while', note: 'Usually pairs with imparfait.' },
      { ko: 'd’abord', roman: 'da-BOHR', en: 'first; at first' },
    ], F),
    vocabLesson('pluperfect-1', 'Pluperfect (had done)', 'Imperfect of avoir/être + past participle', [
      { ko: "j'avais déjà mangé", roman: 'zha-veh day-zha mahn-ZHAY', en: 'I had already eaten' },
      { ko: "j'avais oublié", roman: 'zha-veh zoo-blee-AY', en: 'I had forgotten' },
      { ko: "elle avait fini", roman: 'ehl a-veh fee-NEE', en: 'she had finished' },
      { ko: "j'étais parti", roman: 'zhay-teh par-TEE', en: 'I had left' },
      { ko: "nous avions vu ce film", roman: 'noo za-vyohn voo suh FEELM', en: 'we had seen that movie' },
      { ko: "il était arrivé tôt", roman: 'eel eh-teh ta-ree-vay TOH', en: 'he had arrived early' },
    ], F),
    vocabLesson('pluperfect-2', 'Using the pluperfect in stories', 'Put past events in clear order', [
      { ko: 'avant de partir', roman: 'a-vahn duh par-TEER', en: 'before leaving' },
      { ko: 'après avoir mangé', roman: 'a-preh za-vwahr mahn-ZHAY', en: 'after having eaten' },
      { ko: 'déjà', roman: 'day-ZHA', en: 'already' },
      { ko: 'pas encore', roman: 'pah zahn-KOHR', en: 'not yet' },
      { ko: 'auparavant', roman: 'oh-pa-ra-VAHN', en: 'previously; beforehand' },
      { ko: "j'avais prévu", roman: 'zha-veh pray-VOO', en: 'I had planned' },
    ], F),
    vocabLesson('future-regular', 'Simple future: regular verbs', 'Add -ai, -as, -a, -ons, -ez, -ont to the infinitive', [
      { ko: 'je parlerai', roman: 'zhuh par-luh-RAY', en: 'I will speak' },
      { ko: 'tu travailleras', roman: 'too tra-va-yuh-RAH', en: 'you will work' },
      { ko: 'elle finira', roman: 'ehl fee-nee-RAH', en: 'she will finish' },
      { ko: 'nous choisirons', roman: 'noo shwa-zee-ROHN', en: 'we will choose' },
      { ko: 'vous vendrez', roman: 'voo vahn-DRAY', en: 'you will sell' },
      { ko: 'ils écouteront', roman: 'eel zay-koo-tuh-ROHN', en: 'they will listen' },
    ], F),
    vocabLesson('future-irregular', 'Simple future: irregular stems', 'Essential verbs with short future stems', [
      { ko: 'je serai', roman: 'zhuh suh-RAY', en: 'I will be' },
      { ko: "j'aurai", roman: 'zhoh-RAY', en: 'I will have' },
      { ko: "j'irai", roman: 'zhee-RAY', en: 'I will go' },
      { ko: 'je ferai', roman: 'zhuh fuh-RAY', en: 'I will do; I will make' },
      { ko: 'je viendrai', roman: 'zhuh vyehn-DRAY', en: 'I will come' },
      { ko: 'je pourrai', roman: 'zhuh poo-RAY', en: 'I will be able to' },
    ], F),
    vocabLesson('future-more-irreg', 'More future stems', 'Want, must, know and see in the future', [
      { ko: 'je voudrai', roman: 'zhuh voo-DRAY', en: 'I will want' },
      { ko: 'je devrai', roman: 'zhuh duh-VRAY', en: 'I will have to' },
      { ko: 'je saurai', roman: 'zhuh soh-RAY', en: 'I will know' },
      { ko: 'je verrai', roman: 'zhuh veh-RAY', en: 'I will see' },
      { ko: 'il faudra', roman: 'eel foh-DRAH', en: 'it will be necessary' },
      { ko: 'il y aura', roman: 'eel yoh-RAH', en: 'there will be' },
    ], F),
    vocabLesson('future-perfect', 'Future perfect (will have done)', 'Future of avoir/être + past participle', [
      { ko: "j'aurai fini", roman: 'zhoh-ray fee-NEE', en: 'I will have finished' },
      { ko: 'tu auras compris', roman: 'too oh-rah kohm-PREE', en: 'you will have understood' },
      { ko: 'elle sera partie', roman: 'ehl suh-rah par-TEE', en: 'she will have left' },
      { ko: 'nous aurons terminé', roman: 'noo zoh-rohn tehr-mee-NAY', en: 'we will have ended' },
      { ko: "dès que j'aurai fini", roman: 'deh kuh zhoh-ray fee-NEE', en: 'as soon as I finish' },
      { ko: "quand tu seras arrivé", roman: 'kahn too suh-rah za-ree-VAY', en: 'when you arrive' },
    ], F),
    vocabLesson('si-present-future', 'If clauses (real plans)', 'si + present → future', [
      { ko: "s'il pleut, je resterai", roman: 'seel pluh zhuh rehs-tuh-RAY', en: 'if it rains, I will stay' },
      { ko: 'si tu viens, nous irons', roman: 'see too vyehn noo zee-ROHN', en: 'if you come, we will go' },
      { ko: 'si vous étudiez, vous réussirez', roman: 'see voo zay-too-dyay voo ray-oo-see-RAY', en: 'if you study, you will succeed' },
      { ko: "si j'ai le temps", roman: 'see zhay luh TAHN', en: 'if I have time' },
      { ko: 'à condition que', roman: 'ah kohn-dee-syohn KUH', en: 'provided that' },
      { ko: 'en cas de', roman: 'ahn ka DUH', en: 'in case of' },
    ], F),
    vocabLesson('time-conjunctions', 'When, as soon as, until', 'Time clauses that trigger the future', [
      { ko: 'quand je serai grand', roman: 'kahn zhuh suh-ray GRAHN', en: 'when I am grown up' },
      { ko: 'dès que', roman: 'deh KUH', en: 'as soon as' },
      { ko: 'aussitôt que', roman: 'oh-see-toh KUH', en: 'the moment that' },
      { ko: 'pendant ce temps', roman: 'pahn-dahn suh TAHN', en: 'meanwhile' },
      { ko: 'ensuite', roman: 'ahn-SWEET', en: 'next; then' },
      { ko: 'finalement', roman: 'fee-nal-MAHN', en: 'finally' },
    ], F),
  ],
};
