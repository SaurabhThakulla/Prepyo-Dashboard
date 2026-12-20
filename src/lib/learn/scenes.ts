/**
 * Learn path art, as SVG strings so the web (innerHTML) and the mobile app
 * (SvgXml) draw the same thing. Kept identical in prepyo-mobile/src/lib/learn/scenes.ts.
 *
 * A scene is 600x1000, drawn for "xMidYMax slice": ground at the foot, sky up
 * top, props kept within x 110-490 so a phone's narrow crop still shows them.
 */

export type SceneKind = 'korea' | 'japan' | 'city' | 'farm' | 'sea' | 'industry' | 'night' | 'meadow' | 'autumn' | 'snow' | 'forest';

export const UNIT_SCENE_KIND: Record<string, SceneKind> = {
  hangul: 'korea',
  basic: 'meadow',
  'eps-vocab': 'forest',
  grammar: 'snow',
  'daily-life': 'city',
  construction: 'industry',
  farming: 'farm',
  fishery: 'sea',
  'eps-topik': 'night',
  hiragana: 'japan',
  katakana: 'autumn',
  'jp-basic': 'meadow',
  'jp-grammar': 'snow',
  'jp-numbers': 'city',
  'jp-daily': 'sea',
  'jp-kanji': 'forest',
  'jlpt-n5': 'night',
  'ssw-life': 'farm',
  'ssw-jft': 'autumn',
  'ssw-care': 'meadow',
  'ssw-food': 'city',
  'ssw-farm': 'farm',
  'ssw-clean': 'snow',
  'ssw-foodmfg': 'industry',
  'ssw-build': 'autumn',
  'ssw-hotel': 'night',
  'fr-sounds': 'city',
  'fr-articles': 'meadow',
  'fr-numbers': 'autumn',
  'fr-everyday': 'forest',
  'fr-present': 'snow',
  'fr-sentences': 'sea',
  'fr-past-future': 'industry',
  'fr-daily': 'city',
  'fr-int-imperfect-future': 'autumn',
  'fr-int-cond-subj': 'meadow',
  'fr-int-preps-verbs': 'forest',
  'fr-int-pronouns': 'snow',
  'fr-int-adj-adv': 'sea',
  'fr-int-convo-news': 'city',
  'fr-int-canada': 'snow',
  'fr-adv-tenses-voice': 'autumn',
  'fr-adv-connectors-letters': 'city',
  'fr-adv-verbs-idioms': 'forest',
  'fr-adv-ideas-society': 'industry',
  'fr-adv-arguing': 'sea',
  'fr-exam-tcf': 'night',
  'fr-exam-tef': 'night',
};

/** Light and shade shared by every prop, so the scenery reads as solid, lit from the top left. */
const DEFS3 =
  '<defs>' +
  '<radialGradient id="g3-ball" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".65"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>' +
  '<linearGradient id="g3-cyl"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity=".05"/><stop offset=".65" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
  '<linearGradient id="g3-wall" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>' +
  '<radialGradient id="g3-shadow"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="g3-mound" cx=".5" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>' +
  '</defs>';

