import {
  Home,
  Sparkles,
  Building2,
  Mic,
  PenTool,
  FilePenLine,
  BookOpen,
  BookOpenCheck,
  Headphones,
  Timer,
  ClipboardCheck,
  Gauge,
  ChartColumn,
  RotateCcw,
  History,
  Trophy,
  CreditCard,
  MessageSquareWarning,
  ShieldCheck,
  Video,
  Tv,
  GraduationCap,
  Route,
  CheckCircle2,
  Lock,
  PlayCircle,
  BookCopy,
  BookMarked,
  FileDown,
  Languages,
  Layers,
  LucideIcon,
} from 'lucide-react';
import { lessonHref } from '@/data/learnKorean';
import { JLPT_SECTIONS, type JlptSection } from '@/data/tutorials';
import { CDS_SUBTASKS, cdsPapersFor } from '@/cds/cdsShared';
import { NCC_SUBTASKS } from '@/cds/nccSubtasks';
import type { CdsTrack, NccWing } from '@/cds/cdsApi';

const JLPT_SECTION_ICON: Record<JlptSection, LucideIcon> = { vocabulary: Languages, 'grammar-reading': BookOpen, listening: Headphones };
import { hasMaterials, providersFor } from '@/data/materials';
import { courseForLearner, hasLearnCourse, LearnCourse, lessonCount } from '@/data/learnCourses';
import { dueCount, EMPTY_PROGRESS, LearnProgress, learnedWords, lessonState, lockedReason, unitDoneCount } from '@/lib/learn/progress';
import { forFrenchLevel, frenchLevelOf, SYLLABUS, syllabusFor, taskSummary, typeKey } from '@/lib/syllabus';
import { vocabLanguage } from '@/lib/vocab';
import { typeIdsFor } from '@/lib/readingTypes';
import { getTaskMetadata } from '@/lib/taskMetadata';
import { EXAM_LABELS, examLabel, ExamType, FIELD_TASK, FRENCH_LEVELS, ieltsModuleOf, isAdmin, jlptLevelOf, SkillType, skillsFor, UserProfile } from '@/lib/types';
import { PTE_MOCK_KINDS, pteMockHref } from '@/lib/pteMock/catalog';
import { getPteTaskWeight, getPteTaskContributions, isPteTaskAvailable, getPteTaskLockedReason, PteExamVariant, PteSkillContribution } from '@/lib/pteExamConfig';

/**
 * What goes in the sidebar, and which item is highlighted.
 *
 * This file has no JSX in it. The shape of the menu is data, so you can add a
 * link or change a label without touching any rendering code.
 */

export type PrimarySectionId = 'home' | 'practice' | 'learn' | 'vocab' | 'mock' | 'tutorials' | 'materials';

export interface SecondaryNavItem {
  href?: string;
  onClick?: () => void;
  label: string;
  icon: LucideIcon;
  sublabel?: string;
  /** What the task asks for, in one line. The phone's practice hub shows it. */
  description?: string;
  badge?: string;
  count?: number;
  /** Starts a labelled run of items in the panel. Consecutive items sharing a
   *  group sit under one heading; ungrouped items lead the list. */
  group?: string;
  /** What the group is worth, shown on its heading in place of the type count: "100 marks". */
  groupNote?: string;
  /** Makes the group heading itself a link — used by the skill headings, so
   *  "Reading" still opens reading practice without picking a task type. */
  groupHref?: string;
  /** Score weight shown alongside the task in the secondary sidebar (e.g. "16%", "4%"). */
  weight?: string;
  /** Share of each skill score the task makes up; shown instead of `weight`. */
  contributions?: PteSkillContribution[];
  /** Set when a task is not part of the active exam/variant. */
  isLocked?: boolean;
  /** Why the task is locked, e.g. "PTE Academic only". */
  lockedReason?: string;
  /** A live count beside a page, e.g. "2 pending": warn when it needs action. */
  status?: { text: string; tone: 'warn' | 'ok' };
}

/** The Admin Hub's live numbers; each is left out until it has loaded. */
export interface AdminHubCounts {
  users?: number;
  pendingPayments?: number;
  openReports?: number;
}

