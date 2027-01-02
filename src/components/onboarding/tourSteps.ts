/** The guided tour a TCF/TEF learner gets right after onboarding (FrenchTour.tsx). */
export interface TourStep {
  /** A watched step has none: it is the lesson or task the learner opened on the step before. */
  path?: string;
  /** The learner does a real lesson or task here while Danfe watches; finishing it earns the feather. This is how its address starts. */
  lesson?: '/learn/' | '/practice?';
  /** What to light up, as a CSS selector; without it, or when it is not on screen, Danfe stands in the middle. */
  target?: string;
  /** The lit part goes on down to the foot of this one. */
  until?: string;
  /** The target is a menu tab: its panel, if it has one, is lit once the learner opens it. */
  menu?: boolean;
  /** The lit part works, and a click on this selector is the task that earns its feather (a link opens the step after it); without it, a tap on the lit part is. */
  live?: string;
  /** How long he stays after the task, when there is something to read (ms). */
  linger?: number;
  /** The task, in a few words. */
  task?: string;
  /** What Danfe answers to the task, when the part does not open now. */
  reply?: string;
  title: string;
  body: string;
}

export const FRENCH_TOUR: TourStep[] = [
  {
    path: '/dashboard',
    title: 'Bienvenue! Will you help me?',
    body: 'I am Danfe, and I lost my golden feathers all over Prepyo. Let us find them! It takes a few minutes.',
  },
  {
    path: '/dashboard',
    target: '[data-tour="french-switch"]',
    live: '[role="menuitem"], [role="menuitemradio"], [role="option"]',
    task: 'Open a list and pick yours',
    title: 'Your test and your level',
    body: 'Prepyo follows what you pick here: TCF or TEF Canada, and your level. Change it whenever you move up.',
  },
  {
    path: '/dashboard',
    target: '[data-tour="daily-vocab"]',
    live: '[data-tour="daily-vocab"] button',
    task: 'Turn over a card',
    linger: 5000,
    title: 'New words every day',
    body: 'Tap a card to hear the word and see its meaning. Words you forget come back the next day.',
  },
  {
    path: '/dashboard',
    target: '[data-tour="french-level"]',
    task: 'Tap the level check',
    reply: 'Good choice! We will do this after the tour.',
    linger: 3500,
    title: 'Find out your level',
    body: 'The free level check covers all four skills and estimates your NCLC, the scale Canada uses. You can take it once.',
  },
  {
    path: '/dashboard',
    target: '[data-tour="nav-learn"]',
    menu: true,
    title: 'I see one on Learn!',
    body: 'Your French lessons live here in the menu. Tap it and we fly in.',
  },
  {
    path: '/learn',
    target: '#learn-up-next',
    task: 'Tap the glowing level',
    title: 'Learn: lessons from the start',
    body: 'Follow the path one short lesson at a time. Your next level glows here. Play it, and I will watch!',
  },
  {
    lesson: '/learn/',
    title: 'Your first level',
    body: 'I am watching. Take your time!',
    linger: 5000,
  },
  {
    path: '/learn',
    target: '[data-tour="nav-practice"]',
    menu: true,
    title: 'Now to Practice',
    body: 'Every skill and task type is in here. Tap it and follow me.',
  },
  {
    path: '/practice/tasks',
    target: '[role="tablist"][aria-label="Skill"]',
    until: '[role="tabpanel"]',
    live: '[role="tabpanel"] li a',
    task: 'Tap a task',
    title: 'Practice: one task at a time',
    body: 'Pick a skill and open a task. Reading is a quick one to start with. AI marks your writing and speaking.',
  },
  {
    lesson: '/practice?',
    title: 'Your first task',
    body: 'Pick one, answer a question, then press Submit.',
    reply: 'Well done! Here is your feather. Look at your result, then we fly on.',
    linger: 8000,
  },
  {
    path: '/practice/tasks',
    target: '[data-tour="nav-mock"], [data-tour="nav-mocks"]',
    menu: true,
    title: 'Ready for a full test?',
    body: 'Mock tests and your results are here in the menu. Tap to look.',
  },
  {
    path: '/mocks',
    target: '[role="tablist"][aria-label="Level"]',
    until: '[role="tablist"][aria-label="Level"] ~ :last-child',
    live: '[role="tablist"][aria-label="Level"] ~ ul > li',
    task: 'Tap a mock you like',
    reply: 'Good pick! Its clock starts right away, so we sit it after the tour.',
    linger: 5000,
    title: 'Mocks: the real exam',
    body: 'Full tests or one skill, in the order and timing of the exam. Look through the levels and the mocks.',
  },
  {
    path: '/mocks',
    target: '[data-tour="nav-home"]',
    menu: true,
    title: 'Fly back Home',
    body: 'Tap here any time to come back to your home page.',
  },
  {
    path: '/dashboard',
    target: '[data-tour="plan"]',
    task: 'Tap your plan',
    title: 'Your plan',
    body: 'See what your plan includes and how much you have left.',
  },
  {
    path: '/dashboard',
    title: 'You are ready. Bonne chance!',
    body: 'You found every golden feather! To play again, open your profile and choose “App tour”.',
  },
];