/** A soft shadow on the ground, cast down and to the right. */
const shadow = (cx: number, cy: number, rx: number, ry = rx / 4) => `<ellipse cx="${cx + rx * 0.15}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#g3-shadow)"/>`;
/** A shaded ball: leaves, blossom, snow. */
const orb = (cx: number, cy: number, r: number, c: string) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#g3-ball)"/>`;
/** A shaded upright: a trunk, post or pillar, round across. */
const cyl = (x: number, y: number, w: number, h: number, c: string, rx = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#g3-cyl)"/>`;
/** Any shape, shaded round across (cones, towers, tiers). */
const rounded = (d: string, c: string) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#g3-cyl)"/>`;
/** A block seen from the front and a little from the right: its side and top faces show. */
const box = (x: number, y: number, w: number, h: number, c: string, dx = 14, dy = -7) =>
  `<path d="M${x + w} ${y} l${dx} ${dy} v${h} l${-dx} ${-dy}Z" fill="${c}"/><path d="M${x + w} ${y} l${dx} ${dy} v${h} l${-dx} ${-dy}Z" fill="#000" opacity=".22"/>` +
  `<path d="M${x} ${y} l${dx} ${dy} h${w} l${-dx} ${-dy}Z" fill="${c}"/><path d="M${x} ${y} l${dx} ${dy} h${w} l${-dx} ${-dy}Z" fill="#fff" opacity=".2"/>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#g3-wall)"/>`;
/** A roof with thickness: a darker copy set back, then the front lit like a dome. */
const roof3 = (d: string, c: string, dx = 14, dy = -7) =>
  `<path d="${d}" transform="translate(${dx} ${dy})" fill="${c}"/><path d="${d}" transform="translate(${dx} ${dy})" fill="#000" opacity=".3"/><path d="${d}" fill="${c}"/><path d="${d}" fill="url(#g3-ball)"/>`;

const cherry = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 2, 40)}<path d="M-4 0 L-3 -40 L-18 -60 M-3 -40 L14 -64" stroke="#7c2d12" stroke-width="7" fill="none" stroke-linecap="round"/>${orb(-18, -66, 22, '#f9a8d4')}${orb(26, -56, 14, '#f9a8d4')}${orb(12, -72, 26, '#fbcfe8')}${orb(-2, -86, 20, '#f472b6')}</g>`;

const torii = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${shadow(0, 2, 56)}${cyl(-38, -90, 10, 90, '#dc2626')}${cyl(28, -90, 10, 90, '#dc2626')}<path d="M-56 -98 Q0 -108 56 -98 L52 -88 Q0 -96 -52 -88Z" transform="translate(0 5)" fill="#7f1d1d"/><path d="M-56 -98 Q0 -108 56 -98 L52 -88 Q0 -96 -52 -88Z" fill="#b91c1c"/><rect x="-46" y="-76" width="92" height="5" fill="#7f1d1d"/><rect x="-46" y="-80" width="92" height="6" fill="#dc2626"/>${cyl(-4, -88, 8, 10, '#dc2626')}</g>`;

const hanok = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${shadow(4, 2, 66)}${box(-40, -36, 80, 36, '#fef3c7', 12, -6)}${cyl(-30, -30, 14, 22, '#b45309')}${cyl(16, -30, 14, 22, '#b45309')}${roof3('M-62 -36 Q-50 -42 -40 -60 L40 -60 Q50 -42 62 -36 Q60 -46 70 -50 L-70 -50 Q-60 -46 -62 -36Z', '#1e3a8a', 10, -5)}<path d="M-70 -50 Q-50 -54 -40 -66 L40 -66 Q50 -54 70 -50" fill="#1e40af"/></g>`;

const barn = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${shadow(4, 2, 52)}${box(-40, -60, 80, 60, '#dc2626')}${roof3('M-48 -58 L0 -96 L48 -58Z', '#991b1b')}<rect x="-16" y="-34" width="32" height="34" fill="#fff"/><path d="M-16 -34 L16 0 M16 -34 L-16 0" stroke="#dc2626" stroke-width="4"/><rect x="-8" y="-74" width="16" height="12" fill="#fde68a"/></g>`;

const fence = (y: number) =>
  `<g>${Array.from({ length: 13 }, (_, i) => cyl(i * 50 - 3, y - 30, 7, 30, '#a16207', 2)).join('')}<rect x="0" y="${y - 22}" width="600" height="5" fill="#a16207"/><rect x="0" y="${y - 10}" width="600" height="5" fill="#a16207"/><rect x="0" y="${y - 17}" width="600" height="1.5" fill="#000" opacity=".2"/><rect x="0" y="${y - 5}" width="600" height="1.5" fill="#000" opacity=".2"/></g>`;

