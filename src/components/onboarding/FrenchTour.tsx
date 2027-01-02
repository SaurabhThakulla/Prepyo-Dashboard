import React, { Fragment, useEffect, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import Danfe from '@/components/common/Danfe';
import { Button } from '@/components/ui/button';
import { useMockAttempts } from '@/lib/hooks/useResources';
import { playSfx } from '@/lib/learn/sfx';
import { FRENCH_LEVEL_CHECK_ID } from '@/lib/types';
import { clearFrenchTour, FRENCH_TOUR, hasFeather, LessonNews, onFrenchTourStart, onLessonNews, PendingTour, pendingFrenchTour, saveFrenchTour } from './tourSteps';

const MARGIN = 16;
/** Room round the lit part. */
const PAD = 8;

/** The sticky top bar, at its taller (computer) size. */
const TOP_BAR = 64;
/** How high Danfe is, feet to crest. */
const BIRD = 80;
/** Between him and his bubble. */
const GAP = 12;
/** How long a page may take to show its part before Danfe speaks without it. */
const PATIENCE_MS = 8000;
/** How long he stays after a task is done, so the feather and the change are seen. */
const LINGER_MS = 2000;
/** Still in the middle of something: a list or a result is open, or today's words are being learned. */
const BUSY = '[data-radix-popper-content-wrapper], [role="dialog"][data-state="open"]:not(.tour-perch), [data-tour="daily-vocab"] [aria-label="Stop"]';
const LEVEL_CHECK = '/diagnostic';
const SPARKS = 32;
const STOPS = FRENCH_TOUR.flatMap((step, i) => (hasFeather(step) ? [i] : []));

/** What he says while he watches a lesson. */
const CHEERS = ['Bravo!', 'Très bien !', 'Super !', 'Parfait !'];
const COMFORT = 'No problem! It comes back at the end, so you can try again.';

/** The first match that is really on screen: phone and desktop each hide the other's controls. */
const findVisible = (selector: string) =>
  [...document.querySelectorAll<HTMLElement>(selector)].find(el => el.getClientRects().length > 0) ?? null;

/** Where `el` is, down to the foot of `until`. */
const boxOf = (el: HTMLElement | null, until?: string) => {
  const box = el?.getBoundingClientRect();
  const foot = until && findVisible(until)?.getBoundingClientRect().bottom;
  return box && foot ? new DOMRect(box.left, box.top, box.width, foot - box.top) : box;
};

/** The bubble's small links. */
const LINK = 'min-h-8 text-xs font-bold text-muted-foreground underline-offset-2 hover:underline dark:text-slate-200';

/** The menu tab at `target`, if it opens a panel and that panel is now open (or closed). */
const menuTab = (target: string, open: boolean) => findVisible(target)?.closest<HTMLElement>(`[aria-expanded="${open}"]`);

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

const stillness = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

const Feather = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 32 32" aria-hidden className={className}>
    <path d="M27 4C15 3 6 10 6 20c0 2 .4 4 1 5 9 1 19-6 20-21Z" fill="currentColor" />
    <path d="M4 29 21 11M10 22l1-7M14 18l8-1" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Words that pop in one after another, as he says them. */
const Spoken = ({ text, from = 0 }: { text: string; from?: number }) => (
  <>
    {text.split(' ').map((word, i) => (
      <Fragment key={i}>
        <span className="tour-word" style={{ animationDelay: `${(from + i) * 32}ms` }}>{word}</span>{' '}
      </Fragment>
    ))}
  </>
);

/** Starts when onboarding (or "App tour") asks for it, for the learner who asked. */
export default function FrenchTour({ userId }: { userId: string }) {
  const [tour, setTour] = useState<PendingTour | null>(() => pendingFrenchTour(userId));
  useEffect(() => onFrenchTourStart(next => next.userId === userId && setTour(next)), [userId]);
  if (!tour) return null;
  return (
    <Tour
      tour={tour}
      onEnd={() => {
        clearFrenchTour();
        setTour(null);
      }}
    />
  );
}

/**
 * A feather hunt: Danfe flies from stop to stop and the learner earns a golden
 * feather at each by doing its small task. He, his blur and the light are moved by one frame loop straight
 * on the elements, so they glide between steps and no frame renders React.
 */
function Tour({ tour, onEnd }: { tour: PendingTour; onEnd: () => void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [index, setIndex] = useState(tour.step ?? 0);
  /** He has landed, so his bubble is open. */
  const [landed, setLanded] = useState(false);
  /** The page never showed this step's part, so there is nothing to tap and a button stands in. */
  const [missing, setMissing] = useState(false);
  /** The stops whose feather is taken; a skipped one keeps its own. */
  const [found, setFound] = useState<number[]>(tour.found ?? []);
  /** The task here is done, and he is about to fly on. */
  const [leaving, setLeaving] = useState(false);
  const [lesson, setLesson] = useState(tour.lesson);
  /** What last happened in the lesson he watches, and how many things have. */
  const [news, setNews] = useState<{ kind: LessonNews; count: number } | null>(null);

  const perch = useRef<HTMLDivElement>(null);
  const bird = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  const ghosts = useRef<(HTMLDivElement | null)[]>([]);
  const light = useRef<HTMLDivElement>(null);
  /** Takes every tap meant for the page, except through the hole a live part gets. */
  const shield = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLSpanElement | null)[]>([]);
  const sparks = useRef<(HTMLSpanElement | null)[]>([]);
  const nextSpark = useRef(0);
  const bar = useRef<HTMLSpanElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  // Where his feet and the light are now; he comes in from beyond the left edge.
  const at = useRef({ x: -120, y: window.innerHeight * 0.45, vx: 0, vy: 0 });
  const lit = useRef({ top: window.innerHeight / 2, left: 0, width: 0, height: 0 });

  // A reload goes on from here.
  useEffect(() => saveFrenchTour({ ...tour, step: index, found, lesson }), [tour, index, found, lesson]);

  // The level check is free once: it is offered at the end until it is taken.
  const { data: mocks } = useMockAttempts();
  const canCheck = Boolean(mocks) && !mocks!.attempts.some(attempt => attempt.mockId === FRENCH_LEVEL_CHECK_ID);
  const checkNext = tour.then === LEVEL_CHECK;

  const step = FRENCH_TOUR[index];
  const last = index === FRENCH_TOUR.length - 1;
  const watching = Boolean(step.lesson);
  const address = watching ? lesson! : step.path!;
  const path = address.split('?')[0];
  const waiting = hasFeather(step) && !found.includes(index);
  /** To the step beside this one; a lesson or task is passed over while none has been opened. */
  const move = (by: 1 | -1, opened = lesson) => {
    const watched = FRENCH_TOUR[index + by].lesson;
    setIndex(watched && !opened?.startsWith(watched) ? index + 2 * by : index + by);
  };
  const body = last && found.length < STOPS.length
    ? `You found ${found.length} of ${STOPS.length} golden feathers. To look for the rest, open your profile and choose “App tour”.`
    : step.body;

  const spark = (x: number, y: number, dx: number, dy: number, size = 1, duration = 650) => {
    const el = sparks.current[nextSpark.current++ % SPARKS];
    el?.animate?.(
      [
        { opacity: 1, transform: `translate(${x}px, ${y}px) scale(${size})` },
        { opacity: 0, transform: `translate(${x + dx}px, ${y + dy}px) rotate(200deg) scale(.2)` },
      ],
      { duration, easing: 'cubic-bezier(.15,.7,.4,1)' },
    );
  };
  const burst = (x: number, y: number, count: number, reach: number, duration?: number) => {
    if (stillness()) return;
    for (let i = 0; i < count; i++) {
      const turn = (i / count) * 2 * Math.PI;
      const far = reach * (0.6 + Math.random() * 0.4);
      spark(x, y, Math.cos(turn) * far, Math.sin(turn) * far, 1 + Math.random(), duration);
    }
  };

  /** A tap that does nothing: what to tap shakes to say "here". */
  const shake = () => {
    if (stillness()) return;
    light.current?.animate?.([0, -9, 9, -6, 6, 0].map(x => ({ translate: `${x}px` })), 380);
  };

  const earn = useRef(() => {});
  const enter = useRef((_href: string) => {});
  const inLesson = useRef(false);
  useEffect(() => {
    if (pathname === path) {
      inLesson.current = watching;
    } else if (watching && inLesson.current) {
      // The learner left it: on to the next step's page, without what the link asked for.
      inLesson.current = false;
      navigate(FRENCH_TOUR[index + 1].path!, { replace: true });
      move(1);
    } else {
      inLesson.current = false;
      navigate(address);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, path, watching, navigate]);

  // While he watches a lesson, it is all the learner's, and he cheers.
  useEffect(() => {
    if (!watching) return;
    document.documentElement.toggleAttribute('data-tour-watching', true);
    const stop = onLessonNews(kind => {
      setNews(last => ({ kind, count: (last?.count ?? 0) + 1 }));
      if (kind !== 'done') return;
      earn.current();
      setLeaving(true);
    });
    return () => {
      stop();
      setNews(null);
      document.documentElement.removeAttribute('data-tour-watching');
    };
  }, [watching]);

  useEffect(() => {
    // Lists opened from a lit part must come out above the dark (globals.css).
    document.documentElement.toggleAttribute('data-touring', true);
    return () => document.documentElement.removeAttribute('data-touring');
  }, []);

  // The page is out of reach, for the keyboard too, except while its lit part is there to try.
  const live = watching || (Boolean(step.live) && landed);
  useEffect(() => {
    const root = document.getElementById('root');
    root?.toggleAttribute('inert', !live);
    if (landed && !watching && (!document.activeElement || document.activeElement === document.body)) nextButton.current?.focus({ preventScroll: true });
    const noScroll = (event: WheelEvent) => event.preventDefault();
    const dark = shield.current;
    dark?.addEventListener('wheel', noScroll, { passive: false });
    // Links would leave the tour half way; the one that is the task opens the next step. A part with a reply does not open now, as a mock would start its clock.
    const stay = (event: MouseEvent) => {
      const held = (event.target as Element).closest?.(step.reply ? `a[href], ${step.live}` : 'a[href]');
      if (!held) return;
      event.preventDefault();
      event.stopPropagation();
      const task = held.matches(step.live!);
      if (task && held.matches('a')) enter.current(held.getAttribute('href')!);
      else if (!task || !waiting) shake();
    };
    if (live && !watching) window.addEventListener('click', stay, true);
    return () => {
      root?.removeAttribute('inert');
      dark?.removeEventListener('wheel', noScroll);
      window.removeEventListener('click', stay, true);
    };
  }, [live, landed, watching, step, waiting]);

  // One step: fly to its part, light it, and speak once there. Pages load in pieces, so the part is looked up every frame.
  useEffect(() => {
    setLanded(false);
    setMissing(false);
    if (pathname !== path) return;
    const still = stillness();
    const me = at.current;
    const trail: { x: number; y: number }[] = [];
    const began = performance.now();
    let before = began;
    let frame = 0;
    let restingTop: number | null = null;
    let down = false;
    let lost = false;
    // Once the learner tries a live part they may scroll it, as long as it stays on screen.
    let trying = false;
    const tries = () => { trying = down && Boolean(step.live); };
    const signs = ['wheel', 'touchstart', 'pointerdown'] as const;
    signs.forEach(sign => window.addEventListener(sign, tries, { passive: true }));
    let goal = { x: me.x, y: me.y };
    if (!still) {
      // He takes off in a swoop, left and right in turn, and rolls over on the way to a menu and to the end.
      me.vx += (index % 2 ? 1 : -1) * Math.min(window.innerWidth * 3.5, 3000);
      me.vy -= 900;
      if (step.menu || last) {
        bird.current?.animate?.([{ transform: 'rotate(0)' }, { transform: `rotate(${index % 2 ? 360 : -360}deg)` }], { duration: 620, easing: 'ease-in-out' });
      }
    }

    const fly = (now: number) => {
      const dt = Math.min(Math.max(now - before, 0) / 1000, 1 / 30);
      before = now;
      const { innerWidth, innerHeight } = window;

      let rect: DOMRect | undefined;
      if (step.target) {
        // On a computer, Practice and Mock open a panel: once the learner has opened it, light that.
        const el = (step.menu && document.getElementById('top-nav-panel')) || findVisible(step.target);
        // Scroll again whenever it has moved: what loads above it pushes it away.
        const place = boxOf(el, step.until);
        if (place && (place.bottom < 160 || place.top > innerHeight - 160)) trying = false;
        if (el && place && !step.menu && !trying && place.top !== restingTop) {
          el.style.scrollMarginTop = '5rem'; // clear of the sticky top bar
          // To the top, which leaves the room under it for Danfe.
          el.scrollIntoView({ behavior: 'instant', block: 'start' });
          restingTop = el.getBoundingClientRect().top;
        }
        rect = boxOf(el, step.until);
      }
      const ready = Boolean(rect) || !step.target || now - began > PATIENCE_MS;

      // He and the bubble at his side go under the lit part, above it when there is no room, and over its foot when neither fits.
      const height = perch.current?.offsetHeight ?? 0;
      const half = (perch.current?.offsetWidth ?? 0) / 2;
      const wide = 2 * half + GAP + (bubble.current?.offsetWidth ?? 0);
      const tall = Math.max(height, GAP + (bubble.current?.offsetHeight ?? 0));
      if (ready) {
        const lowest = Math.max(MARGIN, innerHeight - tall - MARGIN);
        const below = rect ? rect.bottom + PAD + 12 : 0;
        const above = rect ? rect.top - PAD - tall - 12 : 0;
        const top = !rect
          ? (innerHeight - tall) / 2
          : clamp(below <= lowest ? below : above >= TOP_BAR ? above : lowest, MARGIN, lowest);
        const middle = rect ? rect.left + rect.width / 2 : innerWidth / 2;
        const left = clamp(middle - wide / 2, MARGIN, Math.max(MARGIN, innerWidth - wide - MARGIN));
        // Over the footer of a lesson or task, at the foot of a lesson's card.
        const card = watching && document.querySelector('main[data-lesson-keys]')?.getBoundingClientRect();
        const foot = watching && findVisible('footer[data-lesson-keys], [data-tour-foot]')?.getBoundingClientRect();
        goal = watching ? { x: (card ? card.left : MARGIN) + half + 8, y: (foot && foot.top > innerHeight / 2 ? foot.top : innerHeight) - 8 } : { x: left + half, y: top + tall };
      }

      // A spring carries him; until the page is ready he hovers where he is.
      if (still) {
        Object.assign(me, goal, { vx: 0, vy: 0 });
      } else {
        me.vx += ((goal.x - me.x) * 75 - me.vx * 13) * dt;
        me.vy += ((goal.y - me.y) * 75 - me.vy * 13) * dt;
        me.x += me.vx * dt;
        me.y += me.vy * dt;
      }
      const speed = Math.hypot(me.vx, me.vy);

      if (!down && ready && (still || (now - began > 350 && speed < 60 && Math.hypot(goal.x - me.x, goal.y - me.y) < 8))) {
        down = true;
        setLanded(true);
        lost = Boolean(step.target) && !rect;
        setMissing(lost);
        if (!still) {
          bird.current?.animate?.(
            [{ scale: '1 1' }, { scale: '1.18 .8' }, { scale: '.93 1.08' }, { scale: '1 1' }],
            { duration: 420, easing: 'ease-out' },
          );
        }
      }

      // A slow page showed its part after all.
      if (lost && rect) {
        lost = false;
        setMissing(false);
      }

      if (perch.current) {
        perch.current.style.transform = `translate(${me.x - half}px, ${me.y - height}px)`;
        perch.current.toggleAttribute('data-fly', !down);
      }
      // Head first and blurred along the way he is going, with fading copies of him behind.
      const dive = clamp(me.vx / 26, -62, 62);
      const fast = speed > 220;
      if (bird.current) {
        bird.current.style.rotate = `${dive}deg`;
        bird.current.style.filter = fast ? 'url(#tour-blur)' : '';
      }
      blur.current?.setAttribute('stdDeviation', `${Math.min(6, Math.abs(me.vx) / 260)} ${Math.min(6, Math.abs(me.vy) / 260)}`);
      trail.unshift({ x: me.x, y: me.y });
      trail.length = Math.min(trail.length, 12);
      ghosts.current.forEach((ghost, i) => {
        if (!ghost) return;
        const past = trail[Math.min((i + 1) * 3, trail.length - 1)];
        ghost.style.opacity = fast ? String(0.42 - i * 0.13) : '0';
        ghost.style.transform = `translate(${past.x - ghost.offsetWidth / 2}px, ${past.y - BIRD}px) rotate(${dive}deg)`;
      });
      if (speed > 420 && Math.random() < 0.5) {
        spark(me.x + (Math.random() - 0.5) * 40, me.y - Math.random() * 80, -me.vx * 0.05, 30 + Math.random() * 30, 0.9);
      }

      // The light travels with him: it opens over the part, and closes on him when there is none.
      const beam = rect
        ? { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + 2 * PAD, height: rect.height + 2 * PAD }
        : { top: me.y - BIRD / 2, left: me.x, width: 0, height: 0 };
      // A part scrolled under the top bar is lit from the bar down, which keeps its feather in sight.
      const hidden = rect && !step.menu ? Math.max(0, TOP_BAR - beam.top) : 0;
      beam.top += hidden;
      beam.height -= hidden;
      const pull = still ? 1 : 1 - Math.exp(-dt * 9);
      for (const side of ['top', 'left', 'width', 'height'] as const) {
        const gap = beam[side] - lit.current[side];
        lit.current[side] = Math.abs(gap) < 0.5 ? beam[side] : lit.current[side] + gap * pull;
        if (light.current) light.current.style[side] = `${lit.current[side]}px`;
      }
      light.current?.toggleAttribute('data-on', Boolean(rect));
      if (shield.current) {
        const { top, left, width, height } = lit.current;
        const [right, bottom] = [left + width, top + height];
        shield.current.style.clipPath = step.live && down && rect
          ? `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}px ${top}px, ${left}px ${bottom}px, ${right}px ${bottom}px, ${right}px ${top}px, ${left}px ${top}px)`
          : 'none';
      }

      frame = requestAnimationFrame(fly);
    };
    frame = requestAnimationFrame(fly);
    return () => {
      cancelAnimationFrame(frame);
      signs.forEach(sign => window.removeEventListener(sign, tries));
      if (step.menu) menuTab(step.target!, true)?.click();
    };
  }, [step, index, last, pathname, path, watching]);

  useEffect(() => {
    if (!landed || !last) return;
    playSfx('done');
    burst(at.current.x, at.current.y - BIRD / 2, SPARKS, Math.min(window.innerWidth, 900) / 2, 1500);
  }, [landed, last]);

  const finish = (to?: string) => {
    onEnd();
    if (to) navigate(to);
  };

  const collect = () => {
    if (found.includes(index)) return;
    setFound([...found, index]);
    playSfx('pop');
    const { top, left, width, height } = light.current?.querySelector('.tour-feather')?.getBoundingClientRect() ?? lit.current;
    const from = watching ? { x: at.current.x, y: at.current.y - 40 } : { x: left + width / 2, y: top + height / 2 };
    burst(from.x, from.y, 12, 90);
    const slot = slots.current[STOPS.indexOf(index)]?.getBoundingClientRect();
    if (!slot || stillness()) return;
    const to = { x: slot.left + slot.width / 2, y: slot.top + slot.height / 2 };
    const place = (x: number, y: number, more: string) => `translate(${x - 20}px, ${y - 20}px) ${more}`;
    flyer.current?.animate?.(
      [
        { opacity: 1, transform: place(from.x, from.y, 'scale(1)') },
        { opacity: 1, transform: place((from.x + to.x) / 2, Math.min(from.y, to.y) + Math.abs(from.y - to.y) * 0.3, 'rotate(300deg) scale(1.5)'), offset: 0.45 },
        { opacity: 1, transform: place(to.x, to.y, 'rotate(720deg) scale(.45)') },
      ],
      { duration: 700, easing: 'cubic-bezier(.45,.05,.4,1)' },
    );
  };

  const next = () => {
    if (last) return finish(tour.then);
    const closed = step.menu && menuTab(step.target!, false);
    if (closed) return closed.click(); // the first tap opens the menu, the second goes in
    if (waiting) collect();
    if (waiting && step.reply && canCheck && landed) return setLeaving(true);
    const opens = findVisible(step.target ?? 'none')?.dataset.lesson;
    if (opens) setLesson(opens);
    move(1, opens ?? lesson);
  };
  enter.current = href => {
    collect();
    setLesson(href);
    move(1, href);
  };

  const go = useRef(() => {});
  go.current = () => move(1);

  // A live part: doing its task earns the feather on the spot.
  earn.current = collect;
  const trying = live && !watching && waiting;
  useEffect(() => {
    if (!trying) return;
    const done = (event: MouseEvent) => {
      const hit = (event.target as Element).closest?.(step.live!);
      if (!hit || hit.matches('a')) return; // a link opens the next step instead
      earn.current();
      setLeaving(true);
    };
    window.addEventListener('click', done, true);
    return () => window.removeEventListener('click', done, true);
  }, [trying, step]);

  // Then he flies on by himself; a tap or a scroll gives the learner longer, moving the mouse does not.
  useEffect(() => {
    if (!leaving) return;
    const linger = step.linger ?? LINGER_MS;
    let timer = 0;
    let filling: Animation | undefined;
    const wait = () => {
      window.clearTimeout(timer);
      filling?.cancel();
      if (document.querySelector(BUSY)) {
        timer = window.setTimeout(wait, 300);
        return;
      }
      filling = bar.current?.animate?.([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: linger, fill: 'forwards' });
      timer = window.setTimeout(() => (document.querySelector(BUSY) ? wait() : go.current()), linger);
    };
    wait();
    const signs = ['pointerdown', 'touchmove', 'wheel', 'keydown'] as const;
    signs.forEach(sign => window.addEventListener(sign, wait, { passive: true, capture: true }));
    return () => {
      window.clearTimeout(timer);
      signs.forEach(sign => window.removeEventListener(sign, wait, { capture: true }));
    };
  }, [leaving, index, step]);
  useEffect(() => () => setLeaving(false), [index]);

  return (
    <DialogPrimitive.Root open modal={false} onOpenChange={open => !open && finish()}>
      <DialogPrimitive.Portal>
        <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
          <div ref={shield} aria-hidden className={`absolute inset-0 touch-none ${watching ? 'hidden' : 'pointer-events-auto'}`} onClick={leaving ? () => move(1) : shake} />
          <div
            ref={light}
            aria-hidden
            data-testid="tour-light"
            onClick={next}
            className={`tour-light absolute rounded-2xl ${watching ? 'hidden' : ''} ${landed && !step.live ? 'pointer-events-auto' : ''} cursor-pointer`}
            data-dim={landed || undefined}
          >
            {waiting && landed && (
              <span
                data-testid="tour-feather"
                className={`tour-feather pointer-events-none absolute -right-2 text-amber-400 ${step.menu ? 'top-1/2 -mt-5 h-10 w-10' : '-top-7 h-12 w-12'}`}
              ><Feather className="h-full w-full" /></span>
            )}
          </div>

          {/* The feathers found so far: at the top on a phone, in the corner on a computer, clear of the menus. */}
          <div aria-hidden className={`pointer-events-none absolute left-1/2 top-3 flex ${watching && waiting ? 'opacity-0' : ''} -translate-x-1/2 items-center gap-1 rounded-full bg-slate-900 px-3 py-2 shadow-xl ring-1 ring-amber-300/50 lg:bottom-5 lg:left-5 lg:top-auto lg:translate-x-0`}>
            {STOPS.map((stop, i) => (
              <span key={stop} ref={el => { slots.current[i] = el; }} className={`tour-slot h-[18px] w-[18px] ${found.includes(stop) ? 'text-amber-400' : 'text-slate-600'}`} data-found={found.includes(stop) || undefined}>
                <Feather className="h-full w-full" />
              </span>
            ))}
          </div>

          {Array.from({ length: SPARKS }, (_, i) => (
            <span key={i} ref={el => { sparks.current[i] = el; }} aria-hidden className={`pointer-events-none absolute left-0 top-0 h-2 w-2 opacity-0 ${['rounded-full bg-amber-300', 'rounded-sm bg-sky-300', 'rounded-full bg-emerald-300', 'rounded-sm bg-orange-400'][i % 4]}`} />
          ))}
          {[0, 1, 2].map(i => (
            <div key={i} ref={el => { ghosts.current[i] = el; }} aria-hidden className="tour-flying pointer-events-none absolute left-0 top-0 opacity-0 blur-[2px]">
              <Danfe className="h-20 w-[54px]" />
            </div>
          ))}
          <div ref={flyer} aria-hidden className="pointer-events-none absolute left-0 top-0 h-10 w-10 text-amber-400 opacity-0 drop-shadow-[0_0_10px_rgba(251,191,36,0.9)]">
            <Feather className="h-full w-full" />
          </div>
          <svg aria-hidden className="absolute h-0 w-0">
            <filter id="tour-blur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur ref={blur} stdDeviation="0 0" /></filter>
          </svg>
        </div>

        <DialogPrimitive.Content
          ref={perch}
          // A tap beside him must not end the tour; the ✕ and Escape do.
          onInteractOutside={event => event.preventDefault()}
          onOpenAutoFocus={event => {
            event.preventDefault();
            nextButton.current?.focus({ preventScroll: true });
          }}
          className={`tour-perch pointer-events-none fixed left-0 top-0 z-[71] text-foreground outline-none w-[54px]`}
          style={{ transform: 'translate(-200vw, 0)' }}
        >
          {/* Small, at his side, so that the page stays in view. */}
          <div
            ref={bubble}
            className="tour-bubble absolute bottom-3 left-full ml-3 w-max max-w-[min(20rem,calc(100vw-6.5rem))] rounded-2xl bg-card px-3.5 py-2 shadow-xl ring-1 ring-border dark:!bg-slate-700"
            data-open={landed || undefined}
          >
            <span aria-hidden className="absolute -left-1.5 bottom-6 h-3 w-3 rotate-45 bg-card dark:!bg-slate-700" />
            {watching ? (
              <>
                <DialogPrimitive.Title className="sr-only">{step.title}</DialogPrimitive.Title>
                <DialogPrimitive.Description asChild>
                  <p role="status" className="text-sm font-semibold leading-snug">
                    <Spoken key={news?.count ?? 0} text={!news ? body : news.kind === 'done' ? step.reply ?? 'You did it! Here is your feather.' : news.kind === 'wrong' ? COMFORT : CHEERS[news.count % CHEERS.length]} />
                  </p>
                </DialogPrimitive.Description>
                <button type="button" onClick={() => move(1)} className={LINK}>{!waiting ? 'Fly on' : step.lesson === '/learn/' ? 'Skip this level' : 'Skip this task'}</button>
              </>
            ) : (
              <>
                <div key={`${index}-${landed}`} className="max-h-[40dvh] space-y-0.5 overflow-y-auto">
                  <DialogPrimitive.Title className="pr-7 text-sm font-bold leading-snug"><Spoken text={step.title} /></DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-sm leading-snug text-muted-foreground dark:text-slate-200">
                    <Spoken text={body} from={step.title.split(' ').length} />
                  </DialogPrimitive.Description>
                  {waiting && !missing && <p className="text-sm font-bold text-amber-700 dark:text-amber-300">{step.task ?? 'Tap the glowing part'}</p>}
                </div>
                <p role="status" className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{leaving && (step.reply ?? 'You got the feather! Off we go…')}</p>
                {leaving && (
                  <span aria-hidden className="mt-1.5 block h-1.5 w-32 overflow-hidden rounded-full bg-muted">
                    <span ref={bar} className="block h-full origin-left scale-x-0 rounded-full bg-amber-400" />
                  </span>
                )}
                <button
                  type="button"
                  aria-label="End the tour"
                  onClick={() => finish()}
                  className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
                {last && canCheck && !checkNext && (
                  <Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => finish(LEVEL_CHECK)}>Start the level check</Button>
                )}
                <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                  {waiting && <button type="button" onClick={() => move(1)} className={LINK}>Skip</button>}
                  {index > 0 && <button type="button" onClick={() => move(-1)} className={LINK}>Back</button>}
                  <span className="text-xs tabular-nums text-muted-foreground dark:text-slate-200">
                    <span className="sr-only">Step </span>{index + 1} of {FRENCH_TOUR.length}
                  </span>
                  {/* Where there is something to do, the learner does it; this stays for the keyboard and screen readers only. */}
                  <Button ref={nextButton} size="sm" className={!missing && (step.menu || waiting || leaving) ? 'sr-only' : 'my-1 ml-auto'} onClick={next}>
                    {index === 0 ? "Let's go" : last ? (checkNext ? 'Start the level check' : 'Start studying') : waiting ? 'Collect' : 'Next'}
                  </Button>
                </div>
              </>
            )}
          </div>
          <div ref={bird} className="tour-flying h-20 w-[54px]">
            <Danfe
              className="h-20 w-[54px]"
              hello={landed && index === 0}
              talking={landed && !last && !watching}
              happy={landed && (last || (news !== null && news.kind !== 'wrong'))}
              cue={`${index}-${news?.count ?? 0}`}
            />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