const countStatus = (n: number | undefined, word: string): SecondaryNavItem['status'] =>
  n === undefined ? undefined : { text: `${n} ${word}`, tone: n > 0 ? 'warn' : 'ok' };

export interface PrimarySectionConfig {
  id: PrimarySectionId;
  label: string;
  icon: LucideIcon;
  title: string;
  description: string;
  items: SecondaryNavItem[];
}

/** A practice task's link, opening on its question list rather than straight on a question. */
export const withQuestionList = (href: string) =>
  href.startsWith('/practice') && /type=|mock=/.test(href) && !href.includes('drawer=') ? `${href}&drawer=open` : href;

export const READING_PRACTICE_HREF = '/practice?skill=reading';
export const READING_MOCK_HREF = `${READING_PRACTICE_HREF}&mock=1`;
export const SPEAKING_MOCK_HREF = '/practice?skill=speaking&mock=1';
export const WRITING_MOCK_HREF = '/practice?skill=writing&mock=1';
export const LISTENING_MOCK_HREF = '/practice?skill=listening&mock=1';

/** The practice skills, in the order they head the secondary panel. */
const PRACTICE_SKILLS: { skill: SkillType; label: string; icon: LucideIcon; sublabel: string }[] = [
  { skill: 'speaking', label: 'Speaking', icon: Mic, sublabel: 'Record your answer, get a score' },
  { skill: 'writing', label: 'Writing', icon: PenTool, sublabel: 'Type your answer, get feedback' },
  { skill: 'reading', label: 'Reading', icon: BookOpen, sublabel: 'Read and answer, marked instantly' },
  { skill: 'listening', label: 'Listening', icon: Headphones, sublabel: 'Listen and answer, marked instantly' },
];

/** The admin's Home section: their dashboards, with what needs attention. */
function adminHomeSection(counts: AdminHubCounts = {}): PrimarySectionConfig {
  return {
    id: 'home',
    label: 'Home',
    icon: Home,
    title: 'Admin Hub',
    description: 'Users, plans, reports & consultancies',
    items: [
      {
        href: '/admin',
        label: 'Admin Dashboard',
        icon: ShieldCheck,
        sublabel: counts.users === undefined ? 'Overview, users & AI usage' : `Overview, users (${counts.users.toLocaleString('en-US')}) & AI usage`,
      },
      { href: '/admin/payments', label: 'Plan Management', icon: CreditCard, sublabel: 'Approve payments and grant plans', status: countStatus(counts.pendingPayments, 'pending') },
      { href: '/admin/reports', label: 'Issue Reports', icon: MessageSquareWarning, sublabel: 'What learners have reported', status: countStatus(counts.openReports, 'open') },
      { href: '/admin/consultancies', label: 'Consultancies', icon: Building2, sublabel: 'Institutions, students & usage' },
      { href: '/onboarding', label: 'Onboarding Preview', icon: Sparkles, sublabel: "Test the learner's first run & target flow" },
    ],
  };
}

/** Which primary section a URL belongs to. */
export function getSectionFromPathname(path: string, searchParams?: URLSearchParams | string): PrimarySectionId {
  const params = typeof searchParams === 'string' ? new URLSearchParams(searchParams) : searchParams;
  if (params?.get('mock') || params?.get('view') === 'full') return 'mock';
  if (path.startsWith('/admin') || path.startsWith('/onboarding')) return 'home';
  if (path.startsWith('/practice')) return 'practice';
  if (path.startsWith('/learn')) return 'learn';
  if (path.startsWith('/vocab')) return 'vocab';
  if (path.startsWith('/mocks') || path.startsWith('/diagnostic') || path.startsWith('/institute-mock')) return 'mock';
  if (path.startsWith('/tutorials') || path.startsWith('/videos')) return 'tutorials';
  if (path.startsWith('/materials')) return 'materials';
  return 'practice';
}

/**
 * The whole menu. Depends on the active exam because the practice section is
 * generated from that exam's syllabus.
 *
 * `onOpenTutor` is no longer used: the AI tutor opens from the question screens.
 */
