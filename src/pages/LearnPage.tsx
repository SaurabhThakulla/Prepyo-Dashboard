import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Music, Star, Trophy, VolumeX } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import FrenchVerbTable from '@/components/learn/FrenchVerbTable';
import { lessonHref, type Unit } from '@/data/learnKorean';
import { useLearnProgress } from '@/lib/hooks/useLearnProgress';
import { useLearnCourse } from '@/lib/learn/course';
import { CLOUD_BANK, cloudImage, groundOf, type Hour, type Layout, layoutFor, LAYOUTS, lengthFor, levelHeight, roadAt, SCENE_HOUR, sceneImage } from '@/lib/learn/world';
import { chapterPlace, UNIT_STORY } from '@/data/learnStory';
import Danfe from '@/components/common/Danfe';
import { lessonStars, levelNumber, lessonState, nextLesson, unitDoneCount } from '@/lib/learn/progress';

/** Each unit's colour as hex, for the glossy level spheres (the same as the app's UNIT_COLORS). */
const UNIT_HEX: Record<string, string> = {
  hangul: '#0ea5e9', basic: '#8b5cf6', 'eps-vocab': '#f59e0b', grammar: '#4f46e5', 'daily-life': '#10b981',
  construction: '#eab308', farming: '#84cc16', fishery: '#06b6d4', 'eps-topik': '#f43f5e', hiragana: '#0ea5e9',
  katakana: '#06b6d4', 'jp-basic': '#8b5cf6', 'jp-grammar': '#4f46e5', 'jp-numbers': '#f59e0b', 'jp-daily': '#10b981',
  'jp-kanji': '#84cc16', 'jlpt-n5': '#f43f5e', 'ssw-life': '#14b8a6', 'ssw-jft': '#2563eb', 'ssw-care': '#ec4899',
  'ssw-food': '#f97316', 'ssw-farm': '#16a34a', 'ssw-clean': '#0891b2', 'ssw-foodmfg': '#d97706', 'ssw-build': '#57534e',
  'ssw-hotel': '#7c3aed',
  'fr-sounds': '#0ea5e9', 'fr-articles': '#f59e0b', 'fr-numbers': '#eab308', 'fr-everyday': '#9333ea',
  'fr-present': '#06b6d4', 'fr-sentences': '#10b981', 'fr-past-future': '#ec4899', 'fr-daily': '#f97316',
  'fr-int-imperfect-future': '#d97706', 'fr-int-cond-subj': '#6366f1', 'fr-int-preps-verbs': '#3b82f6',
  'fr-int-pronouns': '#14b8a6', 'fr-int-adj-adv': '#f43f5e', 'fr-int-convo-news': '#4f46e5',
  'fr-int-canada': '#ef4444', 'fr-adv-tenses-voice': '#f59e0b', 'fr-adv-connectors-letters': '#8b5cf6',
  'fr-adv-verbs-idioms': '#059669', 'fr-adv-ideas-society': '#0284c7', 'fr-adv-arguing': '#d946ef',
  'fr-exam-tcf': '#f43f5e', 'fr-exam-tef': '#f43f5e',
};

/** The French units on the present, and on the past and near future: their gate opens the verb table. */
const VERB_TABLE_UNITS = ['fr-present', 'fr-past-future'];

/** A glossy sphere in `base`: a white shine top-left, shaded to a darker rim, sitting on a soft shadow. */
function sphere(base: string): React.CSSProperties {
  const dark = `color-mix(in srgb, ${base} 55%, black)`;
  return {
    background: `radial-gradient(circle at 33% 26%, rgba(255,255,255,.95) 0 7%, rgba(255,255,255,.45) 14%, transparent 34%), radial-gradient(circle at 50% 55%, color-mix(in srgb, ${base} 80%, white) 0%, ${base} 48%, ${dark} 100%)`,
    boxShadow: `inset 0 -5px 8px ${dark}, 0 6px 0 ${dark}, 0 12px 18px rgba(0,0,0,.35)`,
    border: '3px solid #fff',
  };
}

/**
 * A beginner course (Korean for EPS-TOPIK, Japanese for JLPT): a path of
 * short lessons from the alphabet to the test's own task types, with XP and a
 * daily streak.
 */
