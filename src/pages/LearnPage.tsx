import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Music, Star, Trophy, VolumeX } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { lessonHref, type Unit } from '@/data/learnKorean';
import { useLearnProgress } from '@/lib/hooks/useLearnProgress';
import { useLearnCourse } from '@/lib/learn/course';
import { CLOUD_PUFFS, sceneImage, SKY_CLOUDS, UNIT_SCENE_KIND, windAt } from '@/lib/learn/scenes';
import type { SceneKind } from '@/lib/learn/scenes';
import { boxYToImageY, coverPointToPx, SCENE_PATH_POINTS, xAtY } from '@/lib/learn/scenePaths';
import { frenchRichBackdropUrl } from '@/lib/learn/frenchRichBackdrops';
import { lessonStars, levelNumber, lessonState, nextLesson, unitDoneCount } from '@/lib/learn/progress';

/** Each unit's colours. Written out in full so Tailwind keeps every class. */
const UNIT_STYLE: Record<string, { banner: string; node: string; ring: string }> = {
  hangul: { banner: 'from-sky-500 to-sky-600', node: 'bg-sky-500 border-sky-700', ring: 'ring-sky-300' },
  basic: { banner: 'from-violet-500 to-violet-600', node: 'bg-violet-500 border-violet-700', ring: 'ring-violet-300' },
  'eps-vocab': { banner: 'from-amber-500 to-orange-500', node: 'bg-amber-500 border-amber-700', ring: 'ring-amber-300' },
  grammar: { banner: 'from-indigo-500 to-indigo-600', node: 'bg-indigo-500 border-indigo-700', ring: 'ring-indigo-300' },
  'daily-life': { banner: 'from-emerald-500 to-emerald-600', node: 'bg-emerald-500 border-emerald-700', ring: 'ring-emerald-300' },
  construction: { banner: 'from-yellow-500 to-amber-600', node: 'bg-yellow-500 border-yellow-700', ring: 'ring-yellow-300' },
  farming: { banner: 'from-lime-500 to-green-600', node: 'bg-lime-500 border-lime-700', ring: 'ring-lime-300' },
  fishery: { banner: 'from-cyan-500 to-blue-600', node: 'bg-cyan-500 border-cyan-700', ring: 'ring-cyan-300' },
  'eps-topik': { banner: 'from-rose-500 to-rose-600', node: 'bg-rose-500 border-rose-700', ring: 'ring-rose-300' },
  hiragana: { banner: 'from-sky-500 to-sky-600', node: 'bg-sky-500 border-sky-700', ring: 'ring-sky-300' },
  katakana: { banner: 'from-cyan-500 to-blue-600', node: 'bg-cyan-500 border-cyan-700', ring: 'ring-cyan-300' },
  'jp-basic': { banner: 'from-violet-500 to-violet-600', node: 'bg-violet-500 border-violet-700', ring: 'ring-violet-300' },
  'jp-grammar': { banner: 'from-indigo-500 to-indigo-600', node: 'bg-indigo-500 border-indigo-700', ring: 'ring-indigo-300' },
  'jp-numbers': { banner: 'from-amber-500 to-orange-500', node: 'bg-amber-500 border-amber-700', ring: 'ring-amber-300' },
  'jp-daily': { banner: 'from-emerald-500 to-emerald-600', node: 'bg-emerald-500 border-emerald-700', ring: 'ring-emerald-300' },
  'jp-kanji': { banner: 'from-lime-500 to-green-600', node: 'bg-lime-500 border-lime-700', ring: 'ring-lime-300' },
  'jlpt-n5': { banner: 'from-rose-500 to-rose-600', node: 'bg-rose-500 border-rose-700', ring: 'ring-rose-300' },
  'ssw-life': { banner: 'from-teal-500 to-teal-600', node: 'bg-teal-500 border-teal-700', ring: 'ring-teal-300' },
  'ssw-jft': { banner: 'from-blue-500 to-indigo-600', node: 'bg-blue-500 border-blue-700', ring: 'ring-blue-300' },
  'ssw-care': { banner: 'from-pink-500 to-rose-500', node: 'bg-pink-500 border-pink-700', ring: 'ring-pink-300' },
  'ssw-food': { banner: 'from-orange-500 to-red-500', node: 'bg-orange-500 border-orange-700', ring: 'ring-orange-300' },
  'ssw-farm': { banner: 'from-green-500 to-emerald-600', node: 'bg-green-500 border-green-700', ring: 'ring-green-300' },
  'ssw-clean': { banner: 'from-cyan-500 to-sky-600', node: 'bg-cyan-500 border-cyan-700', ring: 'ring-cyan-300' },
  'ssw-foodmfg': { banner: 'from-yellow-500 to-amber-600', node: 'bg-yellow-500 border-yellow-700', ring: 'ring-yellow-300' },
  'ssw-build': { banner: 'from-stone-500 to-stone-700', node: 'bg-stone-500 border-stone-700', ring: 'ring-stone-300' },
  'ssw-hotel': { banner: 'from-violet-500 to-purple-600', node: 'bg-violet-500 border-violet-700', ring: 'ring-violet-300' },
  'fr-sounds': { banner: 'from-sky-500 to-blue-600', node: 'bg-sky-500 border-sky-700', ring: 'ring-sky-300' },
  'fr-articles': { banner: 'from-amber-500 to-orange-600', node: 'bg-amber-500 border-amber-700', ring: 'ring-amber-300' },
  'fr-numbers': { banner: 'from-yellow-500 to-amber-600', node: 'bg-yellow-500 border-yellow-700', ring: 'ring-yellow-300' },
  'fr-everyday': { banner: 'from-purple-500 to-violet-600', node: 'bg-purple-500 border-purple-700', ring: 'ring-purple-300' },
  'fr-present': { banner: 'from-cyan-500 to-teal-600', node: 'bg-cyan-500 border-cyan-700', ring: 'ring-cyan-300' },
  'fr-sentences': { banner: 'from-emerald-500 to-green-600', node: 'bg-emerald-500 border-emerald-700', ring: 'ring-emerald-300' },
  'fr-past-future': { banner: 'from-pink-500 to-rose-600', node: 'bg-pink-500 border-pink-700', ring: 'ring-pink-300' },
  'fr-daily': { banner: 'from-orange-500 to-amber-600', node: 'bg-orange-500 border-orange-700', ring: 'ring-orange-300' },
  'fr-int-imperfect-future': { banner: 'from-amber-600 to-orange-700', node: 'bg-amber-600 border-amber-800', ring: 'ring-amber-300' },
  'fr-int-cond-subj': { banner: 'from-indigo-500 to-purple-600', node: 'bg-indigo-500 border-indigo-700', ring: 'ring-indigo-300' },
  'fr-int-preps-verbs': { banner: 'from-blue-500 to-cyan-600', node: 'bg-blue-500 border-blue-700', ring: 'ring-blue-300' },
  'fr-int-pronouns': { banner: 'from-teal-500 to-cyan-600', node: 'bg-teal-500 border-teal-700', ring: 'ring-teal-300' },
  'fr-int-adj-adv': { banner: 'from-rose-500 to-pink-600', node: 'bg-rose-500 border-rose-700', ring: 'ring-rose-300' },
  'fr-int-convo-news': { banner: 'from-indigo-600 to-blue-700', node: 'bg-indigo-600 border-indigo-800', ring: 'ring-indigo-300' },
  'fr-int-canada': { banner: 'from-red-500 to-rose-600', node: 'bg-red-500 border-red-700', ring: 'ring-red-300' },
  'fr-adv-tenses-voice': { banner: 'from-amber-500 to-yellow-600', node: 'bg-amber-500 border-amber-700', ring: 'ring-amber-300' },
  'fr-adv-connectors-letters': { banner: 'from-violet-500 to-indigo-600', node: 'bg-violet-500 border-violet-700', ring: 'ring-violet-300' },
  'fr-adv-verbs-idioms': { banner: 'from-emerald-600 to-teal-700', node: 'bg-emerald-600 border-emerald-800', ring: 'ring-emerald-300' },
  'fr-adv-ideas-society': { banner: 'from-sky-600 to-blue-700', node: 'bg-sky-600 border-sky-800', ring: 'ring-sky-300' },
  'fr-adv-arguing': { banner: 'from-fuchsia-500 to-purple-600', node: 'bg-fuchsia-500 border-fuchsia-700', ring: 'ring-fuchsia-300' },
  'fr-exam-tcf': { banner: 'from-rose-500 to-red-600', node: 'bg-rose-500 border-rose-700', ring: 'ring-rose-300' },
  'fr-exam-tef': { banner: 'from-rose-500 to-red-600', node: 'bg-rose-500 border-rose-700', ring: 'ring-rose-300' },
};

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