export function buildSections(
  activeExam: ExamType,
  onOpenTutor: () => void,
  user?: UserProfile | null,
  availableReadingTypes?: string[],
  mockPassageCount = 0,
  hasMistake = false,
  learnProgress: LearnProgress = EMPTY_PROGRESS,
  pteVariant: PteExamVariant = 'academic',
  cdsTrack: CdsTrack = 'ima',
  adminCounts: AdminHubCounts = {},
  nccWing: NccWing = 'army',
  frenchAllLevels = false,
  onToggleFrenchLevels?: () => void,
): PrimarySectionConfig[] {
  const isPTE = activeExam === 'PTE';
  // EPS-TOPIK papers are only for Institute Mocks; JLPT has full-length mocks for each level.
  const isLanguageExam = activeExam === 'EPS_TOPIK' || activeExam === 'JLPT';
  // CDS is practised as whole papers, timed, through its own backend.
  const isCds = activeExam === 'CDS';
  // NCC, like CDS, is practised and sat from the cds schema: written paper only.
  const isNcc = activeExam === 'NCC';

  return [
    // Admins keep their Home section; learners reach their dashboard from the logo.
    ...(isAdmin(user ?? null) ? [adminHomeSection(adminCounts)] : []),
    {
      id: 'practice',
      label: 'Practice',
      icon: FilePenLine,
      title: isPTE
        ? (pteVariant === 'core' ? 'PTE Core Practice Studio' : 'PTE Academic Practice Studio')
        : `${examLabel(activeExam, user)} Practice Studio`,
      description: 'Practise one task type at a time',
      // One heading per skill, one item per task type underneath — the exam's
      // own shape, straight from the syllabus, so PTE and IELTS each list their
      // own tasks and a change there needs no edit here.
      // CDS: each paper a heading, its question types under it, as PTE lists a skill's tasks.
      // NCC: each subject a heading, its question types under it.
      // The wing decides the specialised subjects.
      items: isNcc ? [...NCC_SUBTASKS.ncc_common, ...NCC_SUBTASKS[`ncc_${nccWing}`]].map(task => ({
        href: `/practice?skill=reading&type=${task.key}`,
        label: task.name,
        icon: FilePenLine,
        // No weight pill: an NCC subject's B and C counts would squeeze the names; the practice page shows them.
        sublabel: task.weight,
        description: task.detail,
        group: task.group,
        groupNote: task.groupNote,
      })) : isCds ? cdsPapersFor(cdsTrack).flatMap(paper => CDS_SUBTASKS[paper.type].map(task => ({
        href: `/practice?skill=reading&type=${task.key}`,
        label: task.name,
        icon: FilePenLine,
        sublabel: task.weight,
        description: task.detail,
        weight: task.weight,
        group: paper.name,
        groupNote: `${paper.marks} marks`,
        groupHref: `/practice?skill=reading&paper=${paper.type}`,
      }))) : PRACTICE_SKILLS.flatMap(({ skill, label, icon, sublabel }) => {
        // Admins author both IELTS modules' tasks; a learner sees their own.
        const rawNames = isAdmin(user ?? null)
          ? SYLLABUS[activeExam][skill] ?? []
          : [
              ...syllabusFor(activeExam, skill, ieltsModuleOf(user), jlptLevelOf(user), user?.frenchTest),
              ...(skill === 'reading' && ((activeExam === 'EPS_TOPIK' && user?.epsField) || (activeExam === 'JLPT' && user?.sswField)) ? [FIELD_TASK] : []),
            ];
        const isRepeatedEssay = (n: string) => /repeated\s*essay/i.test(n);
        // Writing and speaking answers are marked by AI; reading and listening are marked in code.
        // Summarize Spoken Text is the listening task written and rated by AI.
        const aiBadgeFor = (name: string) =>
          skill === 'writing' || skill === 'speaking' || (skill === 'listening' && /summari[sz]e spoken text/i.test(name))
            ? 'AI'
            : undefined;
        const allNames = rawNames.filter(name => {
          if (isRepeatedEssay(name)) {
            return hasMistake;
          }
          return true;
        });
        // A French learner's topics follow their level (forFrenchLevel); admins author them all.
        const isFrenchLearner = activeExam === 'FRENCH' && !isAdmin(user ?? null);
        const frenchLevel = user?.frenchLevel ?? 'beginner';
        const frenchHidden = isFrenchLearner ? forFrenchLevel(skill, allNames, frenchLevel, false).hidden : 0;
        const names = isFrenchLearner ? forFrenchLevel(skill, allNames, frenchLevel, frenchAllLevels).names : allNames;

        if (isAdmin(user ?? null)) {
          return names.map(name => {
            const pteWeight = isPTE ? getPteTaskWeight(pteVariant, name) : undefined;
            const pteAvailable = isPTE ? isPteTaskAvailable(pteVariant, name) : true;
            const pteLockedReason = isPTE && !pteAvailable ? getPteTaskLockedReason(pteVariant, name) : undefined;
            return {
              href: `/practice?skill=${skill}&type=${typeKey(name)}`,
              label: name,
              icon,
              sublabel: pteLockedReason ?? `Author questions for ${name}`,
              description: taskSummary(activeExam, skill, name),
              badge: !pteAvailable ? (pteVariant === 'core' ? 'PTEA' : 'CORE') : aiBadgeFor(name),
              group: label,
              groupHref: `/practice?skill=${skill}`,
              weight: pteWeight,
              contributions: isPTE ? getPteTaskContributions(pteVariant, name) : undefined,
              isLocked: !pteAvailable,
              lockedReason: pteLockedReason,
            };
          });
        }

        // Reading is the one skill whose bank can be empty behind a heading, so
        // its links are checked against what the server will actually deal.
        // Undefined means the answer has not arrived yet: show everything
        // rather than blink the menu down to nothing and back.
        // EPS-TOPIK reading is not on passages, so the passage bank says
        // nothing about it.
        const offered =
          skill === 'reading' && availableReadingTypes && !isLanguageExam
            ? names.filter(name =>
                typeIdsFor(typeKey(name)).some(id => availableReadingTypes.includes(id)),
              )
            : names;

        // JLPT groups by the test's sections (Vocabulary, Grammar, Reading, Listening), as the dashboard does;
        // JFT-Basic by its own four. My Field has no metadata and stays under Reading.
        const jlptGroup = (name: string) => {
          const w = getTaskMetadata(activeExam, skill, typeKey(name)).scoreWeight ?? '';
          return /^JFT · (.+)$/.exec(w)?.[1] ?? /^(Vocabulary|Grammar|Reading|Listening) · /.exec(w)?.[1];
        };
        const links: SecondaryNavItem[] = offered.map((name, i) => {
          const pteWeight = isPTE ? getPteTaskWeight(pteVariant, name) : undefined;
          const pteAvailable = isPTE ? isPteTaskAvailable(pteVariant, name) : true;
          const pteLockedReason = isPTE && !pteAvailable ? getPteTaskLockedReason(pteVariant, name) : undefined;
          // The French task nearest the learner's level comes first: the one to start on.
          const startHere = isFrenchLearner && i === 0 && (skill === 'writing' || skill === 'speaking');
          // A reading or listening topic from another level says which.
          const otherLevel = isFrenchLearner && (skill === 'reading' || skill === 'listening') && frenchLevelOf(name) !== frenchLevel
            ? FRENCH_LEVELS.find(l => l.id === frenchLevelOf(name))?.label
            : undefined;
          return {
            href: `/practice?skill=${skill}&type=${typeKey(name)}`,
            label: name,
            icon,
            sublabel: pteLockedReason ?? sublabel,
            description: taskSummary(activeExam, skill, name),
            badge: startHere ? 'Start here' : otherLevel ?? (!pteAvailable ? (pteVariant === 'core' ? 'PTEA' : 'CORE') : aiBadgeFor(name)),
            group: (activeExam === 'JLPT' && jlptGroup(name)) || label,
            groupHref: `/practice?skill=${skill}`,
            weight: pteWeight,
            contributions: isPTE ? getPteTaskContributions(pteVariant, name) : undefined,
            isLocked: !pteAvailable,
            lockedReason: pteLockedReason,
          };
        });

        if (frenchHidden > 0 && onToggleFrenchLevels) {
          links.push({
            onClick: onToggleFrenchLevels,
            label: frenchAllLevels ? 'Show my level only' : `Show all levels (${frenchHidden} more)`,
            icon: Layers,
            description: frenchAllLevels ? 'Hide the topics set at other levels' : 'Also list the topics set at other levels',
            group: label,
            groupHref: `/practice?skill=${skill}`,
          });
        }

        // Sectional mock tests live only in the Mock sidebar.
        return links;
      }),
    },
    // The Learn courses: Korean for EPS-TOPIK, Japanese for JLPT, French for
    // FRENCH. The other exams have none.
    ...(hasLearnCourse(activeExam) ? [learnSection(learnProgress, courseForLearner(activeExam, user))] : []),
    ...(vocabLanguage(activeExam) ? [{
      id: 'vocab',
      label: 'Vocabulary',
      icon: BookMarked,
      title: 'Vocabulary',
      description: 'Ten new words a day, and the words you saved',
      items: [{ href: '/vocab', label: 'Vocabulary', icon: BookMarked }],
    } as PrimarySectionConfig] : []),
    {
      id: 'mock',
      label: 'Mock',
      icon: Timer,
      title: 'Mock Exam Simulator',
      description: 'Timed full exams with scorecards',
      items: [
        // An institution's students see the tests their institution sets them first.
        ...(!isLanguageExam && !isCds && !isNcc && user?.institution
          ? [{ href: '/institute-mock', label: 'Institute Mock', icon: ClipboardCheck, sublabel: `Tests set by ${user.institution.name}` }]
          : []),
        ...(isNcc
          ? [{ href: '/mocks', label: 'NCC mock tests', icon: ClipboardCheck, sublabel: "'B' and 'C' certificate written papers" }]
          : isCds
          ? [{ href: '/mocks', label: 'CDS papers', icon: ClipboardCheck, sublabel: 'English, GK and Maths, timed' }]
          : activeExam === 'JLPT'
          ? [{ href: '/mocks', label: `${examLabel(activeExam, user)} mock tests`, icon: ClipboardCheck, sublabel: 'Timed full-length papers' }]
          : isLanguageExam ? [] : isPTE ? pteMockItems(pteVariant) : ieltsMockItems()),
        ...(isCds || isNcc ? [] : [{
          href: '/diagnostic',
          label: 'Level check',
          icon: Gauge,
          sublabel: 'Find your starting level',
          badge: '15 Min',
          group: 'Results',
        }]),
        {
          href: '/mocks?tab=reports',
          label: 'My mock results',
          icon: ChartColumn,
          sublabel: 'Scores from tests you took',
          group: 'Results',
        },
      ],
    },
    // No videos exist for UPSC CDS, NCC or French yet, so they have no Tutorials tab.
    ...(isCds || isNcc || activeExam === 'FRENCH' ? [] : [{
      id: 'tutorials',
      label: 'Tutorials',
      icon: Video,
      title: `${EXAM_LABELS[activeExam]} Video Tutorials`,
      description: 'Masterclass video lessons for every section',
      items: [
        {
          href: '/tutorials',
          label: 'All videos',
          icon: Tv,
          sublabel: 'All sections & video masterclasses',
        },
        ...[
        {
          href: '/tutorials?skill=speaking',
          label: 'Speaking Lessons',
          icon: Mic,
          sublabel: 'Pronunciation, fluency & answer structures',
          group: 'Section Lessons',
        },
        {
          href: '/tutorials?skill=writing',
          label: 'Writing Lessons',
          icon: PenTool,
          sublabel: 'Task templates, essay structures & grammar',
          group: 'Section Lessons',
        },
        {
          href: '/tutorials?skill=reading',
          label: 'Reading Lessons',
          icon: BookOpen,
          sublabel: 'Skimming, scanning & tricky question tricks',
          group: 'Section Lessons',
        },
        {
          href: '/tutorials?skill=listening',
          label: 'Listening Lessons',
          icon: Headphones,
          sublabel: 'Accent practice, note-taking & trap avoidance',
          group: 'Section Lessons',
        },
        ].filter(item => activeExam !== 'JLPT' && skillsFor(activeExam).some(skill => item.href.endsWith(`skill=${skill}`))),
        // The JLPT's lessons follow its own three sections.
        ...(activeExam === 'JLPT'
          ? JLPT_SECTIONS.map(s => ({
              href: `/tutorials?skill=${s.id}`,
              label: `${s.label} Lessons`,
              icon: JLPT_SECTION_ICON[s.id],
              sublabel: s.sublabel,
              group: 'Section Lessons',
            }))
          : []),
      ],
    } as PrimarySectionConfig]),
    ...(hasMaterials(activeExam) ? [materialsSection(activeExam)] : []),
  ];
}

