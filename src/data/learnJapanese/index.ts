import { extend } from '../learnKorean';
import { withListening } from '../learnKorean/vocab';
import { Unit } from '../learnKorean/types';
import { JP_BASIC } from './basic';
import { JP_DAILY } from './dailyLife';
import { JP_GRAMMAR } from './grammar';
import { HIRAGANA } from './hiragana';
import { JLPT_N5 } from './jlpt';
import { JP_KANJI } from './kanji';
import { KATAKANA } from './katakana';
import { MORE_HIRAGANA, MORE_JP_BASIC, MORE_JP_DAILY, MORE_JP_GRAMMAR, MORE_JP_KANJI, MORE_JP_NUMBERS, MORE_KATAKANA } from './moreLessons';
import { MORE_SSW_BUILD, MORE_SSW_CARE, MORE_SSW_CLEAN, MORE_SSW_FARM, MORE_SSW_FOOD, MORE_SSW_FOODMFG, MORE_SSW_HOTEL, MORE_SSW_JFT, MORE_SSW_LIFE } from './moreSsw';
import { JP_NUMBERS } from './numbers';
import { SSW_BUILD, SSW_CARE, SSW_CLEAN, SSW_FARM, SSW_FOOD, SSW_FOODMFG, SSW_HOTEL, SSW_JFT, SSW_LIFE } from './ssw';

/**
 * The beginner Japanese course for JLPT N5 (and NAT-TEST 5Q), in the order
 * it is taught: both kana scripts, first words and grammar, numbers, daily
 * life and the first kanji, then the test's own tasks. After them come the
 * units for SSW (特定技能) workers: life and work in Japan, JFT-Basic, and
 * seven job fields. As in the Korean course, every unit but the exam tasks
 * gets extra listening questions.
 */
export const JAPANESE_UNITS: Unit[] = [
  ...[
    extend(HIRAGANA, MORE_HIRAGANA),
    extend(KATAKANA, MORE_KATAKANA),
    extend(JP_BASIC, MORE_JP_BASIC),
    extend(JP_GRAMMAR, MORE_JP_GRAMMAR),
    extend(JP_NUMBERS, MORE_JP_NUMBERS),
    extend(JP_DAILY, MORE_JP_DAILY),
    extend(JP_KANJI, MORE_JP_KANJI),
  ].map(withListening),
  JLPT_N5,
  ...[
    extend(SSW_LIFE, MORE_SSW_LIFE),
    extend(SSW_JFT, MORE_SSW_JFT),
    extend(SSW_CARE, MORE_SSW_CARE),
    extend(SSW_FOOD, MORE_SSW_FOOD),
    extend(SSW_FARM, MORE_SSW_FARM),
    extend(SSW_CLEAN, MORE_SSW_CLEAN),
    extend(SSW_FOODMFG, MORE_SSW_FOODMFG),
    extend(SSW_BUILD, MORE_SSW_BUILD),
    extend(SSW_HOTEL, MORE_SSW_HOTEL),
  ].map(withListening),
];
