import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Advanced unit 4: abstract vocabulary for ideas, society, politics,
 * economics, science, culture, media, ethics and global issues.
 */
export const FR_ADV_IDEAS_SOCIETY: Unit = {
  id: 'fr-adv-ideas-society',
  number: 4,
  title: 'Words for Ideas and Society',
  description: 'Master C1-C2 vocabulary for politics, ethics, science, economics, media, culture and urban life.',
  emoji: '🌐',
  lessons: [
    vocabLesson('politics-civic', 'Politics and governance', 'Understand debates and institutional news', [
      { ko: 'la démocratie', roman: 'la day-moh-kra-SEE', en: 'democracy' },
      { ko: 'le scrutin', roman: 'luh skroo-TEHN', en: 'the ballot; election' },
      { ko: 'le projet de loi', roman: 'luh proh-zheh duh LWAH', en: 'the bill (draft law)' },
      { ko: 'la souveraineté', roman: 'la soo-vrehn-TAY', en: 'sovereignty' },
      { ko: 'le compromis', roman: 'luh kohm-proh-MEE', en: 'the compromise' },
      { ko: 'la transparence', roman: 'la trahn-spa-RAHNS', en: 'transparency' },
    ], F),
    vocabLesson('justice-ethics', 'Law and ethics', 'Frequent themes in C1-C2 essays', [
      { ko: 'l’équité', roman: 'lay-kee-TAY', en: 'fairness; equity' },
      { ko: 'le préjugé', roman: 'luh pray-zhoo-ZHAY', en: 'prejudice; bias' },
      { ko: 'la responsabilité', roman: 'la rehs-pohn-sa-bee-lee-TAY', en: 'responsibility' },
      { ko: 'le dilemme', roman: 'luh dee-LEHM', en: 'the dilemma' },
      { ko: 'la législation', roman: 'la lay-zhees-la-SYOHN', en: 'legislation' },
      { ko: 'les droits humains', roman: 'lay drwa zoo-MEHN', en: 'human rights' },
    ], F),
    vocabLesson('macro-economy', 'Macroeconomics', 'Read financial analysis confidently', [
      { ko: 'la croissance', roman: 'la krwa-SAHNS', en: 'economic growth' },
      { ko: 'l’inflation', roman: 'lehn-fla-SYOHN', en: 'inflation' },
      { ko: 'la concurrence', roman: 'la kohn-koo-RAHNS', en: 'competition' },
      { ko: 'l’investissement', roman: 'lehn-vehs-tees-MAHN', en: 'investment' },
      { ko: 'le pouvoir d’achat', roman: 'luh poo-vwahr da-SHAH', en: 'purchasing power' },
      { ko: 'la dette publique', roman: 'la deht poo-BLEEK', en: 'public debt' },
    ], F),
    vocabLesson('science-research', 'Science and innovation', 'Discuss breakthroughs and methodology', [
      { ko: 'la recherche', roman: 'la ruh-SHEHRSH', en: 'research' },
      { ko: 'l’hypothèse', roman: 'lee-poh-TEHZ', en: 'the hypothesis' },
      { ko: 'la découverte', roman: 'la day-koo-VEHRT', en: 'the discovery' },
      { ko: 'le progrès', roman: 'luh proh-GREH', en: 'progress' },
      { ko: 'l’intelligence artificielle', roman: 'lehn-teh-lee-zhahns ar-tee-fee-SYEHL', en: 'artificial intelligence' },
      { ko: 'la fiabilité', roman: 'la fya-bee-lee-TAY', en: 'reliability' },
    ], F),
    vocabLesson('media-literacy', 'Media and information', 'Analyze journalism and online discourse', [
      { ko: 'la désinformation', roman: 'la day-zehn-fohr-ma-SYOHN', en: 'misinformation' },
      { ko: 'l’objectivité', roman: 'lohb-zhehk-tee-vee-TAY', en: 'objectivity' },
      { ko: 'la liberté d’expression', roman: 'la lee-behr-tay dehks-preh-SYOHN', en: 'freedom of expression' },
      { ko: 'la source fiable', roman: 'la soorss FYA-bluh', en: 'reliable source' },
      { ko: 'le débat public', roman: 'luh day-bah poo-BLEEK', en: 'public debate' },
      { ko: 'l’esprit critique', roman: 'lehs-pree kree-TEEK', en: 'critical thinking' },
    ], F),
    vocabLesson('culture-arts', 'Arts and cultural heritage', 'Talk about books, films and identity', [
      { ko: 'le patrimoine', roman: 'luh pa-tree-MWAN', en: 'heritage' },
      { ko: 'la diversité culturelle', roman: 'la dee-vehr-see-tay kool-too-REHL', en: 'cultural diversity' },
      { ko: 'l’œuvre', roman: 'LUH-vruh', en: 'the artwork; work' },
      { ko: 'la créativité', roman: 'la kray-a-tee-vee-TAY', en: 'creativity' },
      { ko: 'le rayonnement', roman: 'luh reh-yohn-MAHN', en: 'influence; reach' },
      { ko: 'l’héritage', roman: 'lay-ree-TAZH', en: 'legacy' },
    ], F),
    vocabLesson('urban-planning', 'Cities and sustainability', 'Housing, mobility and urban design', [
      { ko: 'l’aménagement', roman: 'la-may-nazh-MAHN', en: 'urban planning; layout' },
      { ko: 'la densité', roman: 'la dahn-see-TAY', en: 'density' },
      { ko: 'le développement durable', roman: 'luh day-vlohp-mahn doo-RA-bluh', en: 'sustainable development' },
      { ko: 'la pénurie de logements', roman: 'la pay-noo-ree duh lohzh-MAHN', en: 'housing shortage' },
      { ko: 'les espaces verts', roman: 'lay zehs-pas VEHR', en: 'green spaces' },
      { ko: 'la mobilité', roman: 'la moh-bee-lee-TAY', en: 'mobility' },
    ], F),
    vocabLesson('demographics', 'Society and demographics', 'Aging, migration and generations', [
      { ko: 'le vieillissement', roman: 'luh vyeh-yees-MAHN', en: 'aging (of a population)' },
      { ko: 'la cohésion sociale', roman: 'la koh-ay-zyohn soh-SYAL', en: 'social cohesion' },
      { ko: 'l’intégration', roman: 'lehn-tay-gra-SYOHN', en: 'integration' },
      { ko: 'les inégalités', roman: 'lay zee-nay-ga-lee-TAY', en: 'inequalities' },
      { ko: 'la solidarité', roman: 'la soh-lee-da-ree-TAY', en: 'solidarity' },
      { ko: 'le lien intergénérationnel', roman: 'luh lyehn tehn-tehr-zhay-nay-ra-syoh-NEHL', en: 'intergenerational bond' },
    ], F),
    vocabLesson('work-future', 'The future of work', 'Automation, balance and skills', [
      { ko: 'la reconversion', roman: 'la ruh-kohn-vehr-SYOHN', en: 'career change' },
      { ko: 'l’équilibre vie pro-perso', roman: 'lay-kee-lee-bruh vee proh pehr-SOH', en: 'work-life balance' },
      { ko: 'l’automatisation', roman: 'loh-toh-ma-tee-za-SYOHN', en: 'automation' },
      { ko: 'la productivité', roman: 'la proh-dook-tee-vee-TAY', en: 'productivity' },
      { ko: 'l’autonomie', roman: 'loh-toh-noh-MEE', en: 'autonomy' },
      { ko: 'la précarité', roman: 'la pray-ka-ree-TAY', en: 'job insecurity' },
    ], F),
    vocabLesson('global-challenges', 'Global challenges', 'Cooperation, energy and resilience', [
      { ko: 'la transition énergétique', roman: 'la trahn-zee-syohn ay-nehr-zhay-TEEK', en: 'energy transition' },
      { ko: 'la biodiversité', roman: 'la byoh-dee-vehr-see-TAY', en: 'biodiversity' },
      { ko: 'la pénurie', roman: 'la pay-noo-REE', en: 'shortage' },
      { ko: 'la coopération', roman: 'la koh-oh-pay-ra-SYOHN', en: 'cooperation' },
      { ko: 'les enjeux', roman: 'lay zahn-ZHUH', en: 'the stakes; challenges' },
      { ko: 'la résilience', roman: 'la ray-zee-LYAHNS', en: 'resilience' },
    ], F),
    vocabLesson('psychology-c1', 'Mindset and behavior', 'Subtle terms for opinion tasks', [
      { ko: 'le bien-fondé', roman: 'luh byehn-fohn-DAY', en: 'validity; merit' },
      { ko: 'la perception', roman: 'la pehr-sehp-SYOHN', en: 'perception' },
      { ko: 'le comportement', roman: 'luh kohm-pohr-tuh-MAHN', en: 'behavior' },
      { ko: 'la motivation', roman: 'la moh-tee-va-SYOHN', en: 'motivation' },
      { ko: 'la confiance en soi', roman: 'la kohn-fyahns ahn SWAH', en: 'self-confidence' },
      { ko: 'l’empathie', roman: 'lahm-pa-TEE', en: 'empathy' },
    ], F),
    vocabLesson('abstract-nouns', 'High-level abstract nouns', 'Upgrade vague words like "chose" or "problème"', [
      { ko: 'la problématique', roman: 'la proh-blay-ma-TEEK', en: 'core issue; problem' },
      { ko: 'le paradoxe', roman: 'luh pa-ra-DOHKS', en: 'paradox' },
      { ko: 'la nuance', roman: 'la noo-AHNS', en: 'nuance' },
      { ko: 'la portée', roman: 'la pohr-TAY', en: 'scope; impact' },
      { ko: 'la tendance', roman: 'la tahn-DAHNS', en: 'trend' },
      { ko: 'le facteur', roman: 'luh fak-TUHR', en: 'factor' },
    ], F),
  ],
};