/**
 * Unique generated 3D Candy-Crush diorama backgrounds per unit (zero repeats).
 * Ordered so consecutive units flow smoothly by geography, palette and lighting:
 * Parisian Café → Library → Bakery Terrace → Clocktower Square → Lavender Village
 * → Tulip Garden → Chateau Maze → Chateau Valley & River → Canal Town
 * → Seaside Boardwalk → Sky Islands → Alpine Peaks → Autumn Park.
 */
const UNIT_SCENE_IMAGE: Record<string, string> = {
  'fr-sounds': '/learn-scenes/fr-sounds.jpg',
  'fr-articles': '/learn-scenes/fr-articles.jpg',
  'fr-numbers': '/learn-scenes/fr-daily.jpg',
  'fr-everyday': '/learn-scenes/fr-numbers.jpg',
  'fr-present': '/learn-scenes/fr-everyday.jpg',
  'fr-sentences': '/learn-scenes/fr-int-adj-adv.jpg',
  'fr-past-future': '/learn-scenes/fr-sentences.jpg',
  'fr-daily': '/learn-scenes/fr-past-future.jpg',
  'fr-int-imperfect-future': '/learn-scenes/fr-int-pronouns.jpg',
  'fr-int-cond-subj': '/learn-scenes/fr-present.jpg',
  'fr-int-preps-verbs': '/learn-scenes/fr-int-cond-subj.jpg',
  'fr-int-adj-adv': '/learn-scenes/fr-int-imperfect-future.jpg',
};