const lighthouse = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${shadow(0, 2, 30)}${rounded('M-18 0 L-12 -120 L12 -120 L18 0Z', '#fff')}${rounded('M-16 -30 L16 -30 L15 -50 L-15 -50Z M-13 -80 L13 -80 L12 -100 L-12 -100Z', '#dc2626')}${cyl(-14, -140, 28, 20, '#fde047')}${rounded('M-18 -140 L0 -160 L18 -140Z', '#991b1b')}<path class="scene-beam" d="M0 -130 L-140 -160 L-140 -100Z" fill="#fef08a" opacity=".35"/></g>`;

const boat = (x: number, y: number) =>
  `<g class="scene-bob" transform="translate(${x} ${y})">${shadow(0, 22, 40)}<path d="M-40 0 L40 0 L28 18 L-28 18Z" fill="#7c2d12"/><path d="M-40 0 L40 0 L36 6 L-36 6Z" fill="#fff" opacity=".2"/><path d="M-34 9 L34 9 L28 18 L-28 18Z" fill="#000" opacity=".25"/>${rounded('M0 0 L0 -60 L32 -8Z', '#fff')}<path d="M-2 -50 L-30 -6 L-2 -6Z" fill="#fde68a"/></g>`;

const factory = (x: number, y: number, c: string) =>
  `<g transform="translate(${x} ${y})">${shadow(6, 2, 74)}${box(-60, -60, 120, 60, c)}${roof3('M-60 -60 L-30 -84 L-30 -60 L0 -84 L0 -60 L30 -84 L30 -60 L60 -84 L60 -60Z', c)}${cyl(36, -130, 14, 60, c)}<rect x="36" y="-118" width="14" height="6" fill="#ef4444"/>${[0, 1, 2].map(i => `<circle class="scene-smoke" style="animation-delay:-${i}s" cx="43" cy="-138" r="10" fill="#e5e7eb"/>`).join('')}${[-44, -14, 16].map(wx => `<rect x="${wx}" y="-40" width="18" height="14" fill="#fde68a"/><rect x="${wx}" y="-40" width="18" height="4" fill="#000" opacity=".15"/>`).join('')}</g>`;

const crane = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${shadow(30, 2, 60)}<g stroke="#b45309" stroke-width="6" fill="none" transform="translate(4 3)"><path d="M0 0 V-200 M-10 0 V-200 M-10 -190 H130 M-10 -200 L-60 -190 H-10"/></g><g stroke="#f59e0b" stroke-width="6" fill="none"><path d="M0 0 V-200 M-10 0 V-200 M-10 -190 H130 M-10 -200 L-60 -190 H-10"/><path d="M110 -190 V-120" stroke="#334155" stroke-width="2"/></g><g class="scene-bob">${box(98, -120, 24, 16, '#3b82f6', 6, -3)}</g></g>`;

const fireworks = (x: number, y: number, c: string, d: number) =>
  `<g class="scene-firework" style="animation-delay:-${d}s;transform-origin:${x}px ${y}px">${Array.from({ length: 10 }, (_, k) => {
    const a = (k / 10) * Math.PI * 2;
    return `<line x1="${x + Math.cos(a) * 12}" y1="${y + Math.sin(a) * 12}" x2="${x + Math.cos(a) * 34}" y2="${y + Math.sin(a) * 34}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  }).join('')}</g>`;

/** A rounded bush of three shaded balls. */
const bush = (x: number, y: number, s = 1, c = '#2f9e44') =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 6, 42, 10)}${orb(-18, -8, 18, c)}${orb(16, -8, 18, c)}${orb(0, -20, 22, c)}</g>`;

/** A round lollipop tree: trunk, ball of leaves, fruit. */
const ballTree = (x: number, y: number, s = 1, c = '#40c057', fruit?: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 4, 36)}${cyl(-6, -40, 12, 44, '#8d5524', 5)}${orb(0, -62, 34, c)}${fruit ? [[-14, -54], [12, -70], [16, -48], [-4, -40]].map(([fx, fy]) => orb(fx, fy, 5, fruit)).join('') : ''}</g>`;

/** A street lamp with a warm glow. */
const lamp = (x: number, y: number, glow = false) =>
  `<g transform="translate(${x} ${y})">${shadow(0, 2, 16)}${glow ? '<circle cx="0" cy="-58" r="22" fill="#fde68a" opacity=".35"/>' : ''}${cyl(-3, -52, 6, 54, '#3b5bdb', 3)}<rect x="-9" y="-64" width="18" height="14" rx="4" fill="#fff3bf" stroke="#3b5bdb" stroke-width="3"/>${rounded('M-11 -64 L0 -74 L11 -64Z', '#3b5bdb')}</g>`;