/** The steps with something to do. */
export const hasFeather = (step: TourStep) => Boolean(step.target || step.lesson);

const KEY = 'prepyo.french.tour';
const START_EVENT = 'prepyo:french-tour';

/** A tour not finished yet: whose it is, and where it ends. */
export interface PendingTour {
  userId: string;
  then: string;
  /** The step he is on, and the steps whose feather is taken. */
  step?: number;
  found?: number[];
  /** The lesson or task he watches, once the learner has opened it. */
  lesson?: string;
}

// Kept in storage, so a reload in the middle does not lose the tour.
export function saveFrenchTour(tour: PendingTour) {
  try {
    localStorage.setItem(KEY, JSON.stringify(tour));
  } catch {
    // No storage: the tour still runs, it only cannot survive a reload.
  }
}

export function startFrenchTour(tour: PendingTour) {
  saveFrenchTour(tour);
  window.dispatchEvent(new CustomEvent(START_EVENT, { detail: tour }));
}

export function pendingFrenchTour(userId: string): PendingTour | null {
  try {
    const tour = JSON.parse(localStorage.getItem(KEY) ?? 'null') as PendingTour | null;
    if (tour?.userId !== userId || typeof tour.then !== 'string') return null;
    // The steps may have changed since it was saved.
    const lesson = typeof tour.lesson === 'string' ? tour.lesson : undefined;
    const step = FRENCH_TOUR[tour.step ?? 0];
    return {
      userId,
      then: tour.then,
      step: step && (!step.lesson || lesson?.startsWith(step.lesson)) ? tour.step : 0,
      found: Array.isArray(tour.found) ? tour.found.filter(i => FRENCH_TOUR[i] && hasFeather(FRENCH_TOUR[i])) : [],
      lesson,
    };
  } catch {
    return null;
  }
}

export function clearFrenchTour() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

export function onFrenchTourStart(listener: (tour: PendingTour) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<PendingTour>).detail);
  window.addEventListener(START_EVENT, handle);
  return () => window.removeEventListener(START_EVENT, handle);
}

/** What happens in a Learn lesson or a practice task, for Danfe to react to. */
export type LessonNews = 'right' | 'wrong' | 'done';
const LESSON_EVENT = 'prepyo:lesson-news';

export const tellLessonNews = (news: LessonNews) => void window.dispatchEvent(new CustomEvent(LESSON_EVENT, { detail: news }));

export function onLessonNews(listener: (news: LessonNews) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<LessonNews>).detail);
  window.addEventListener(LESSON_EVENT, handle);
  return () => window.removeEventListener(LESSON_EVENT, handle);
}