/** Official material from the exam owners and publishers, linked, never copied. */
function materialsSection(activeExam: ExamType): PrimarySectionConfig {
  return {
    id: 'materials',
    label: 'Materials',
    icon: BookCopy,
    title: `${EXAM_LABELS[activeExam]} Materials`,
    description: 'Official sample questions and guides to download',
    items: [
      { href: '/materials', label: 'All materials', icon: BookCopy, sublabel: 'Every official resource in one list' },
      ...providersFor(activeExam).map(provider => ({
        href: `/materials?provider=${provider.id}`,
        label: provider.name,
        icon: FileDown,
        sublabel: provider.about,
        group: 'By publisher',
      })),
    ],
  };
}

/**
 * The IELTS mock tests in three groups: full test simulator, sectional tests
 * for each skill, and results. Mirrors the PTE mock menu layout.
 */
function ieltsMockItems(): SecondaryNavItem[] {
  return [
    {
      href: '/mocks',
      label: 'All mock tests',
      icon: Timer,
      sublabel: 'Every test, your progress and results',
    },
    {
      href: '/mocks?view=full',
      label: 'Full Mock Test',
      icon: ClipboardCheck,
      sublabel: 'All four skills with an overall band',
      badge: '3h',
      group: 'Full Mock Test',
    },
    {
      href: SPEAKING_MOCK_HREF,
      label: 'Speaking Test',
      icon: Mic,
      sublabel: 'Full speaking interview, evaluated by AI',
      group: 'Sectional Tests',
    },
    {
      href: WRITING_MOCK_HREF,
      label: 'Writing Test',
      icon: PenTool,
      sublabel: 'Task 1 & Task 2 with rubric feedback',
      group: 'Sectional Tests',
    },
    {
      href: READING_MOCK_HREF,
      label: 'Reading Test',
      icon: BookOpen,
      sublabel: 'Academic passages, timed and auto-graded',
      group: 'Sectional Tests',
    },
    {
      href: LISTENING_MOCK_HREF,
      label: 'Listening Test',
      icon: Headphones,
      sublabel: 'Full listening section, timed and auto-graded',
      group: 'Sectional Tests',
    },
  ];
}