/** A little cottage. */
const house = (x: number, y: number, wall = '#fff0f6', roof = '#e8590c', s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(6, 4, 52, 11)}${box(-32, -46, 64, 48, wall)}${roof3('M-42 -42 Q0 -88 42 -42 Z', roof)}<rect x="-8" y="-24" width="16" height="26" rx="6" fill="#a0522d"/><rect x="-8" y="-24" width="16" height="26" rx="6" fill="url(#g3-cyl)"/><rect x="-26" y="-36" width="12" height="12" rx="2" fill="#74c0fc" stroke="#fff" stroke-width="2"/><rect x="14" y="-36" width="12" height="12" rx="2" fill="#74c0fc" stroke="#fff" stroke-width="2"/></g>`;

/** A patch of small flowers. */
const flowerBed = (x: number, y: number, cs: string[]) =>
  [[0, 0], [14, -6], [26, 2], [8, 10], [-12, 6]]
    .map(([dx, dy], i) => `<g transform="translate(${x + dx} ${y + dy})">${shadow(0, 5, 7, 2)}${orb(0, 0, 5.5, cs[i % cs.length])}<circle r="2.2" fill="#fff3bf"/></g>`)
    .join('');

/** A pine with layered tiers. */
const tieredPine = (x: number, y: number, s = 1, c = '#2b8a3e') =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 3, 30, 8)}${cyl(-5, -16, 10, 18, '#7f4f24')}${rounded('M0 -92 L-22 -56 H22Z M0 -72 L-28 -34 H28Z M0 -50 L-34 -12 H34Z', c)}<path d="M-22 -56 H22 L18 -52 H-18Z M-28 -34 H28 L24 -30 H-24Z M-34 -12 H34 L30 -8 H-30Z" fill="#000" opacity=".2"/></g>`;

/** A paper lantern on a post. */
const lantern = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${shadow(0, 2, 14)}${cyl(-2, -60, 4, 62, '#5c3d2e')}<circle cx="0" cy="-60" r="18" fill="#ffd43b" opacity=".3"/>${cyl(-10, -72, 20, 24, '#e03131', 9)}<rect x="-10" y="-62" width="20" height="3" fill="#ffd43b"/></g>`;

/** A river across the whole map with a wooden bridge where the road crosses it. */
const river = (y: number) =>
  `<path d="M-900 ${y} C-600 ${y - 14} -300 ${y + 14} 0 ${y} S600 ${y - 14} 1500 ${y} V${y + 54} C1200 ${y + 66} 900 ${y + 42} 600 ${y + 54} S0 ${y + 68} -900 ${y + 54}Z" fill="#4dabf7" stroke="#e7f5ff" stroke-width="5"/>` +
  `<path d="M-900 ${y + 22} C-500 ${y + 14} -200 ${y + 32} 100 ${y + 24} S700 ${y + 18} 1500 ${y + 26}" fill="none" stroke="#a5d8ff" stroke-width="4" stroke-dasharray="26 22" opacity=".8"/>` +
  `<g><rect x="254" y="${y - 10}" width="92" height="78" rx="6" fill="#8d5524"/>${Array.from({ length: 6 }, (_, k) => `<rect x="258" y="${y - 6 + k * 12}" width="84" height="9" rx="2" fill="#c0874f"/>`).join('')}<rect x="248" y="${y - 16}" width="10" height="92" rx="4" fill="#6b3e1d"/><rect x="342" y="${y - 16}" width="10" height="92" rx="4" fill="#6b3e1d"/></g>`;

/** A maple in autumn colours, leaves falling. */
const maple = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 4, 42)}${cyl(-6, -44, 12, 48, '#7f4f24', 5)}${orb(-20, -60, 26, '#e8590c')}${orb(20, -62, 26, '#f76707')}${orb(0, -84, 30, '#fd7e14')}<path d="M40 -20 l6 4 -6 4 -6 -4z M-44 -8 l6 4 -6 4 -6 -4z" fill="#d9480f"/></g>`;