/** Soft edge tint each 3D scene dissolves into at its top/bottom boundary so neighboring units blend smoothly. */
const UNIT_EDGE_TINT: Record<string, [string, string]> = {
  'fr-sounds': ['rgba(246, 224, 194, 0.42)', 'rgba(232, 206, 178, 0.38)'],
  'fr-articles': ['rgba(232, 206, 178, 0.38)', 'rgba(244, 222, 190, 0.38)'],
  'fr-numbers': ['rgba(244, 222, 190, 0.38)', 'rgba(248, 214, 168, 0.38)'],
  'fr-everyday': ['rgba(248, 214, 168, 0.38)', 'rgba(220, 210, 236, 0.36)'],
  'fr-present': ['rgba(220, 210, 236, 0.36)', 'rgba(202, 232, 205, 0.36)'],
  'fr-sentences': ['rgba(202, 232, 205, 0.36)', 'rgba(182, 224, 194, 0.36)'],
  'fr-past-future': ['rgba(182, 224, 194, 0.36)', 'rgba(236, 214, 222, 0.36)'],
  'fr-daily': ['rgba(236, 214, 222, 0.36)', 'rgba(182, 226, 234, 0.38)'],
  'fr-int-imperfect-future': ['rgba(182, 226, 234, 0.38)', 'rgba(164, 224, 238, 0.40)'],
  'fr-int-cond-subj': ['rgba(164, 224, 238, 0.40)', 'rgba(210, 224, 246, 0.42)'],
  'fr-int-preps-verbs': ['rgba(210, 224, 246, 0.42)', 'rgba(220, 234, 248, 0.44)'],
  'fr-int-adj-adv': ['rgba(238, 214, 184, 0.40)', 'rgba(196, 214, 220, 0.34)'],
};

/** A glossy sphere in `base`: a white shine top-left, shaded to a darker rim, sitting on a soft shadow. */
function sphere(base: string): React.CSSProperties {
  const dark = `color-mix(in srgb, ${base} 55%, black)`;
  return {
    background: `radial-gradient(circle at 33% 26%, rgba(255,255,255,.95) 0 7%, rgba(255,255,255,.45) 14%, transparent 34%), radial-gradient(circle at 50% 55%, color-mix(in srgb, ${base} 80%, white) 0%, ${base} 48%, ${dark} 100%)`,
    boxShadow: `inset 0 -5px 8px ${dark}, 0 6px 0 ${dark}, 0 12px 18px rgba(0,0,0,.35)`,
    border: '3px solid #fff',
  };
}

