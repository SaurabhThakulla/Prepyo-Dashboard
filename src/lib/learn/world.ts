/**
 * The Learn map's geometry, shared by the page and by the renderer that makes its pictures
 * (scripts/learn-world, which models each place in 3D): the levels sit on the road only because
 * both read it from here. After changing a number here, render the pictures again.
 * Heights called `v` are pixels up from the foot of a unit.
 */
export type SceneId =
  | 'cafe-street' | 'library-village' | 'bakery-street' | 'clocktower-square' | 'lavender-village' | 'tulip-garden' | 'garden-maze'
  | 'castle-valley' | 'canal-town' | 'seaside' | 'autumn-park' | 'snowy-mountains' | 'sky-castle';
export type Hour = 'morning' | 'noon' | 'gold' | 'sunset' | 'dusk' | 'night';
export type Layout = 'phone' | 'wide';
/** How long a unit's road is: 13 to 15 levels, the castle's 14 to 19, or a work course's 26. */
export type Length = 'normal' | 'castle' | 'long';

export const SCENE_HOUR: Record<SceneId, Hour> = {
  'cafe-street': 'morning', 'library-village': 'morning', 'bakery-street': 'morning', 'clocktower-square': 'noon', 'tulip-garden': 'noon',
  'lavender-village': 'gold', 'garden-maze': 'gold', 'castle-valley': 'gold', 'autumn-park': 'gold', 'canal-town': 'sunset', seaside: 'sunset',
  'snowy-mountains': 'dusk', 'sky-castle': 'night',
};

/** The colour of a place's ground, shown until its picture has loaded. */
export const groundOf = (scene: SceneId) =>
  ({ seaside: '#dcae8a', 'canal-town': '#a08a5c', 'autumn-park': '#c0b060', 'snowy-mountains': '#c4bce0', 'sky-castle': '#8a68cc' } as Partial<Record<SceneId, string>>)[scene] ?? '#a9cc70';

/** `scale`: phones see the place from further off. `amp`: how far the road swings. `first`: the first level's height, clear of the gate. */
export const LAYOUTS = {
  wide: { width: 2560, scale: 1, amp: 300, first: 470, heights: { normal: 1910, castle: 2250, long: 2950 } },
  phone: { width: 720, scale: 0.74, amp: 104, first: 525, heights: { normal: 2060, castle: 2420, long: 3200 } },
} satisfies Record<Layout, { width: number; scale: number; amp: number; first: number; heights: Record<Length, number> }>;

export const layoutFor = (width: number): Layout => (width < LAYOUTS.phone.width ? 'phone' : 'wide');
export const lengthFor = (scene: SceneId, levels: number): Length => (scene === 'sky-castle' ? 'castle' : levels > 15 ? 'long' : 'normal');

/** How far right of the middle the road runs at height `v`: straight under the gate, then winding. */
export function roadAt(layout: Layout, v: number): number {
  const { scale, amp } = LAYOUTS[layout], up = v / scale - 380;
  if (up <= 0) return 0;
  const start = Math.min(1, up / 140);
  return amp * start * start * (3 - 2 * start) * Math.sin(up / 132);
}

/** The height of level `i` of `count`: evenly up the road, the last one just under the horizon. */
export function levelHeight(layout: Layout, length: Length, i: number, count: number): number {
  const { first, heights } = LAYOUTS[layout];
  return first + ((heights[length] - 330 - first) * i) / (count - 1);
}

const file = (name: string) => `/learn-world/${name}.webp`;
export const sceneImage = (scene: SceneId, layout: Layout, length: Length) => file(`${scene}-${layout}${length === 'long' ? '-long' : ''}`);
export const cloudImage = (kind: 'bank' | 'puff', hour: Hour) => file(`${kind}-${hour}`);
export const CLOUD_BANK = 200;