/**
 * The PTE mock tests, in the two groups a learner chooses between: the whole
 * test, or one section of it. The mock centre (/mocks) heads the list.
 */
function pteMockItems(variant: PteExamVariant = 'academic'): SecondaryNavItem[] {
  const isCore = variant === 'core';
  return [
    {
      href: '/mocks',
      label: 'All mock tests',
      icon: Timer,
      sublabel: `Every ${isCore ? 'PTE Core' : 'PTE Academic'} test, your progress and results`,
    },
    ...PTE_MOCK_KINDS.map(meta => ({
      href: pteMockHref(meta.kind),
      label: meta.kind === 'full'
        ? (isCore ? 'PTE Core Full Mock' : 'Full Mock Test')
        : `${meta.shortLabel} Test`,
      icon: meta.icon,
      sublabel: isCore && meta.kind === 'full'
        ? 'All three parts, timed for PTE Core, scored 10-90'
        : meta.blurb,
      badge: meta.kind === 'full' ? '2h' : undefined,
      group: meta.kind === 'full' ? 'Full Mock Test' : 'Sectional Tests',
    })),
  ];
}

/**
 * A beginner course: the path first, then one heading per unit with its
 * lessons under it, the way Practice lists skills and their task types. Each
 * lesson shows whether it is done, open or still locked.
 */
