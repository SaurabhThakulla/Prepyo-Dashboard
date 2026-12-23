import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Intermediate unit 5: adjective agreement and placement, comparatives,
 * superlatives, bon vs bien, irregular adverbs and nuance modifiers.
 */
export const FR_INT_ADJ_ADV: Unit = {
  id: 'fr-int-adj-adv',
  number: 5,
  title: 'Adjectives and Adverbs',
  description: 'Describe clearly with adjective agreement, BAGS placement, comparisons, superlatives and natural adverbs.',
  emoji: '✨',
  lessons: [
    vocabLesson('adj-bangs', 'Adjectives before the noun', 'Beauty, Age, Number, Goodness, Size', [
      { ko: 'un beau jardin', roman: 'uhn boh zhar-DEHN', en: 'a beautiful garden' },
      { ko: 'une jeune femme', roman: 'oon zhuhn FAM', en: 'a young woman' },
      { ko: 'un bon repas', roman: 'uhn bohn ruh-PAH', en: 'a good meal' },
      { ko: 'un mauvais choix', roman: 'uhn moh-veh SHWAH', en: 'a bad choice' },
      { ko: 'une longue journée', roman: 'oon lohn zhoor-NAY', en: 'a long day' },
      { ko: 'un grand immeuble', roman: 'uhn grahn teem-MUH-bluh', en: 'a tall building' },
    ], F),
    vocabLesson('adj-meaning', 'Adjectives that change meaning', 'Before vs after the noun', [
      { ko: 'un ancien élève', roman: 'uhn nahn-syehn nay-LEHV', en: 'a former student' },
      { ko: 'une maison ancienne', roman: 'oon meh-zohn nahn-SYEHN', en: 'an old / antique house' },
      { ko: 'ma propre chambre', roman: 'ma proh-pruh SHAHM-bruh', en: 'my own room' },
      { ko: 'une chambre propre', roman: 'oon shahm-bruh PROH-pruh', en: 'a clean room' },
      { ko: 'un homme pauvre', roman: 'uhn nohm POH-vruh', en: 'a poor (not rich) man' },
      { ko: 'un pauvre homme', roman: 'uhn poh-vruh OHM', en: 'an unfortunate man' },
    ], F),
    vocabLesson('adj-irregular-b1', 'Irregular feminine forms', 'Watch how the ending changes', [
      { ko: 'heureux / heureuse', roman: 'uh-RUH / uh-RUHZ', en: 'happy' },
      { ko: 'actif / active', roman: 'ak-TEEF / ak-TEEV', en: 'active' },
      { ko: 'gentil / gentille', roman: 'zhahn-TEE / zhahn-TEEY', en: 'kind; nice' },
      { ko: 'sérieux / sérieuse', roman: 'say-RYUH / say-RYUHZ', en: 'serious' },
      { ko: 'doux / douce', roman: 'DOO / DOOS', en: 'soft; sweet' },
      { ko: 'frais / fraîche', roman: 'FREH / FREHSH', en: 'fresh; cool' },
    ], F),
    vocabLesson('comparatives', 'Comparisons (plus, moins, aussi)', 'Compare two things accurately', [
      { ko: 'plus grand que', roman: 'ploo grahn KUH', en: 'bigger than' },
      { ko: 'moins cher que', roman: 'mwehn shehr KUH', en: 'less expensive than' },
      { ko: 'aussi rapide que', roman: 'oh-see ra-peed KUH', en: 'as fast as' },
      { ko: 'meilleur que', roman: 'meh-yuhr KUH', en: 'better than (adjective)' },
      { ko: 'mieux que', roman: 'myuh KUH', en: 'better than (adverb)' },
      { ko: 'autant de', roman: 'oh-tahn DUH', en: 'as much / as many as' },
    ], F),
    vocabLesson('superlatives', 'Superlatives (the most / least)', 'Always include le, la or les', [
      { ko: 'le plus important', roman: 'luh ploo zehm-pohr-TAHN', en: 'the most important' },
      { ko: 'la moins chère', roman: 'la mwehn SHEHR', en: 'the least expensive (fem.)' },
      { ko: 'le meilleur', roman: 'luh meh-YUHR', en: 'the best (masc.)' },
      { ko: 'le pire', roman: 'luh PEER', en: 'the worst' },
      { ko: 'la plus belle vue', roman: 'la ploo behl VOO', en: 'the most beautiful view' },
      { ko: 'de tout le pays', roman: 'duh too luh pay-EE', en: 'in the whole country' },
    ], F),
    vocabLesson('adv-ment', 'Adverbs ending in -ment', 'Usually formed from the feminine adjective', [
      { ko: 'facilement', roman: 'fa-seel-MAHN', en: 'easily' },
      { ko: 'rapidement', roman: 'ra-peed-MAHN', en: 'quickly' },
      { ko: 'lentement', roman: 'lahn-tuh-MAHN', en: 'slowly' },
      { ko: 'sérieusement', roman: 'say-ryuhz-MAHN', en: 'seriously' },
      { ko: 'heureusement', roman: 'uh-ruhz-MAHN', en: 'fortunately' },
      { ko: 'malheureusement', roman: 'ma-luh-ruhz-MAHN', en: 'unfortunately' },
    ], F),
    vocabLesson('adv-irregular', 'Irregular common adverbs', 'High-frequency words that do not use -ment', [
      { ko: 'bien', roman: 'BYEHN', en: 'well' },
      { ko: 'mal', roman: 'MAL', en: 'badly' },
      { ko: 'vite', roman: 'VEET', en: 'fast; quickly' },
      { ko: 'tôt', roman: 'TOH', en: 'early' },
      { ko: 'tard', roman: 'TAR', en: 'late' },
      { ko: 'ensemble', roman: 'ahn-SAHM-bluh', en: 'together' },
    ], F),
    vocabLesson('adv-quantity', 'Adverbs of quantity', 'Always followed by de (no les/des)', [
      { ko: 'beaucoup de', roman: 'boh-koo DUH', en: 'a lot of' },
      { ko: 'peu de', roman: 'puh DUH', en: 'little; few' },
      { ko: 'un peu de', roman: 'uhn puh DUH', en: 'a little bit of' },
      { ko: 'trop de', roman: 'troh DUH', en: 'too much / too many' },
      { ko: 'assez de', roman: 'a-say DUH', en: 'enough' },
      { ko: 'environ', roman: 'ahn-vee-ROHN', en: 'about; approximately' },
    ], F),
    vocabLesson('adv-degree', 'Nuance and intensity', 'Make opinions sound natural at B1-B2', [
      { ko: 'tout à fait', roman: 'too-ta-FEH', en: 'completely; absolutely' },
      { ko: 'plutôt', roman: 'ploo-TOH', en: 'rather; fairly' },
      { ko: 'vraiment', roman: 'vreh-MAHN', en: 'really; truly' },
      { ko: 'à peine', roman: 'ah PEHN', en: 'barely; hardly' },
      { ko: 'surtout', roman: 'soor-TOO', en: 'especially' },
      { ko: 'presque', roman: 'PREHSK', en: 'almost' },
    ], F),
    vocabLesson('adv-time-b1', 'Time adverbs', 'Sequence your stories smoothly', [
      { ko: 'enfin', roman: 'ahn-FEHN', en: 'at last; finally' },
      { ko: 'bientôt', roman: 'byehn-TOH', en: 'soon' },
      { ko: 'longtemps', roman: 'lohn-TAHN', en: 'for a long time' },
      { ko: 'actuellement', roman: 'ak-too-ehl-MAHN', en: 'currently' },
      { ko: 'récemment', roman: 'ray-sa-MAHN', en: 'recently' },
      { ko: 'immédiatement', roman: 'ee-may-dya-tuh-MAHN', en: 'immediately' },
    ], F),
    vocabLesson('adj-personality', 'Describing personality', 'Useful for interviews and character descriptions', [
      { ko: 'fiable', roman: 'FYA-bluh', en: 'reliable' },
      { ko: 'patient', roman: 'pa-SYAHN', en: 'patient' },
      { ko: 'généreux', roman: 'zhay-nay-RUH', en: 'generous' },
      { ko: 'timide', roman: 'tee-MEED', en: 'shy' },
      { ko: 'ouvert', roman: 'oo-VEHR', en: 'open-minded' },
      { ko: 'dynamique', roman: 'dee-na-MEEK', en: 'energetic; dynamic' },
    ], F),
    vocabLesson('adj-places-b1', 'Describing cities and places', 'Useful for comparing neighborhoods', [
      { ko: 'animé', roman: 'a-nee-MAY', en: 'lively' },
      { ko: 'calme', roman: 'KALM', en: 'quiet; calm' },
      { ko: 'bruyant', roman: 'broo-YAHN', en: 'noisy' },
      { ko: 'moderne', roman: 'moh-DEHRN', en: 'modern' },
      { ko: 'sécuritaire', roman: 'say-koo-ree-TEHR', en: 'safe (esp. Canada)' },
      { ko: 'abordable', roman: 'a-bohr-DA-bluh', en: 'affordable' },
    ], F),
  ],
};