/** The painted road: a grass edge, the sand, a soft shine, and a candy-striped line, gold as far as the learner has gone. */
const ROAD_LAYER = {
  edge: () => ({ stroke: '#5c940d', strokeOpacity: 0.35, strokeWidth: 58 }),
  sand: () => ({ stroke: '#f5d9a0', strokeWidth: 48 }),
  shine: () => ({ stroke: '#fff4dc', strokeWidth: 26 }),
  stripe: (gold: boolean) => ({ stroke: gold ? '#fcc419' : '#f783ac', strokeWidth: 8, strokeDasharray: '1 16' }),
};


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

  const upNextKey = upNext ? `${upNext.unit.id}/${upNext.index}` : undefined;

  // The path climbs from the bottom: open on the unit asked for (its banner is
  // at its foot) or else on the lesson up next. Before paint and without
  // animating, so the page never shows its top first; again if a server sync
  // moves the next lesson.
  useLayoutEffect(() => {
    const target = focusUnit ? document.getElementById(`unit-${focusUnit}`) : document.getElementById('learn-up-next');
    const scroller = document.querySelector<HTMLElement>('.learn-globe-scroll');
    if (!target || !scroller) return;
    // From layout offsets: the globe's tilt distorts on-screen boxes, and the map scrolls in its own box.
    let y = 0;
    for (let el: HTMLElement | null = target; el && el !== scroller; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
    scroller.scrollTop = focusUnit ? y + target.offsetHeight - scroller.clientHeight : y - scroller.clientHeight * 0.6;
  }, [focusUnit, upNextKey]);

  const isFrench = course.id === 'french';
  const mapContent = (
    <div className="learn-globe-scroll">
      {/* Bottom to top, like a game map: Unit 1 at the foot of the page. */}
      <div className="flex w-full flex-col-reverse overflow-hidden">
        {course.units.map(unit => (
          <UnitPath
            units={course.units}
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
  );

  return (
    // French uses a crisp full-bleed map without the top cloud/moon horizon bend; Korean & Japanese keep theirs.
    <div className="learn-world">
      {!isFrench && <WorldSky />}
      {!isFrench && <HorizonGlow />}
      <div className="learn-globe">
        {isFrench ? mapContent : <GlobeBend>{mapContent}</GlobeBend>}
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
}: {
  unit: Unit;
  lang: string;
  states: ReturnType<typeof lessonState>[];
  done: number;
  stars: number[];
  upNextKey?: string;
  units: Unit[];
}) {
  const hex = UNIT_HEX[unit.id] ?? '#0ea5e9';
  const sceneImg = UNIT_SCENE_IMAGE[unit.id];
  const richBackdrop = useMemo(() => (sceneImg ? undefined : frenchRichBackdropUrl(unit.id)), [sceneImg, unit.id]);
  const isModernFrench = Boolean(sceneImg || richBackdrop);
  const scenePath = sceneImg ? SCENE_PATH_POINTS[sceneImg] : undefined;
  const scene = useMemo(() => (sceneImg ? `url("${sceneImg}")` : sceneImage(unit.id)), [sceneImg, unit.id]);
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [shifts, setShifts] = useState<number[]>([]);
  const [openAt, setOpenAt] = useState<number | null>(null);
  const openLesson = openAt === null ? undefined : unit.lessons[openAt];
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // Keep every medallion locked horizontally to the exact 3D road pixel behind its row at ANY screen width.
  useEffect(() => {
    if (!scenePath) {
      setShifts([]);
      return;
    }
    const sec = sectionRef.current;
    const list = listRef.current;
    if (!sec || !list) return;
    const align = () => {
      const secW = sec.clientWidth;
      const secH = sec.clientHeight;
      if (secW <= 0 || secH <= 0) return;
      const listCenterX = list.offsetLeft + list.clientWidth / 2;
      const next = unit.lessons.map((_, i) => {
        const node = nodeRefs.current[i];
        const li = node?.closest('li');
        if (!node || !li) return 0;
        const yInSec = list.offsetTop + li.offsetTop + node.offsetTop + node.offsetHeight / 2;
        const yNorm = boxYToImageY(secW, secH, yInSec);
        const xNorm = xAtY(scenePath, yNorm);
        const [xInSec] = coverPointToPx(secW, secH, xNorm, yNorm);
        const rawShift = xInSec - listCenterX;
        // Clamp so medallions always stay comfortably inside the viewport on narrow phones.
        const maxShift = Math.max(0, secW / 2 - 42);
        return Math.max(-maxShift, Math.min(maxShift, rawShift));
      });
      setShifts(next);
    };
    align();
    const ro = new ResizeObserver(align);
    ro.observe(sec);
    ro.observe(list);
    return () => ro.disconnect();
  }, [scenePath, unit.lessons]);
  // The track is gold as far as the learner has gone: up to the first stop not yet done.
  const firstOpen = states.findIndex(s => s !== 'done');
  const reached = firstOpen === -1 ? states.length : firstOpen;

  return (
    <section ref={sectionRef} id={`unit-${unit.id}`} className={`relative isolate flex scroll-mt-20 flex-col-reverse gap-6 overflow-hidden px-2 pt-8 sm:px-3 ${unit.number === 1 ? 'pb-[calc(var(--mobile-nav-h,0px)+1.5rem)]' : 'pb-6'}`}>
      {/* The unit's own landscape, sky to ground, drawn behind its path. */}
      {/* At one scale on every screen (a scene unit is a pixel), repeated down a tall unit rather than stretched,
          so its trees and houses keep their size and stay in the side columns, clear of the road. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 dark:brightness-[.78]"
        style={
          sceneImg
            ? {
                backgroundImage: `linear-gradient(to bottom, ${UNIT_EDGE_TINT[unit.id]?.[0] ?? 'rgba(0,0,0,0.14)'} 0%, rgba(0,0,0,0.03) 14%, rgba(0,0,0,0.03) 86%, ${UNIT_EDGE_TINT[unit.id]?.[1] ?? 'rgba(0,0,0,0.22)'} 100%), url("${sceneImg}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center center',
                backgroundRepeat: 'no-repeat',
              }
            : richBackdrop
              ? {
                  backgroundImage: richBackdrop,
                  backgroundSize: '1200px 900px',
                  backgroundPosition: 'center top',
                  backgroundRepeat: 'repeat-y',
                }
              : { backgroundImage: scene, backgroundSize: '1800px 1000px', backgroundPosition: 'center top', backgroundRepeat: 'repeat' }
        }
      />
      {/* On 3D dioramas and modern French backdrops, frame cleanly with soft mist (zero cartoon SVG river/objects). */}
      {isModernFrench ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-28"
            style={{
              background: `linear-gradient(to bottom, ${UNIT_EDGE_TINT[unit.id]?.[0] ?? 'rgba(255,248,236,0.28)'} 0%, transparent 100%)`,
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-32"
            style={{
              background: `linear-gradient(to top, ${UNIT_EDGE_TINT[unit.id]?.[1] ?? 'rgba(255,248,236,0.28)'} 0%, transparent 100%)`,
            }}
          />
        </>
      ) : (
        <>
          <Shore at="top" />
          <Shore at="bottom" />
        </>
      )}
      {/* The unit's carved 3D stone-and-gold archway gate, anchored over where this unit's road begins. */}
      <UnitGate
        unit={unit}
        hex={hex}
        lang={lang}
        done={done}
        shift={scenePath && shifts[0] !== undefined ? Math.max(-80, Math.min(80, shifts[0])) : undefined}
      />

      <ol ref={listRef} className="relative flex flex-col-reverse items-center gap-11 py-6">
        {unit.lessons.map((lesson, i) => {
          const state = states[i];
          const current = upNextKey === `${unit.id}/${i}`;
          // The unit test sits centred and larger, a trophy at the end of the path.
          const offset = lesson.test ? 0 : windAt(unit.number, i);
          const node = (
            <span
              ref={el => {
                nodeRefs.current[i] = el;
              }}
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
              style={{
                transform: scenePath
                  ? `translateX(${(shifts[i] ?? 0).toFixed(1)}px)`
                  : `translateX(calc(${offset} * min(56px, 13vw)))`,
              }}
              className="relative z-[1] flex flex-col items-center"
            >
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
        <Track
          listRef={listRef}
          nodeRefs={nodeRefs}
          reached={reached}
          count={unit.lessons.length}
          overlayOnly={Boolean(sceneImg)}
          layoutKey={scenePath ? shifts.map(s => Math.round(s)).join(',') : undefined}
        />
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

type Point = [number, number];

/**
 * A railway joining a unit's stops, drawn behind them: wooden sleepers and two
 * rails, gold up to the learner's place and grey beyond. The stops are measured
 * after layout, so the track follows wherever they wind.
 */
function Track({
  listRef,
  nodeRefs,
  reached,
  count,
  overlayOnly = false,
  layoutKey,
}: {
  listRef: React.RefObject<HTMLOListElement | null>;
  nodeRefs: React.MutableRefObject<(HTMLSpanElement | null)[]>;
  reached: number;
  count: number;
  overlayOnly?: boolean;
  layoutKey?: string;
}) {
  const [points, setPoints] = useState<(Point | null)[]>([]);

  // After commit, not in layout: the list's own ref is attached only once its children are.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      setPoints(
        // One entry per stop, null where a stop is not mounted, so index i is always lesson i. Measured from
        // layout (offsets plus the stop's own sideways shift), since the globe's tilt distorts on-screen boxes.
        Array.from({ length: count }, (_, i): Point | null => {
          const node = nodeRefs.current[i];
          const li = node?.closest('li');
          if (!node || !li) return null;
          const shift = new DOMMatrix(getComputedStyle(li).transform).m41;
          return [li.offsetLeft + shift + node.offsetLeft + node.offsetWidth / 2, li.offsetTop + node.offsetTop + node.offsetHeight / 2];
        }),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [listRef, nodeRefs, count, layoutKey]);

  if (points.length < 2) return null;
  // One map: both stubs curve smoothly to the shared horizontal center so consecutive units always connect seamlessly.
  const first = points[0];
  const last = points[points.length - 1];
  const centerX = listRef.current ? listRef.current.clientWidth / 2 : (first?.[0] ?? 0);
  const roads: { d: string; gold: boolean }[] = [
    ...(first
      ? [{ d: `M${first[0]} ${first[1]} C${first[0]} ${first[1] + 90} ${centerX} ${first[1] + 90} ${centerX} ${first[1] + 190} V${first[1] + 600}`, gold: reached > 0 }]
      : []),
    ...(last
      ? [{ d: `M${last[0]} ${last[1]} C${last[0]} ${last[1] - 60} ${centerX} ${last[1] - 60} ${centerX} ${last[1] - 120} V${last[1] - 600}`, gold: reached >= points.length }]
      : []),
    ...points.slice(1).flatMap((to, i) => {
      const from = points[i];
      if (!from || !to) return [];
      const ym = (from[1] + to[1]) / 2;
      return [{ d: `M${from[0]} ${from[1]} C${from[0]} ${ym} ${to[0]} ${ym} ${to[0]} ${to[1]}`, gold: i < reached }];
    }),
  ];
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      {overlayOnly ? (
        // On real 3D diorama images, let the scene's own stone path be the road and trace a soft dotted guide along it.
        <>
          <g fill="none" strokeLinecap="round">
            {roads.map(({ d }, k) => (
              <path key={`glow-${k}`} d={d} stroke="#ffffff" strokeOpacity={0.32} strokeWidth={18} />
            ))}
          </g>
          <g fill="none" strokeLinecap="round">
            {roads.map(({ d, gold }, k) => (
              <path key={`dot-${k}`} d={d} stroke={gold ? '#fcc419' : '#ffffff'} strokeOpacity={gold ? 0.95 : 0.9} strokeWidth={7} strokeDasharray="1 16" />
            ))}
          </g>
        </>
      ) : (
        // Layer by layer, so a bend never paints over its neighbour's line: grass edge, sand, then the candy stripe.
        (['edge', 'sand', 'shine', 'stripe'] as const).map(layer => (
          <g key={layer} fill="none" strokeLinecap="round">
            {roads.map(({ d, gold }, k) => (
              <path
                key={k}
                d={d}
                {...ROAD_LAYER[layer](gold)}
              />
            ))}
          </g>
        ))
      )}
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

/**
 * The horizon, in pixels of the globe's frame: a low, nearly flat crest about a tenth
 * of the way down (a little higher in the middle, `sag` lower at the sides), with the
 * sky above it; the land rolls away into it within `band` of the top.
 */
const globeArc = (W: number, H: number) => ({ top: H * 0.09, sag: Math.min(W * 0.04, 30), band: H * 0.5 });

/** A soft light along the horizon, behind the land, so the land's round edge stands against the sky. */
function HorizonGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const arc = size && globeArc(size[0], size[1]);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0">
      {size && arc && (
        <svg width={size[0]} height={size[1]} className="absolute inset-0 blur-md">
          {/* The land's edge is y = top + sag·x² (x from -1 to 1): this quadratic curve. */}
          <path className="horizon-glow" d={`M0 ${arc.top + arc.sag} Q${size[0] / 2} ${arc.top - arc.sag} ${size[0]} ${arc.top + arc.sag}`} fill="none" strokeWidth={28} />
        </svg>
      )}
    </div>
  );
}

/**
 * The globe's bend: the map's upper part is squeezed up into the horizon, more
 * and more the nearer it gets, as if the world curves away (the lower part, where
 * the learner taps, stays as it is). An SVG displacement filter over the map's
 * frame, with a map made on a canvas to fit the frame: green moves pixels up.
 */
function GlobeBend({ children }: { children: React.ReactNode }) {
  const ref = useRef<SVGSVGElement>(null);
  const [bend, setBend] = useState<{ map: string; scale: number } | null>(null);
  useEffect(() => {
    // On the globe's own frame: Chrome does not bend a box nested inside it (seen 2026-12-07).
    const el = ref.current?.parentElement;
    if (!el) return;
    const draw = () => {
      const W = el.clientWidth, H = el.clientHeight;
      const w = 128, h = 256; // the map is stretched to the frame, so a small one is enough
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx || !W || !H) return;
      const { top, sag, band } = globeArc(W, H);
      const scale = 2 * (top + sag) + 8; // the most a pixel moves, both ways
      const img = ctx.createImageData(w, h);
      for (let x = 0; x < w; x++) {
        const nx = (x / (w - 1)) * 2 - 1;
        const edge = top + sag * nx * nx;
        // The land from the frame's top to `band` is drawn between `edge` and `band`,
        // squeezed hardest at the horizon and meeting the flat part without a kink.
        const p = (band - edge) / band;
        for (let row = 0; row < h; row++) {
          const y = (row / (h - 1)) * H;
          const src = y < edge ? -2 : y < band ? band * Math.pow((y - edge) / (band - edge), p) : y;
          const dy = src - y;
          const i = (row * w + x) * 4;
          img.data[i] = 128; // no sideways move
          img.data[i + 1] = Math.round(255 * Math.min(1, Math.max(0, 0.5 + dy / scale)));
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      setBend({ map: c.toDataURL(), scale });
      el.style.filter = 'url(#learn-globe-bend)';
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => {
      ro.disconnect();
      el.style.filter = '';
    };
  }, []);
  return (
    <>
      <svg ref={ref} aria-hidden width="0" height="0" className="absolute">
        <filter id="learn-globe-bend" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          {bend && <feImage href={bend.map} preserveAspectRatio="none" result="bend" />}
          <feDisplacementMap in="SourceGraphic" in2="bend" scale={bend?.scale ?? 0} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {children}
    </>
  );
}

/**
 * The sky the globe curves away under: a sun, puffy clouds and a few birds (not bent, so they stay
 * round), and a pale bank of far clouds fading into the horizon, so the land meets mist, not a cut.
 * Drawn at one scale, 2400 wide and centred, with its y 78 on the horizon (globeArc's top, 9%).
 */
const WORLD_SKY = (() => {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1200 0 2400 100" width="2400" height="100">' +
    '<defs><radialGradient id="sun"><stop offset=".5" stop-color="#ffe066"/><stop offset=".65" stop-color="#ffd43b" stop-opacity=".45"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient>' +
    '</defs>' +

    '</svg>'
  );
})();
/** The clouds and birds, apart from the sun so they alone move with the map (see WorldSky). */
/**
 * The far mist along the horizon: puffs repeating every 816px (24 x 34), three periods wide plus
 * the screen, so sliding it by up to one period with the scroll never shows an end.
 */
const MIST_PERIOD = 816;
const HORIZON_MIST = (() => {
  const puffs = Array.from({ length: 24 * 6 }, (_, i) => {
    const k = i % 24;
    const r = 15 + 6 * Math.sin(k * 1.3) + 4 * Math.sin(k * 0.7 * Math.PI / 2.2);
    return `<circle cx="${i * 34}" cy="${(84 - r * 0.35).toFixed(1)}" r="${r.toFixed(1)}"/>`;
  }).join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${24 * 6 * 34} 100" width="${24 * 6 * 34}" height="100" style="display:block">` +
    '<defs><linearGradient id="mist" gradientUnits="userSpaceOnUse" x1="0" y1="56" x2="0" y2="100"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".6" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
    `<g class="sky-bank" fill="url(#mist)">${puffs}</g></svg>`
  );
})();
/** The sun and the moon, 80x80 round their middle: they take turns crossing the sky as you climb. */
const SUN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 80 80" width="80" height="80"><defs><radialGradient id="sun-g"><stop offset=".5" stop-color="#ffe066"/><stop offset=".65" stop-color="#ffd43b" stop-opacity=".45"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient></defs>' +
  '<circle r="40" fill="url(#sun-g)"/><circle r="19" fill="#ffe066"/><circle cx="-6" cy="-6" r="6" fill="#fff" opacity=".55"/></svg>';
const MOON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 80 80" width="80" height="80"><defs><radialGradient id="moon-g"><stop offset=".45" stop-color="#e9ecef" stop-opacity=".7"/><stop offset="1" stop-color="#dee2e6" stop-opacity="0"/></radialGradient><mask id="moon-m"><circle r="17" fill="#fff"/><circle cx="9" cy="-6" r="15" fill="#000"/></mask></defs>' +
  '<circle r="34" fill="url(#moon-g)"/><g mask="url(#moon-m)"><circle r="17" fill="#fff9db"/><circle cx="-8" cy="4" r="3" fill="#e9dfb0"/><circle cx="-4" cy="-8" r="2" fill="#e9dfb0"/></g></svg>';
/** Pixels of scrolling for one crossing: about one unit's height. */
const SKY_DAY = 1500;
/** The sky's weather, from the theme of the unit up at the horizon. */
type Weather = 'clear' | 'snow' | 'rain' | 'dust' | 'night';
const WEATHER: Partial<Record<SceneKind, Weather>> = { snow: 'snow', forest: 'rain', sea: 'rain', autumn: 'dust', night: 'night' };
/** Clouds' underside and top for each weather: grey snow clouds, dark rain clouds, sandy dust. */
const CLOUD_TINT: Record<Weather, [string, string]> = {
  clear: ['#c5dcf3', '#fff'],
  snow: ['#cfd8e3', '#f4f7fb'],
  rain: ['#7f8fa1', '#b4c0cc'],
  dust: ['#e2b98a', '#f6e3c6'],
  night: ['#4c5a8f', '#8391c4'],
};
/** The clouds and birds, apart from the sun so they alone move with the map (see WorldSky). */
const skyFlyers = (weather: Weather) => {
  const [under, top] = CLOUD_TINT[weather];
  const puffs = (shape: number, dy: number, dr: number) =>
    CLOUD_PUFFS[shape].map(([x, y, r]) => `<circle cx="${x}" cy="${y + dy}" r="${r + dr}"/>`).join('');
  const cloud = ([x, y, s, shape]: [number, number, number, number]) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="scene-cloud"><g fill="${under}">${puffs(shape, 0, 0)}</g><g fill="${top}">${puffs(shape, -3, -1)}</g></g></g>`;
  const bird = (x: number, y: number, s: number) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M-6 0Q-3-4 0 0Q3-4 6 0"/>`;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1200 0 2400 100" width="2400" height="100" style="display:block">' +
    SKY_CLOUDS.map(cloud).join('') +
    // Birds stay in only on clear days.
    (weather === 'clear' ? `<g class="scene-cloud" fill="none" stroke="#4a6a8a" stroke-width="1.4" stroke-linecap="round">${bird(-30, 30, 1)}${bird(-16, 36, 0.8)}${bird(-44, 37, 0.7)}${bird(470, 34, 0.9)}</g>` : '') +
    '</svg>';
  return svg + svg;
};
/** Fixed pseudo-random spots for the particles, so they do not jump on every render. */
const PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 37.7) % 100,
  delay: -((i * 1.37) % 6),
  speed: 0.75 + ((i * 7) % 10) / 20,
  size: 0.6 + ((i * 13) % 10) / 12,
  top: (i * 23.3) % 90,
}));
/** Snowflakes, rain or a dust gust over the world: decoration only, off for reduced motion. */
function WeatherLayer({ weather }: { weather: Weather }) {
  if (weather === 'clear' || weather === 'night') return null;
  return (
    <div aria-hidden className={`learn-weather wx-${weather} pointer-events-none absolute inset-0 z-[2] overflow-hidden`}>
      {weather === 'dust' && <span className="wx-dust-haze" />}
      {PARTICLES.slice(0, weather === 'dust' ? 28 : weather === 'rain' ? 40 : 32).map((p, i) => (
        <span
          key={i}
          className="wx-p"
          style={{
            left: `${p.left}%`,
            top: weather === 'dust' ? `${p.top}%` : undefined,
            animationDelay: weather === 'dust' ? `${(p.speed - 0.75) * 0.6}s` : `${p.delay * p.speed}s`,
            animationDuration: weather === 'dust' ? undefined : `${(weather === 'rain' ? 0.9 : 7) * p.speed}s`,
            ['--s' as string]: p.size,
          }}
        />
      ))}
    </div>
  );
}
function WorldSky() {
  const flyers = useRef<HTMLDivElement>(null);
  const mist = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  const [weather, setWeather] = useState<Weather>('clear');
  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>('.learn-globe-scroll');
    const el = flyers.current;
    if (!scroller || !el) return;
    const top = (node: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = node; n && n !== scroller; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y;
    };
    const move = () => {
      // The unit at the top of the map, by layout offsets (the globe's bend distorts on-screen boxes).
      const at = scroller.scrollTop + 40;
      const unit = [...scroller.querySelectorAll<HTMLElement>('section[id^="unit-"]')].find(u => {
        const y = top(u);
        return y <= at && at < y + u.offsetHeight;
      });
      const kind = unit && UNIT_SCENE_KIND[unit.id.slice(5)];
      setWeather((kind && WEATHER[kind]) || 'clear');
      // Climbing the path (scrolling up) carries you forward, so the far clouds sink a little.
      const shift = ((scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop) * 0.05) % 100;
      el.style.transform = `translateY(${shift.toFixed(1)}px)`;
      // Sun, then moon, then sun: each rises from the left of the horizon and sets on the right.
      const climbed = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
      const turn = Math.floor(climbed / SKY_DAY), t = (climbed / SKY_DAY) % 1;
      if (orb.current) {
        const isMoon = turn % 2 === 1;
        if (orb.current.dataset.body !== (isMoon ? 'moon' : 'sun')) {
          orb.current.dataset.body = isMoon ? 'moon' : 'sun';
          orb.current.innerHTML = isMoon ? MOON_SVG : SUN_SVG;
        }
        orb.current.style.transform = `translate(${(t * 110 - 5).toFixed(2)}vw, ${(-Math.sin(Math.PI * t) * 56).toFixed(1)}px)`;
      }
      // The mist slides sideways as the world turns under you.
      if (mist.current) mist.current.style.transform = `translateX(${-((scroller.scrollTop * 0.25) % MIST_PERIOD + MIST_PERIOD).toFixed(1)}px)`;
    };
    move();
    scroller.addEventListener('scroll', move, { passive: true });
    return () => scroller.removeEventListener('scroll', move);
  }, []);
  return (
    <>
    <WeatherLayer weather={weather} />
    {/* Over the land's edge: no sharp line, a blurred band under drifting mist. */}
    <div aria-hidden className="horizon-fog pointer-events-none absolute inset-x-0 z-[1]" style={{ top: 'calc(9% - 22px)', height: 64 }} />
    <div aria-hidden className="pointer-events-none absolute inset-x-0 z-[1] overflow-hidden dark:opacity-40" style={{ top: 'calc(9% - 78px)', height: 100 }}>
      <div ref={mist} className="will-change-transform blur-[3px]" dangerouslySetInnerHTML={{ __html: HORIZON_MIST }} />
    </div>
    <div aria-hidden className="pointer-events-none absolute inset-0 dark:opacity-40">
      {/* The sky's own colour for each weather, faded in over the clear blue. */}
      {(['snow', 'rain', 'dust', 'night'] as const).map(w => (
        <div key={w} className={`wx-sky-${w} absolute inset-0 transition-opacity duration-1000 ${weather === w ? 'opacity-100' : 'opacity-0'}`} />
      ))}
      <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 'calc(9% - 78px)' }} dangerouslySetInnerHTML={{ __html: WORLD_SKY }} />
      {/* Its middle on the horizon at the ends of its path, behind the mist, so it rises and sets. */}
      <div className="absolute inset-x-0 overflow-hidden" style={{ top: 'calc(9% - 90px)', height: 98 }}>
        <div ref={orb} className="absolute left-0 will-change-transform" style={{ top: 50, marginLeft: -40 }} />
      </div>
      {/* Far away, the clouds sink behind the horizon a twentieth as fast as the map moves; two copies loop. */}
      {/* Faded out before the horizon (y 78), so a sinking cloud melts into the haze, never over the land's soft edge. */}
      <div className="absolute left-1/2 h-[72px] -translate-x-1/2 overflow-hidden" style={{ top: 'calc(9% - 78px)', maskImage: 'linear-gradient(#000 50%, transparent 85%)', WebkitMaskImage: 'linear-gradient(#000 50%, transparent 85%)' }}>
        <div ref={flyers} className="will-change-transform" style={{ marginTop: -100 }} dangerouslySetInnerHTML={{ __html: skyFlyers(weather) }} />
      </div>
    </div>
    </>
  );
}