function learnSection(progress: LearnProgress, course: LearnCourse): PrimarySectionConfig {
  const total = lessonCount(course);
  const done = course.units.reduce((sum, unit) => sum + unitDoneCount(progress, unit), 0);
  return {
    id: 'learn',
    label: 'Learn',
    icon: GraduationCap,
    title: course.title,
    description: course.tagline,
    items: [
      {
        href: '/learn',
        label: 'My Path',
        icon: Route,
        sublabel: `${progress.xp} XP · ${done} of ${total} lessons done`,
      },
      {
        href: '/learn/review',
        label: 'Review words',
        icon: RotateCcw,
        sublabel: reviewSublabel(progress, course),
      },
      ...course.units.flatMap(unit =>
        unit.lessons.map((lesson, i): SecondaryNavItem => {
          const state = lessonState(progress, unit, i, course.units);
          return {
            href: lessonHref(unit.id, lesson.id),
            label: lesson.title,
            icon: state === 'done' ? CheckCircle2 : state === 'locked' ? Lock : PlayCircle,
            sublabel: state === 'locked' ? `Locked · ${lockedReason(unit, i, course.units)}` : lesson.summary,
            badge: state === 'done' ? 'Done' : undefined,
            group: `Unit ${unit.number} · ${unit.title}`,
            groupHref: `/learn?unit=${unit.id}`,
          };
        }),
      ),
    ],
  };
}

