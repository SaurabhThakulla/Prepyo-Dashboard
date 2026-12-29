import { BookOpen, Headphones, Mic, PenLine } from 'lucide-react';
import type { SkillType } from '@/lib/types';

/** Each skill keeps its own name, icon and colour across the TCF / TEF mock list, the exam and the report. */
export const FRENCH_SKILLS: { skill: SkillType; en: string; icon: typeof BookOpen; tint: string; bar: string }[] = [
  { skill: 'reading', en: 'Reading', icon: BookOpen, tint: 'bg-blue-500/10 text-blue-600 dark:text-blue-400', bar: 'bg-blue-500' },
  { skill: 'listening', en: 'Listening', icon: Headphones, tint: 'bg-violet-500/10 text-violet-600 dark:text-violet-400', bar: 'bg-violet-500' },
  { skill: 'writing', en: 'Writing', icon: PenLine, tint: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
  { skill: 'speaking', en: 'Speaking', icon: Mic, tint: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
];
export const frenchSkill = (skill?: SkillType) => FRENCH_SKILLS.find(s => s.skill === skill) ?? FRENCH_SKILLS[0];