/** A snowman with a scarf. */
const snowman = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 4, 34)}${orb(0, -22, 26, '#fff')}${orb(0, -62, 18, '#fff')}${cyl(-16, -48, 32, 7, '#e03131', 3)}${cyl(6, -46, 7, 20, '#e03131', 3)}<circle cx="-6" cy="-66" r="2.5" fill="#212529"/><circle cx="6" cy="-66" r="2.5" fill="#212529"/><path d="M0 -61 l14 3 -14 3z" fill="#fd7e14"/>${cyl(-14, -92, 28, 6, '#343a40')}${cyl(-9, -108, 18, 18, '#343a40')}</g>`;

/** A pine under snow. */
const snowPine = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(0, 3, 32, 8)}${cyl(-5, -16, 10, 18, '#7f4f24')}${rounded('M0 -96 L-22 -58 H22Z M0 -74 L-30 -34 H30Z M0 -50 L-36 -12 H36Z', '#2b8a3e')}${rounded('M0 -96 L-12 -76 Q0 -70 12 -76Z M-18 -58 Q0 -50 18 -58 L12 -66 Q0 -60 -12 -66Z M-26 -34 Q0 -26 26 -34 L20 -42 Q0 -36 -20 -42Z', '#fff')}</g>`;

/** A red-capped mushroom house. */
const mushroomHouse = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${shadow(4, 4, 50, 11)}${cyl(-22, -44, 44, 46, '#fff4e6', 12)}<rect x="-8" y="-24" width="16" height="26" rx="8" fill="#a0522d"/><circle cx="12" cy="-32" r="6" fill="#74c0fc" stroke="#fff" stroke-width="2"/><path d="M-50 -40 Q0 -30 50 -40 Q0 -24 -50 -40Z" fill="#000" opacity=".25"/>${roof3('M-50 -40 Q-48 -96 0 -98 Q48 -96 50 -40 Z', '#e03131', 0, 0)}${orb(-22, -66, 9, '#fff')}${orb(14, -78, 11, '#fff')}${orb(30, -52, 6, '#fff')}</g>`;

type Palette = { grass: string; light: string; edge: string; bush: string; tree: string };
const PALETTES: Record<SceneKind, Palette> = {
  japan: { grass: '#8ce99a', light: '#b2f2bb', edge: '#69db7c', bush: '#40c057', tree: '#f783ac' },
  korea: { grass: '#94d82d', light: '#c0eb75', edge: '#74b816', bush: '#5c940d', tree: '#2b8a3e' },
  city: { grass: '#8ce99a', light: '#c3fae8', edge: '#51cf66', bush: '#37b24d', tree: '#40c057' },
  farm: { grass: '#a9e34b', light: '#d8f5a2', edge: '#82c91e', bush: '#5c940d', tree: '#40c057' },
  sea: { grass: '#ffe8a1', light: '#fff3bf', edge: '#ffd43b', bush: '#38d9a9', tree: '#20c997' },
  industry: { grass: '#c0eb75', light: '#e9fac8', edge: '#94d82d', bush: '#66a80f', tree: '#74b816' },
  night: { grass: '#2b8a3e', light: '#37b24d', edge: '#1f6e30', bush: '#1b5e20', tree: '#2f9e44' },
  meadow: { grass: '#8ce99a', light: '#d3f9d8', edge: '#69db7c', bush: '#37b24d', tree: '#51cf66' },
  autumn: { grass: '#ffc078', light: '#ffe8cc', edge: '#ffa94d', bush: '#e8590c', tree: '#f76707' },
  snow: { grass: '#e7f5ff', light: '#ffffff', edge: '#d0ebff', bush: '#a5d8ff', tree: '#74c0fc' },
  forest: { grass: '#69db7c', light: '#b2f2bb', edge: '#2f9e44', bush: '#2b8a3e', tree: '#237032' },
};

/**
 * Each kind's own landmarks, set in the side columns: nothing reaches into x 191-409,
 * where the road sways (at most 56px either side of the centre, levels 78px wide).
 */
function landmarks(kind: SceneKind): string {
  switch (kind) {
    case 'japan':
      return torii(132, 380) + cherry(455, 260, 1.1) + cherry(140, 700, 1) + lantern(470, 560) + lantern(130, 900) + cherry(460, 900, 0.9);
    case 'korea':
      return hanok(118, 400) + tieredPine(460, 300, 1.1) + tieredPine(130, 720, 0.9) + hanok(482, 760) + tieredPine(470, 960, 0.8);
    case 'city':
      return house(140, 330, '#fff0f6', '#e64980') + house(455, 520, '#e7f5ff', '#1c7ed6') + house(140, 760, '#fff9db', '#f08c00') + lamp(470, 260, true) + lamp(130, 560, true) + lamp(465, 900, true);
    case 'farm':
      return barn(138, 380) + `<g opacity=".55">${Array.from({ length: 5 }, (_, i) => `<path d="M418 ${600 + i * 18} H530" stroke="#e67700" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>` + ballTree(460, 300, 1, '#40c057', '#fa5252') + ballTree(130, 720, 1.1, '#40c057', '#ff922b') + fence(1000);
    case 'sea':
      return lighthouse(150, 420) + boat(470, 330) + `<path d="M430 640 q40 -30 80 0 v40 h-80z" fill="#4dabf7" opacity=".7"/>` + ballTree(130, 800, 1, '#20c997') + ballTree(470, 900, 0.9, '#20c997');
    case 'industry':
      return factory(118, 420, '#868e96') + crane(478, 700) + house(140, 860, '#f8f9fa', '#495057') + lamp(470, 300, true);
    case 'night':
      return lantern(140, 280) + lantern(470, 420) + lantern(130, 620) + lantern(465, 820) + fireworks(150, 120, '#f783ac', 0) + fireworks(460, 160, '#ffd43b', 1) + house(455, 640, '#364fc7', '#f59f00', 0.9);
    case 'autumn':
      return maple(136, 330, 1.1) + maple(466, 520) + house(140, 760, '#fff9db', '#c2255c') + maple(470, 880, 0.9) + lantern(470, 260);
    case 'snow':
      return snowman(150, 380) + snowPine(460, 300, 1.1) + snowPine(130, 680) + snowman(460, 760, 0.9) + snowPine(470, 950, 0.9) + house(140, 940, '#fff', '#1971c2', 0.9);
    case 'forest':
      return mushroomHouse(136, 380) + tieredPine(460, 280, 1.2, '#2b8a3e') + tieredPine(120, 660, 1.1, '#2f9e44') + mushroomHouse(460, 720, 0.9) + tieredPine(470, 960, 1, '#237032');
    default:
      return house(140, 360, '#fff0f6', '#7048e8') + ballTree(460, 300, 1.1, '#51cf66', '#fa5252') + ballTree(130, 700, 1) + lamp(470, 600) + flowerBed(440, 860, ['#f783ac', '#ffd43b', '#9775fa']);
  }
}