function reviewSublabel(progress: LearnProgress, course: LearnCourse): string {
  const known = learnedWords(progress, course.units).length;
  if (known < 4) return 'Opens once you have learned a few words';
  const due = dueCount(progress, new Date(), course.units);
  return due > 0 ? `${due} of ${known} words due` : `All ${known} words fresh`;
}

/**
 * Whether a nav item points at the page you are currently on.
 *
 * Most items are a plain path match. The exceptions are items whose href
 * carries a query string, because several of them share one path:
 *
 *   /practice?skill=reading&type=x   — skill AND type must match, or every
 *                                      task type under a skill lights up at once
 *   /mocks?tab=reports               — tab must match; no tab means "catalog"
 */
export function isNavItemActive(
  item: SecondaryNavItem,
  pathname: string,
  searchParams: URLSearchParams,
): boolean {
  if (!item.href) return false;

  if (item.href.startsWith('/materials')) {
    if (pathname !== '/materials') return false;
    const itemProvider = item.href.includes('provider=') ? item.href.split('provider=')[1]?.split('&')[0] : null;
    return (itemProvider ?? null) === searchParams.get('provider');
  }

  if (item.href.startsWith('/tutorials')) {
    if (pathname !== '/tutorials') return false;
    const itemSkill = item.href.includes('skill=') ? item.href.split('skill=')[1]?.split('&')[0] : null;
    const currentSkill = searchParams.get('skill');
    if (!itemSkill) return !currentSkill;
    return itemSkill === currentSkill;
  }

  if (item.href.includes('view=')) {
    const itemView = item.href.split('view=')[1]?.split('&')[0];
    return pathname === item.href.split('?')[0] && searchParams.get('view') === itemView;
  }

  if (item.href.includes('skill=')) {
    const itemSkill = item.href.split('skill=')[1]?.split('&')[0];
    const itemType = item.href.split('type=')[1]?.split('&')[0] ?? null;
    const itemMock = item.href.split('mock=')[1]?.split('&')[0] ?? null;
    const currentSkill = searchParams.get('skill') || (pathname === '/practice' ? 'speaking' : null);
    return (
      pathname === '/practice' &&
      currentSkill === itemSkill &&
      itemType === searchParams.get('type') &&
      itemMock === searchParams.get('mock')
    );
  }

  if (item.href.includes('tab=')) {
    const itemTab = item.href.split('tab=')[1]?.split('&')[0];
    return pathname === item.href.split('?')[0] && (searchParams.get('tab') || 'catalog') === itemTab;
  }

  if (item.href === '/mocks') {
    return (
      pathname === '/mocks' &&
      (searchParams.get('tab') || 'catalog') === 'catalog' &&
      !searchParams.get('view')
    );
  }

  // Pairs of routes that mean the same place to a learner.
  if (item.href === '/home' || item.href === '/dashboard') {
    return pathname === '/home' || pathname === '/dashboard';
  }
  if (item.href === '/subscription' || item.href === '/account') {
    return pathname === '/subscription' || pathname === '/account';
  }

  return pathname === item.href;
}