export default function LearnPage() {
  const [searchParams] = useSearchParams();
  const course = useLearnCourse();
  const { progress } = useLearnProgress();
  const upNext = nextLesson(progress, course.units);
  const focusUnit = searchParams.get('unit');
  const navigate = useNavigate();
  // Coming from "Next" on a finished lesson: show the map at the next level for a moment, then open it.
  const then = searchParams.get('then');
  useEffect(() => {
    if (!then?.startsWith('/learn/')) return;
    const timer = setTimeout(() => navigate(then, { replace: true }), 1200);
    return () => clearTimeout(timer);
  }, [then, navigate]);

  const [layout, setLayout] = useState<Layout>(() => layoutFor(window.innerWidth));
  useEffect(() => {
    const measure = () => setLayout(layoutFor(window.innerWidth));
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const upNextKey = upNext ? `${upNext.unit.id}/${upNext.index}` : undefined;

  // The path climbs from the bottom: open on the unit asked for (its banner is
  // at its foot) or else on the lesson up next. Before paint and without
  // animating, so the page never shows its top first; again if a server sync
  // moves the next lesson.
  useLayoutEffect(() => {
    const target = focusUnit ? document.getElementById(`unit-${focusUnit}`) : document.getElementById('learn-up-next');
    const scroller = document.querySelector<HTMLElement>('.learn-globe-scroll');
    if (!target || !scroller) return;
    // From layout offsets: the map scrolls in its own box.
    let y = 0;
    for (let el: HTMLElement | null = target; el && el !== scroller; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
    scroller.scrollTop = focusUnit ? y + target.offsetHeight - scroller.clientHeight : y - scroller.clientHeight * 0.6;
  }, [focusUnit, upNextKey, layout]);

  return (
    <div className="learn-world">
      <div className="learn-globe-scroll">
        {/* Bottom to top, like a game map: Unit 1 at the foot of the page. */}
        <div className="flex w-full flex-col-reverse overflow-hidden">
          {course.units.map(unit => (
            <UnitPath
              units={course.units}
              layout={layout}
              key={unit.id}
              unit={unit}
              lang={course.lang}
              upNextKey={upNextKey}
              states={unit.lessons.map((_, i) => lessonState(progress, unit, i, course.units))}
              done={unitDoneCount(progress, unit)}
              stars={unit.lessons.map(l => lessonStars(progress, unit.id, l.id))}
            />
          ))}
        </div>
      </div>
      <MusicToggle />
    </div>
  );
}

function UnitPath({
  unit,
  lang,
  states,
  done,
  stars,
  upNextKey,
  units,
  layout,
}: {
  unit: Unit;
  lang: string;
  states: ReturnType<typeof lessonState>[];
  done: number;
  stars: number[];
  upNextKey?: string;
  units: Unit[];
  layout: Layout;
}) {
  const hex = UNIT_HEX[unit.id] ?? '#0ea5e9';
  const { scene } = UNIT_STORY[unit.id];
  const sectionRef = useRef<HTMLElement>(null);
  // `near` once the unit is close enough to the screen to load its picture.
  const [near, setNear] = useState(false);
  const [openAt, setOpenAt] = useState<number | null>(null);
  const openLesson = openAt === null ? undefined : unit.lessons[openAt];
  const length = lengthFor(scene, unit.lessons.length);
  const spots = unit.lessons.map((_, i) => {
    const v = levelHeight(layout, length, i, unit.lessons.length);
    return { v, x: roadAt(layout, v) };
  });
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const io = new IntersectionObserver(entries => setNear(entries[entries.length - 1].isIntersecting), // the latest: a jump down the map reports twice
      { root: sec.closest('.learn-globe-scroll'), rootMargin: '900px 0px' });
    io.observe(sec);
    return () => io.disconnect();
  }, []);
  const at = units.indexOf(unit);
  const above = at < units.length - 1 ? SCENE_HOUR[UNIT_STORY[units[at + 1].id].scene] : undefined;
  // The road is dotted gold as far as the learner has gone: up to the first stop not yet done.
  const firstOpen = states.findIndex(s => s !== 'done');
  const reached = firstOpen === -1 ? states.length : firstOpen;

  return (
    <section ref={sectionRef} id={`unit-${unit.id}`} className="relative isolate -mt-px scroll-mt-20 overflow-hidden" style={{ height: LAYOUTS[layout].heights[length], backgroundColor: groundOf(scene) }}>
      {/* The place this chapter happens in: a picture of a 3D model, its road under the levels. */}
      {near && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 dark:brightness-[.8]">
          {/* shortcut: a window wider than the picture stretches its sides, render wider pictures if people use one. */}
          <img src={sceneImage(scene, layout, length)} alt="" className="absolute left-1/2 top-0 h-full max-w-none -translate-x-1/2" style={{ width: `max(100%, ${LAYOUTS[layout].width}px)` }} />
          <img src={cloudImage('puff', SCENE_HOUR[scene])} alt="" className="world-drift absolute left-[6%] top-[90px] w-48 opacity-90 sm:w-72" />
          <img src={cloudImage('puff', SCENE_HOUR[scene])} alt="" className="world-drift absolute right-[4%] top-[130px] w-32 opacity-80 [animation-delay:-35s] sm:w-52" />
        </div>
      )}
      {near && above && <CloudBank hour={above} end="top" />}
      {near && at > 0 && <CloudBank hour={SCENE_HOUR[scene]} end="bottom" />}
      {/* The unit's carved 3D stone-and-gold archway gate, anchored over where this unit's road begins. */}
      <div className="absolute inset-x-0 bottom-[max(6rem,calc(var(--mobile-nav-h,0px)+1.5rem))] z-[3] px-2 sm:px-3">
        <UnitGate
          unit={unit}
          hex={hex}
          lang={lang}
          units={units}
          done={done}
        />
      </div>

      <GoldTrail layout={layout} from={spots[0].v} to={spots[Math.min(reached, spots.length - 1)].v} />
      <ol>
        {unit.lessons.map((lesson, i) => {
          const state = states[i];
          const current = upNextKey === `${unit.id}/${i}`;
          const node = (
            <span
              style={sphere(state === 'locked' ? '#94a3b8' : state === 'done' ? '#f59e0b' : hex)}
              className={`globe-item relative flex ${lesson.test ? 'h-[78px] w-[78px]' : current ? 'h-[68px] w-[68px]' : 'h-14 w-14'} items-center justify-center rounded-full font-display text-2xl font-black text-white transition-transform duration-200 group-hover:scale-110 group-active:scale-95 ${current ? 'level-pulse' : ''}`}
            >
              {current && <span aria-hidden className="level-halo absolute -inset-3 rounded-full" style={{ boxShadow: `0 0 0 4px #fff, 0 0 24px 8px ${hex}` }} />}
              {lesson.test ? (
                <Trophy className="h-9 w-9 drop-shadow-[0_2px_0_rgba(0,0,0,.35)]" />
              ) : (
                (() => {
                  const num = levelNumber(units, unit.id, i);
                  return (
                    <span className={`level-number whitespace-nowrap ${num >= 100 ? 'text-[17px]' : ''}`}>
                      {num}
                    </span>
                  );
                })()
              )}
              {state === 'locked' && (
                <Lock className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full border-2 border-white bg-slate-500 p-1 text-white" />
              )}
              {state === 'done' && (
                // The stars this level earned, in an arc over it.
                <span className="absolute -top-5 flex items-end gap-0.5">
                  {[0, 1, 2].map(k => (
                    <Star
                      key={k}
                      className={`${k === 1 ? 'h-6 w-6 -translate-y-1.5' : 'h-5 w-5'} drop-shadow ${k < stars[i] ? 'fill-amber-300 text-amber-600' : 'fill-white/70 text-slate-400'}`}
                    />
                  ))}
                </span>
              )}
            </span>
          );

          return (
            <li
              key={lesson.id}
              id={current ? 'learn-up-next' : undefined}
              data-lesson={current ? lessonHref(unit.id, lesson.id) : undefined}
              style={{ bottom: spots[i].v, left: `calc(50% + ${spots[i].x.toFixed(1)}px)` }}
              className="absolute z-[1] flex -translate-x-1/2 translate-y-1/2 flex-col items-center"
            >
              {current && (
                // Danfe waits at the level up next, on the side nearer the middle.
                <Danfe face className={`danfe-wait absolute bottom-0 h-14 w-14 max-w-none rounded-full bg-sky-100 shadow-lg ring-4 ring-white ${spots[i].x > 0 ? 'right-full mr-3' : 'left-full ml-3'}`} />
              )}
              {state === 'locked' ? (
                <div title={`${lesson.title}: finish what comes before this to open it`} aria-label={`${lesson.title}, locked`}>
                  {node}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenAt(i)}
                  aria-label={`${lesson.test ? 'Unit test' : `Level ${levelNumber(units, unit.id, i)}`}: ${lesson.title}`}
                  className="group rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-primary"
                >
                  {node}
                </button>
              )}
            </li>
          );
        })}
      </ol>

      {/* The level card: a ribbon with the level, its stars, what it teaches, then a big Play.
          A floating card on a phone too (not a sheet), narrow enough for the ribbon's tails to show. */}
      <Dialog open={openAt !== null} onOpenChange={o => !o && setOpenAt(null)}>
        {openLesson && openAt !== null && (
          <DialogContent centered className="w-[calc(100%-5rem)] max-w-[22rem] overflow-visible border-0 bg-transparent p-0 pt-8 shadow-none [&>button]:hidden">
            <div className="card-pop relative rounded-[2rem] border-[5px] border-white bg-gradient-to-b from-sky-50 to-white px-5 pb-6 pt-12 text-center shadow-[0_20px_50px_rgba(0,0,0,.45)] dark:border-slate-600 dark:bg-slate-900">
              {/* The ribbon across the top. */}
              <div className="absolute -top-7 left-1/2 w-[calc(100%+2rem)] -translate-x-1/2">
                <div className="relative mx-auto rounded-2xl px-4 py-3 text-white shadow-lg" style={{ background: `linear-gradient(${hex}, color-mix(in srgb, ${hex} 70%, black))` }}>
                  {/* Notched ribbon tails, tucked behind and below each end. */}
                  <span aria-hidden className="absolute -left-6 top-4 -z-10 h-full w-12" style={{ background: `color-mix(in srgb, ${hex} 55%, black)`, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 35% 50%)' }} />
                  <span aria-hidden className="absolute -right-6 top-4 -z-10 h-full w-12" style={{ background: `color-mix(in srgb, ${hex} 55%, black)`, clipPath: 'polygon(0 0, 100% 0, 65% 50%, 100% 100%, 0 100%)' }} />
                  <p className="text-[11px] font-black uppercase tracking-[.2em] text-white/85">Unit {unit.number}</p>
                  <DialogTitle className="font-display text-2xl font-black !text-white drop-shadow-[0_2px_0_rgba(0,0,0,.3)]">
                    {openLesson.test ? 'Unit test' : `Level ${levelNumber(units, unit.id, openAt)}`}
                  </DialogTitle>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenAt(null)}
                aria-label="Close"
                className="absolute right-3 top-12 z-10 flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white bg-rose-500 text-base font-black text-white shadow-md transition-transform hover:scale-110"
              >
                ✕
              </button>

              <div className="mt-2 flex items-end justify-center gap-1" aria-label={`${stars[openAt]} of 3 stars`}>
                {[0, 1, 2].map(k => (
                  <Star
                    key={k}
                    style={{ animationDelay: `${0.15 + k * 0.15}s` }}
                    className={`star-pop ${k === 1 ? 'h-14 w-14 -translate-y-2' : 'h-11 w-11'} drop-shadow-md ${k < stars[openAt] ? 'fill-amber-300 text-amber-600' : 'fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600'}`}
                  />
                ))}
              </div>

              <h3 className="mt-3 font-display text-xl font-black text-slate-800 dark:text-white">{openLesson.title}</h3>
              <div className="mt-3 rounded-2xl border-2 border-sky-200 bg-sky-100/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
                <p className="text-[11px] font-black uppercase tracking-widest text-sky-700 dark:text-sky-300">Goal</p>
                <DialogDescription lang={lang} className="mt-0.5 text-[15px] font-semibold text-slate-700 dark:text-slate-200">
                  {openLesson.summary}
                </DialogDescription>
              </div>
              <p className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">No mistakes ★★★ · 1-5 mistakes ★★ · more ★</p>

              <Link
                to={lessonHref(unit.id, openLesson.id)}
                className="play-shine relative mt-5 block overflow-hidden rounded-full border-b-[6px] border-emerald-800 py-3.5 font-display text-2xl font-black text-white shadow-[0_8px_18px_rgba(16,185,129,.45)] transition-transform hover:scale-[1.04] active:translate-y-1 active:border-b-2"
                style={{ background: 'linear-gradient(#4ade80, #10b981 55%, #059669)', textShadow: '0 2px 0 rgba(0,0,0,.25)' }}
              >
                {states[openAt] === 'done' ? 'Play again' : 'Play!'}
              </Link>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}

/** Half of the bank of cloud between two units: the upper unit shows its top, the lower one its underside. */
function CloudBank({ hour, end }: { hour: Hour; end: 'top' | 'bottom' }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 z-[2] dark:brightness-[.8] ${end === 'top' ? 'top-0' : 'bottom-0'}`}
      style={{ height: CLOUD_BANK / 2, backgroundImage: `url(${cloudImage('bank', hour)})`, backgroundSize: `auto ${CLOUD_BANK}px`, backgroundPosition: end === 'top' ? 'center bottom' : 'center top' }}
    />
  );
}

/** Gold dots along the road, from the unit's first level to the learner's place. */
function GoldTrail({ layout, from, to }: { layout: Layout; from: number; to: number }) {
  if (to <= from) return null;
  const points = [];
  for (let v = from; v <= to; v += 6) points.push(`${roadAt(layout, v).toFixed(1)},${(to - v).toFixed(0)}`);
  return (
    <svg aria-hidden className="pointer-events-none absolute left-1/2 overflow-visible" width="1" height={to - from} style={{ bottom: from }}>
      <polyline points={points.join(' ')} fill="none" stroke="#7a4a00" strokeOpacity=".35" strokeWidth="10" strokeLinecap="round" strokeDasharray="1 18" transform="translate(0 2)" />
      <polyline points={points.join(' ')} fill="none" stroke="#ffc21a" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 18" />
    </svg>
  );
}

const MUSIC_KEY = 'learn-music';

/** The map's theme tune (made with Lyria, prepyo-videos/tools/music_lyria.py): off until the learner turns it on. */
function MusicToggle() {
  const [on, setOn] = useState(() => localStorage.getItem(MUSIC_KEY) === 'on');
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (!on) return;
    const a = (audio.current ??= Object.assign(new Audio('/audio/learn-theme.mp3'), { loop: true, volume: 0.35 }));
    a.play().catch(() => setOn(false)); // the browser can refuse until the page is tapped
    return () => a.pause();
  }, [on]);
  const toggle = () => {
    localStorage.setItem(MUSIC_KEY, on ? 'off' : 'on');
    setOn(!on);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Turn music off' : 'Turn music on'}
      className="fixed bottom-24 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 lg:bottom-6"
    >
      {on ? <Music className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
    </button>
  );
}

/** Ornate carved 3D stone-and-gold archway gate straddling each unit's road entrance. */
function UnitGate({
  unit,
  hex,
  lang,
  units,
  done,
}: {
  unit: Unit;
  units: Unit[];
  hex: string;
  lang: string;
  done: number;
}) {
  const pct = Math.round((done / Math.max(1, unit.lessons.length)) * 100);
  const story = UNIT_STORY[unit.id];
  const place = chapterPlace(units, unit.id);
  const stoneLight = '#fbf4e6';
  const stoneMid = '#e6d3b3';
  const stoneDark = '#b89a6f';
  const goldLight = '#fef0a8';
  const goldMid = '#e4ad3b';
  const goldDark = '#996515';

  // Carved brass scrollwork flourish flanking the keystone crest.
  const scrollSvg = (flip = false) => (
    <svg
      aria-hidden
      viewBox="0 0 90 22"
      className={`h-4 w-14 min-w-0 shrink sm:h-5 sm:w-20 ${flip ? '-scale-x-100' : ''}`}
      fill="none"
    >
      <path
        d="M4 17 C20 17 24 4 42 5 C56 6 58 18 72 15 C80 13 84 8 86 6"
        stroke={goldLight}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.95"
      />
      <path
        d="M14 14 C24 14 26 9 36 10 C42 11 43 16 38 17 C34 18 32 14 35 12"
        stroke={goldMid}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="8" cy="17" r="2.2" fill={goldLight} />
      <circle cx="66" cy="10" r="1.8" fill={goldLight} opacity="0.85" />
    </svg>
  );

  // Carved fluted stone column with stepped capital, glowing lantern sconce, and stone base.
  const pillar = (side: 'left' | 'right') => (
    <div className="relative flex flex-col items-center">
      {/* Warm glowing glass lantern sitting on the carved pillar cap */}
      <div className="relative z-[4] -mb-1 flex flex-col items-center">
        <div
          className="h-1.5 w-3 rounded-t-full"
          style={{ background: `linear-gradient(to right, ${goldDark}, ${goldLight}, ${goldDark})` }}
        />
        <div
          className="h-5 w-4 rounded-sm border"
          style={{
            borderColor: goldDark,
            background: 'radial-gradient(circle at 42% 35%, #fffef2 0%, #fde68a 42%, #f59e0b 82%, #b45309 100%)',
            boxShadow: '0 0 18px 5px rgba(251, 191, 36, 0.72), inset 0 0 4px rgba(255,255,255,0.9)',
          }}
        />
        <div
          className="h-1.5 w-5 rounded-b-sm"
          style={{ background: `linear-gradient(to right, ${goldDark}, ${goldMid}, ${goldDark})` }}
        />
      </div>
      {/* Stepped carved capital */}
      <div
        className="h-2.5 w-9 rounded-sm border sm:w-11"
        style={{
          borderColor: stoneDark,
          background: `linear-gradient(to bottom, ${stoneLight}, ${stoneMid} 65%, ${stoneDark})`,
          boxShadow: '0 3px 5px rgba(0,0,0,0.28)',
        }}
      />
      <div
        className="h-1.5 w-7 sm:w-9"
        style={{ background: `linear-gradient(to right, ${stoneDark}, ${stoneLight} 35%, ${stoneMid} 70%, ${stoneDark})` }}
      />
      {/* Fluted stone shaft */}
      <div
        className="relative flex h-12 w-6 justify-evenly border-x sm:h-14 sm:w-8"
        style={{
          borderColor: stoneDark,
          background:
            side === 'left'
              ? `linear-gradient(to right, ${stoneDark}, ${stoneLight} 28%, ${stoneMid} 65%, ${stoneDark})`
              : `linear-gradient(to right, ${stoneDark}, ${stoneMid} 35%, ${stoneLight} 72%, ${stoneDark})`,
          boxShadow: '0 8px 16px rgba(0,0,0,0.34)',
        }}
      >
        {[0, 1, 2].map(k => (
          <span
            key={k}
            aria-hidden
            className="h-full w-[2px] rounded-full opacity-45"
            style={{ background: `linear-gradient(to bottom, ${stoneDark}, ${stoneLight}, ${stoneDark})` }}
          />
        ))}
      </div>
      {/* Stepped carved stone pedestal base */}
      <div
        className="h-2 w-8 rounded-t-sm border-x border-t sm:w-10"
        style={{
          borderColor: stoneDark,
          background: `linear-gradient(to bottom, ${stoneLight}, ${stoneMid})`,
        }}
      />
      <div
        className="h-2.5 w-10 rounded-sm border sm:w-12"
        style={{
          borderColor: '#8d6e46',
          background: `linear-gradient(to bottom, ${stoneMid}, ${stoneDark})`,
          boxShadow: '0 5px 10px rgba(0,0,0,0.42)',
        }}
      />
    </div>
  );

  return (
    <div
      className="globe-item relative z-[3] mx-auto w-full max-w-[33rem] px-2 pt-4"
    >
      <div className="relative flex flex-col items-center">
        {/* Main carved stone arch + jewel-enameled plaque */}
        <div
          className="relative w-[94%] rounded-t-[2.4rem] rounded-b-xl p-[6px]"
          style={{
            background: `linear-gradient(to bottom, ${goldLight} 0%, ${goldMid} 36%, ${goldDark} 100%)`,
            boxShadow:
              '0 14px 28px rgba(0,0,0,0.45), inset 0 2px 2px rgba(255,255,255,0.75), inset 0 -3px 6px rgba(0,0,0,0.35)',
          }}
        >
          {/* Inner carved stone cornice border */}
          <div
            className="relative rounded-t-[2rem] rounded-b-lg p-[5px]"
            style={{
              background: `linear-gradient(to bottom, ${stoneLight} 0%, ${stoneMid} 55%, ${stoneDark} 100%)`,
              boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.65), inset 0 -2px 4px rgba(0,0,0,0.22)',
            }}
          >
            {/* Gilded keystone emblem medallion mounted at the arch peak */}
            <div
              lang={lang}
              className="absolute -top-9 left-1/2 z-[5] flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full font-display text-3xl text-slate-800"
              style={{
                background: `radial-gradient(circle at 35% 28%, #ffffff 0%, #fff7e0 60%, #e9d2a2 100%)`,
                border: `4px solid ${goldMid}`,
                boxShadow:
                  `0 0 0 2px ${goldDark}, 0 8px 18px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.9)`,
              }}
            >
              {unit.emoji}
            </div>

            {/* Jewel-toned enameled unit plaque (100% inline gradient — never turns black) */}
            <div
              className="relative overflow-hidden rounded-t-[1.6rem] rounded-b-md px-5 pb-3.5 pt-8 text-center text-white"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, color-mix(in srgb, ${hex} 72%, white) 0%, ${hex} 48%, color-mix(in srgb, ${hex} 62%, black) 100%)`,
                boxShadow:
                  `inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -6px 14px rgba(0,0,0,0.28), inset 0 0 0 1px rgba(254,240,168,0.45)`,
              }}
            >
              {/* Corner brass rivets */}
              {['left-2.5 top-2.5', 'right-2.5 top-2.5', 'left-2.5 bottom-2.5', 'right-2.5 bottom-2.5'].map(pos => (
                <span
                  key={pos}
                  aria-hidden
                  className={`pointer-events-none absolute ${pos} h-2 w-2 rounded-full`}
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${goldLight}, ${goldMid} 60%, ${goldDark})`,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.5)',
                  }}
                />
              ))}

              {/* Carved filigree flanking the UNIT badge */}
              <div className="flex items-center justify-center gap-1.5">
                {scrollSvg(false)}
                <span
                  className="shrink-0 whitespace-nowrap rounded-full px-3.5 py-0.5 text-[10px] font-black uppercase tracking-[0.24em]"
                  style={{
                    color: '#432806',
                    background: `linear-gradient(to bottom, ${goldLight}, ${goldMid})`,
                    border: `1px solid ${goldDark}`,
                    boxShadow: '0 2px 5px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.8)',
                  }}
                >
                  Unit {unit.number} · {story.stage}
                </span>
                {scrollSvg(true)}
              </div>

              <h2
                className="mt-1.5 truncate font-display text-lg font-extrabold leading-tight tracking-tight sm:text-2xl"
                style={{ textShadow: '0 2px 4px rgba(0,0,0,0.45)' }}
              >
                {unit.title}
              </h2>
              <p className="mt-1 text-xs font-bold" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}>
                Chapter {place.number} of {place.of}: {story.title}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] font-semibold leading-snug" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}>
                {story.opening}
              </p>

              {/* Engraved recessed progress track with gleaming gold fill */}
              <div className="mx-auto mt-2.5 flex max-w-xs items-center gap-2.5">
                <div
                  className="h-3 flex-1 overflow-hidden rounded-full p-[2px]"
                  style={{
                    background: 'rgba(10, 14, 24, 0.38)',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.2)',
                  }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      minWidth: pct > 0 ? 10 : 0,
                      background: `linear-gradient(to bottom, #fff7c2 0%, ${goldLight} 35%, ${goldMid} 85%, ${goldDark} 100%)`,
                      boxShadow: pct > 0 ? '0 0 8px rgba(251, 191, 36, 0.7)' : undefined,
                    }}
                  />
                </div>
                <span
                  className="text-xs font-extrabold tabular-nums"
                  style={{ color: goldLight, textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}
                >
                  {done}/{unit.lessons.length}
                </span>
              </div>
              {VERB_TABLE_UNITS.includes(unit.id) && <FrenchVerbTable />}
            </div>
          </div>
        </div>

        {/* Twin carved fluted stone pillars flanking the road beneath the arch */}
        <div className="pointer-events-none relative -mt-3 flex w-[99%] items-start justify-between px-1 sm:px-2">
          {pillar('left')}
          {pillar('right')}
        </div>
      </div>
    </div>
  );
}