/**
 * One unit's ground, saga-map style: a grassy world with a lighter meadow down
 * the middle where the road runs, bushes, trees, flowers and the unit's
 * landmarks down both sides, and at the top a river with a bridge, where the
 * road crosses into the next unit.
 */
/** `withRiver` false: the web draws the river itself, across the seam between two units. */
export function sceneXml(kind: SceneKind, id: string, withRiver = true): string {
  const p = PALETTES[kind];
  const sideProps = [120, 230, 470, 560, 820, 930]
    .map((y, i) => (i % 2 ? bush(460 + (i % 3) * 10, y, 0.9, p.bush) : bush(140 - (i % 3) * 8, y + 40, 1, p.bush)))
    .join('');
  const flowers = flowerBed(150, 180, ['#ff8787', '#fff', '#ffd43b']) + flowerBed(432, 470, ['#f783ac', '#fff', '#74c0fc']) + flowerBed(150, 620, ['#ffd43b', '#fff', '#ff8787']) + flowerBed(436, 980, ['#b197fc', '#fff']);
  const body =
    `<defs><radialGradient id="m-${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${p.light}"/><stop offset="1" stop-color="${p.grass}"/></radialGradient></defs>` +
    // A lighter meadow down the middle, and soft mounds for depth.
    `<ellipse cx="300" cy="560" rx="210" ry="520" fill="url(#m-${id})"/>` +
    // Raised hills, not flat patches: a dome lit from above, a rim of light, and a soft shadow at its foot.
    `<defs><linearGradient id="h-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.light}"/><stop offset="1" stop-color="${p.grass}"/></linearGradient></defs>` +
    [[60, 300, 90], [540, 520, 100], [70, 860, 110], [530, 120, 80]].map(([x, y, r]) => {
      const w = r * 1.4, h = r * 0.75;
      return `<ellipse cx="${x}" cy="${y}" rx="${w * 1.05}" ry="${h * 0.22}" fill="#000" opacity=".12"/>` +
        `<path d="M${x - w} ${y} A${w} ${h} 0 0 1 ${x + w} ${y} Z" fill="url(#h-${id})"/>` +
        `<path d="M${x - w * 0.8} ${y - h * 0.55} A${w} ${h} 0 0 1 ${x + w * 0.3} ${y - h * 0.97}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>`;
    }).join('') +
    sideProps +
    flowers +
    landmarks(kind);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-600 0 1800 1000" preserveAspectRatio="xMidYMin slice" width="100%" height="100%">${DEFS3}<rect x="-600" width="1800" height="1000" fill="${p.grass}"/><g transform="scale(-1 1)">${body}</g>${body}<g transform="translate(1200 0) scale(-1 1)">${body}</g>${withRiver ? river(18) : ''}</svg>`;
}