/** Ornate carved 3D stone-and-gold archway gate straddling each unit's road entrance. */
function UnitGate({
  unit,
  hex,
  lang,
  done,
  shift,
}: {
  unit: Unit;
  hex: string;
  lang: string;
  done: number;
  shift?: number;
}) {
  const pct = Math.round((done / Math.max(1, unit.lessons.length)) * 100);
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
      className={`h-4 w-14 shrink-0 sm:h-5 sm:w-20 ${flip ? '-scale-x-100' : ''}`}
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
      style={shift !== undefined ? { transform: `translateX(${shift.toFixed(1)}px)` } : undefined}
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
                  className="rounded-full px-3.5 py-0.5 text-[10px] font-black uppercase tracking-[0.24em]"
                  style={{
                    color: '#432806',
                    background: `linear-gradient(to bottom, ${goldLight}, ${goldMid})`,
                    border: `1px solid ${goldDark}`,
                    boxShadow: '0 2px 5px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.8)',
                  }}
                >
                  Unit {unit.number}
                </span>
                {scrollSvg(true)}
              </div>

              <h2
                className="mt-1.5 truncate font-display text-lg font-extrabold leading-tight tracking-tight sm:text-2xl"
                style={{ textShadow: '0 2px 4px rgba(0,0,0,0.45)' }}
              >
                {unit.title}
              </h2>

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

/**
 * Half of the river that runs between two units, at one edge of a unit: water up
 * to the edge, a wavy grassy bank with a sandy rim, ripples, and half a wooden
 * bridge where the road crosses. The neighbouring unit draws the other half.
 */
const SHORE = (() => {
  const wave = 'C60 52 120 30 200 42 S340 56 420 40 S560 28 640 44 S760 52 800 38';
  const svg = (flip: boolean) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 70" preserveAspectRatio="none" width="100%" height="100%"><g${flip ? ' transform="translate(0 70) scale(1 -1)"' : ''}>` +
    `<path d="M0 0 V40 ${wave} V0Z" fill="#4dabf7"/>` +
    '<path d="M0 14 H800" stroke="#a5d8ff" stroke-width="5" stroke-dasharray="30 26" opacity=".8"/>' +
    `<path d="M0 46 ${wave.replace(/(\d+) (\d+)/g, (_, x, y) => `${x} ${+y + 6}`)}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="8"/>` +
    `<path d="M0 40 ${wave}" fill="none" stroke="#fff3bf" stroke-width="9" stroke-linecap="round"/>` +
    '</g></svg>';
  return { top: svg(false), bottom: svg(true) };
})();
function Shore({ at, soft = false }: { at: 'top' | 'bottom'; soft?: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 -z-[5] h-10 ${at === 'top' ? 'top-0' : 'bottom-0'}`}>
      {soft && (
        <div
          className={`absolute inset-x-0 h-14 ${at === 'top' ? 'top-0 bg-gradient-to-b' : 'bottom-0 bg-gradient-to-t'} from-white/35 via-sky-100/18 to-transparent dark:from-slate-900/45 dark:via-slate-800/20`}
        />
      )}
      <div className={`h-full w-full ${soft ? 'opacity-80 blur-[0.4px]' : ''}`} dangerouslySetInnerHTML={{ __html: SHORE[at] }} />
      {/* Half the bridge, planks across the water. */}
      <div
        className={`absolute left-1/2 h-full w-16 -translate-x-1/2 ${at === 'top' ? 'top-0 rounded-b-md' : 'bottom-0 rounded-t-md'}`}
        style={{ background: 'repeating-linear-gradient(#c0874f 0 9px, #8d5524 9px 12px)', borderLeft: '6px solid #6b3e1d', borderRight: '6px solid #6b3e1d' }}
      />
    </div>
  );
}