/** A unit's scene as a CSS background image (web), for drawing at 1:1, repeated: size it 1800px by 1000px. */
export const sceneImage = (unitId: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(sceneXml(UNIT_SCENE_KIND[unitId] ?? 'meadow', unitId, false))}")`;

/** Puffy clouds for the sky over the map, web and mobile: circles [x, y, r] round each cloud's middle. */
export const CLOUD_PUFFS: [number, number, number][][] = [
  [[-24, 3, 11], [-9, -2, 15], [8, -5, 16], [25, 1, 12], [0, 5, 12], [-14, 6, 9], [16, 6, 10]], // wide
  [[-15, 3, 11], [0, -6, 16], [15, 2, 12], [-4, 6, 10], [8, 6, 9]], // tall
  [[-11, 2, 9], [2, -3, 12], [13, 3, 8], [0, 5, 8]], // small
];

/**
 * The sky's clouds in a strip 2400 wide (x from -1200, its middle at the screen's middle) whose horizon
 * is at y 78: [x, y, scale, shape]. All sit between y 30 and 66, inside even a short phone's sky.
 */
export const SKY_CLOUDS: [number, number, number, number][] = [
  [-120, 52, 0.55, 0], [60, 38, 0.4, 2], [150, 58, 0.45, 1], [-60, 36, 0.35, 2],
  [-420, 46, 0.6, 1], [360, 44, 0.55, 0], [640, 54, 0.6, 2], [-700, 52, 0.55, 0],
  [880, 40, 0.5, 1], [-960, 42, 0.5, 2], [1080, 52, 0.55, 0], [-1140, 56, 0.6, 1],
];

/**
 * Where stop `i` of unit `seed` sits across the map, from -1 (left) to 1
 * (right): every unit snakes its own way, like a Candy Crush map. Stop 0 is
 * centred, so the track joins the unit below; the unit test is centred by its caller.
 */
export function windAt(seed: number, i: number): number {
  if (i === 0) return 0;
  const f = 0.55 + ((seed * 0.37) % 0.55);
  const sign = seed % 2 ? 1 : -1;
  const v = Math.sin(i * f) * 0.85 + Math.sin(i * f * 2.3 + seed) * 0.3 - Math.sin(seed) * 0.3 * (i === 1 ? 1 : 0);
  return Math.max(-1, Math.min(1, sign * v));
}
