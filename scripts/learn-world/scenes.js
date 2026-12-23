// One entry per place on the Learn map: its ground, its light and what stands in it.
import * as P from './props.js';

const day = { from: [-0.75, 0.95, 0.62], sun: '#ffe2b0', sunPower: 3.0, sky: '#d5e6ff', skyLight: '#e2ecff', skyPower: 1.5, bounce: '#f0e3c4', fill: 0.95, exposure: 1.12, skyTop: '#4fa8ef', skyLow: '#ffeccf', haze: '#ffe6c4' };
/** The hours of the day a scene can stand in. */
export const LIGHTS = {
  morning: day,
  noon: { ...day, from: [0.55, 1.15, 0.6], sun: '#fff0d2', skyTop: '#3f9df0', skyLow: '#d9f0ff', haze: '#dcefff' },
  gold: { ...day, from: [0.95, 0.72, 0.5], sun: '#ffc987', sunPower: 3.3, sky: '#dcdcff', skyLight: '#e8dcff', bounce: '#ffd9b0', skyTop: '#6aa6e8', skyLow: '#ffdca6', haze: '#ffd9a8' },
  sunset: { ...day, from: [-1, 0.5, 0.5], sun: '#ff9f5e', sunPower: 3.3, sky: '#c9b8f0', skyLight: '#c7b6f5', skyPower: 1.35, bounce: '#ffb7a0', fill: 0.8, skyTop: '#6f6fcf', skyLow: '#ffb48a', haze: '#ffb596', night: true, lampPower: 3.4, exposure: 1.1 },
  dusk: { ...day, from: [0.9, 0.62, 0.55], sun: '#ffb3b8', sunPower: 1.7, sky: '#a9b6f5', skyLight: '#a5b4ff', skyPower: 1.45, bounce: '#c9b4ea', fill: 0.75, skyTop: '#3d4fa8', skyLow: '#f3b6cf', haze: '#d9b3dc', night: true, lampPower: 9, exposure: 1.05 },
  night: { ...day, from: [-0.6, 0.9, 0.6], sun: '#b9c4ff', sunPower: 1.7, sky: '#8f8cf0', skyLight: '#8d93ff', skyPower: 1.2, bounce: '#c08ae0', fill: 0.8, skyTop: '#161a55', skyLow: '#8a63c9', haze: '#7f62c4', night: true, lampPower: 11, exposure: 1.1 },
};

/**
 * Finds room for things: big ones first. A thing keeps clear of the road and of the ground behind it that it would hide, and of its neighbours.
 */
function placer(ctx) {
  const taken = [];
  const free = (x, z, r, tall) => {
    const reach = (tall * ctx.COS) / ctx.SIN;
    for (const [lx, lz] of ctx.line) if (lz < z + r * 0.8 + 1 && lz > z - reach - 1.1 && Math.abs(lx - x) < r + 1.35) return false;
    return taken.every(t => Math.hypot(t[0] - x, (t[1] - z) * 0.8) > t[2] + r);
  };
  const put = (x, z, r, tall, draw, o = {}) => { if (!free(x, z, r, tall) || (!o.wet && [-r, 0, r].some(d => ctx.wet(x + d, z) || ctx.wet(x, z + d)))) return false; taken.push([x, z, r]); ctx.k.at(x, ctx.height(x, z) - 0.05, z, draw, o); return true; };
  const many = (n, r, tall, draw, { near = 0, far = 99, from = 0.5, to = ctx.EDGE - 8, tries = 30, place } = {}) => {
    n = Math.round(n * ctx.area * (ctx.phone ? 1.2 : 1));
    for (let i = 0, t = 0; i < n && t < n * tries; t++) { const z = ctx.k.rand(to, from), x = ctx.k.rand(-ctx.halfW, ctx.halfW), d = Math.abs(x - ctx.roadX(z)); if (d < near || d > far) continue; if (put(x, z, r, tall, draw)) { i++; place?.(x, z); } }
  };
  /** The place's own building, at the far end on the side the road leaves free. */
  const landmark = (r, tall, draw, { s = 1, dz = 3.2 } = {}) => {
    for (let z = ctx.EDGE + dz; z > ctx.EDGE - 5; z -= 0.5) for (const x of ctx.phone ? [-5, 5, -5.7, 5.7, -6.4, 6.4] : [-9.5, 9.5, -12, 12]) if (free(x, z, r, tall * 0.8)) { taken.push([x, z, r]); ctx.k.at(x, ctx.height(x, z) - 0.05, z, draw, { s, ry: x > 0 ? -0.18 : 0.18 }); return; }
    // No room beside the road (a phone's picture is narrow): it stands on the horizon, where the road ends.
    const z = ctx.EDGE - 0.5, x = -Math.sign(ctx.roadX(z)) * 2.9;
    taken.push([x, z, r * 0.7]); ctx.k.at(x, ctx.height(x, z) - 0.1, z, draw, { s: s * 0.68 });
  };
  /** Buildings along both sides of the road, spaced so each front is seen. */
  const street = (r, tall, draw, { step = 9.4, gap = 7.5, start = -3, first = 4.4 } = {}) => {
    for (let z = start; z > ctx.EDGE + 4; z -= step) for (const s of [-1, 1]) for (let i = 0, x = ctx.roadX(z) + s * (first + ctx.k.rand(0, 1.5)); Math.abs(x) < ctx.halfW + 1 && i < 26; x += s * 0.7, i++) if (ctx.k.r() > 0.12 && put(x, z + ctx.k.rand(-3, 3), r, tall, draw, { ry: -s * ctx.k.rand(0.05, 0.3) })) x += s * gap;
  };
  return { put, many, landmark, street };
}

const STONE = { bed: '#b9946a', kerb: '#cdbfae', stones: ['#e3cba6', '#d8b98d', '#eedcc0', '#cfae86', '#e6d2b5'] };
/** Water across the picture at each of `rows` (pixels up from its foot, where the road runs straight up). */
const river = (rows, shallow, deep, half = 1.5, sand = '#d2bd92') => ({ back, H }) => {
  const at = [...rows, ...rows.map(v => v + 829 * rows.length), ...rows.map(v => v + 1658 * rows.length)].filter(v => v < H - 420).map(back), d = (x, z) => Math.min(...at.map(c => Math.abs(z - c - Math.sin(x * 0.3) * 0.25)));
  return { y: -0.4, shallow, deep, sand, river: at, dip: (x, z) => Math.max(0, Math.min(1.5, (half + 0.35 - d(x, z)) * 2.4)), shore: (x, z, wide = 0) => Math.max(0, Math.min(1, wide ? (half + 0.9 + wide - d(x, z)) / wide : (half + 0.9 - d(x, z)) * 2)) };
};
const crossings = ctx => ctx.river.forEach(z => ctx.k.at(ctx.roadX(z), ctx.fall(z), z, () => P.bridge(ctx.k, 4.6)));
/** The small things every green place has. */
function dress(ctx, many, petals) {
  const { k, lit } = ctx;
  many(12, 1, 3.2, () => P.lamp(k, lit), { near: 1.7, far: 4.6 }); many(9, 0.95, 1, () => P.bench(k), { near: 2.2 }); many(16, 0.45, 1, () => P.pot(k, k.pick(petals), 1.15), { near: 1.6, far: 4 });
  many(40, 0.7, 0.8, () => P.bush(k, k.pick(['#4f9a48', '#69ab4a']), k.pick([...petals, undefined]), k.rand(0.8, 1.15))); many(70, 0.55, 0.3, () => P.flowers(k, petals)); many(14, 0.5, 0.3, () => P.rock(k, 0.8));
}
/** Flower fields in the open ground. */
function plots(ctx, many, colors, kind) {
  const { k } = ctx; let i = 0;
  many(ctx.phone ? 14 : 34, 2.45, 0.5, () => {}, { tries: 90, place: (x, z) => P.field(k, ctx, x, z + 2, 6.4, 4.4, colors[i++ % colors.length], { kind }) });
}

export const SCENES = {
  'cafe-street': {
    seed: 7, ground: ['#8fbf6a', '#b4d07c'], grass: ['#cbe08e', '#84b566', '#a5cc74'],
    road: { bed: '#b9946a', kerb: '#cdbfae', stones: ['#e3cba6', '#d8b98d', '#eedcc0', '#cfae86', '#e6d2b5'] },
    build(ctx) {
      const { k, lit } = ctx, { many, street } = placer(ctx);
      const looks = [
        { wall: '#f7dcb4', roof: '#5b6f94', cloth: '#d8443c', shutter: '#4f86a8', flower: '#ff5a78' }, { wall: '#f3b9a4', roof: '#7a5a72', cloth: '#2f9488', shutter: '#fff4e0', flower: '#ffffff' },
        { wall: '#cfe2ea', roof: '#a4543f', cloth: '#e58a2b', shutter: '#3f6f8f', flower: '#ff8c42' }, { wall: '#fbe7a6', roof: '#56698a', cloth: '#3b7fb5', shutter: '#5a9a78', flower: '#d95bd0' }, { wall: '#e9d3ef', roof: '#6a5a86', cloth: '#c43f6a', shutter: '#7a5a9a', flower: '#ffd23f' },
      ];
      let n = 0;
      const house = () => { const o = looks[n++ % looks.length]; P.townHouse(k, { ...o, lit, floors: n % 3 === 0 ? 1 : 2 }); P.ivy(k, -1.75, 0.2, 1.42, 1.0, 3.1); };
      street(2.15, 6.6, house);
      many(5, 1.7, 2.6, () => P.fountain(k)); many(4, 1.5, 3, () => P.cart(k, k.pick(['#d8443c', '#2f9488'])), { near: 2.6 });
      many(18, 1.35, 2.6, () => P.parasolTable(k, k.pick(['#d8443c', '#2f9488', '#e58a2b', '#3b7fb5'])), { near: 2.5 });
      many(22, 1.15, 3.9, () => P.tree(k, k.pick(['#5fae45', '#79bb48', '#4e9e52', '#f29bb8']), k.rand(1.05, 1.35)));
      many(12, 1, 3.2, () => P.lamp(k, lit), { near: 1.7, far: 4.6 }); many(8, 0.95, 1, () => P.bench(k), { near: 2.2 });
      many(18, 0.45, 1, () => P.pot(k, k.pick(['#ff5a78', '#ffd23f', '#ffffff', '#d95bd0']), 1.15), { near: 1.6, far: 4 });
      many(40, 0.7, 0.8, () => P.bush(k, k.pick(['#4f9a48', '#69ab4a']), k.pick(['#ff5a78', '#ffffff', '#ffd23f', undefined]), k.rand(0.8, 1.15)));
      many(60, 0.55, 0.3, () => P.flowers(k, ['#ff5a78', '#ffd23f', '#ffffff', '#b46be0'])); many(14, 0.5, 0.3, () => P.rock(k, 0.8));
      P.sky(ctx, { balloons: [['#d8443c', '#fff3dc'], ['#3b7fb5', '#ffd23f']] });
    },
  },

  'library-village': {
    seed: 21, ground: ['#8fbf6a', '#b4d07c'], grass: ['#cbe08e', '#84b566', '#a5cc74'], road: STONE,
    build(ctx) {
      const { k, lit } = ctx, { many, street, landmark } = placer(ctx); let n = 0;
      landmark(3.4, 6.5, () => P.library(k, { lit }));
      const looks = [['#fff1d8', '#c4694a', '#3b7fb5', '#ff5a78'], ['#f6dcc0', '#4f8f8a', '#d8443c', '#ffd23f'], ['#e3ecd8', '#8a5b7a', '#e58a2b', '#ffffff'], ['#fbe3e0', '#5a78a8', '#2f9488', '#d95bd0']];
      street(2, 4.4, () => { const [wall, roof, door, flower] = looks[n++ % 4]; P.cottage(k, { wall, roof, door, flower, lit }); });
      many(16, 0.9, 1.6, () => P.books(k, k.rand(0.9, 1.25)), { near: 2 }); many(26, 1.15, 3.9, () => P.tree(k, k.pick(['#5fae45', '#79bb48', '#4e9e52', '#e7b13f']), k.rand(1.05, 1.35)));
      dress(ctx, many, ['#ff5a78', '#ffd23f', '#ffffff', '#6f8fe0']); P.sky(ctx, { balloons: [['#3b7fb5', '#fff3dc']] });
    },
  },
  'bakery-street': {
    seed: 34, ground: ['#9cc46c', '#c2d67e'], grass: ['#d5e596', '#90bb68', '#b0d078'],
    road: { bed: '#c08a5e', kerb: '#fff0dc', stones: ['#f2cfa0', '#e9bb88', '#f7dfc0', '#e2ae7c', '#f0c79a'] },
    build(ctx) {
      const { k, lit } = ctx, { many, street, landmark } = placer(ctx); let n = 0;
      landmark(2.9, 5, () => P.windmill(k, { roof: '#b5653c', trim: '#8a4f2c' }), { s: 1.25 });
      const looks = [['#ffe0c0', '#a4543f', '#e58a2b', '#fff4e0', '#ff5a78'], ['#fff0cf', '#7a4a3a', '#d8443c', '#c98247', '#ffffff'], ['#f9cfc0', '#8a5a4a', '#8a4f8a', '#fff4e0', '#ffd23f'], ['#e6efd6', '#a86a3f', '#2f9488', '#7a9a5a', '#ff8c42']];
      street(2.6, 5.2, () => { const [wall, roof, cloth, shutter, flower] = looks[n++ % 4]; P.bakery(k, { wall, roof, cloth, shutter, flower, lit }); }, { gap: 8.4 });
      many(12, 1.5, 3, () => P.breadStall(k, k.pick(['#d8443c', '#e58a2b', '#2f9488'])), { near: 2.6 }); many(12, 0.65, 1.6, () => P.baguettes(k), { near: 1.8, far: 6 }); many(12, 1.35, 2.6, () => P.parasolTable(k, k.pick(['#d8443c', '#e58a2b'])), { near: 2.5 });
      many(20, 1.15, 3.9, () => P.tree(k, k.pick(['#6fb045', '#8abb48', '#f2b04a']), k.rand(1.05, 1.35))); dress(ctx, many, ['#ff8c42', '#ffd23f', '#ffffff', '#ff5a78']); P.sky(ctx, { balloons: [['#e58a2b', '#fff3dc']] });
    },
  },
  'clocktower-square': {
    seed: 8, ground: ['#86bd68', '#abd07a'], grass: ['#c3e08a', '#7bb262', '#9dca70'], road: { bed: '#9aa0a8', kerb: '#f4f1ea', stones: ['#d9dbe0', '#c9cdd6', '#e8e6e2', '#bfc5d0', '#dfd8cc'] },
    build(ctx) {
      const { k, lit } = ctx, { many, street, landmark } = placer(ctx); let n = 0;
      landmark(2.7, 13, () => P.clockTower(k, { lit }), { s: 0.95, dz: 9 });
      const looks = [['#f3c9a8', '#4f7f9c', '#3b7fb5', '#fff4e0', '#ff5a78'], ['#f8e6b8', '#a4543f', '#2f9488', '#4f86a8', '#ffffff'], ['#d3e3d0', '#5b6f94', '#d8443c', '#5a9a78', '#ffd23f'], ['#eccfd8', '#4f7f9c', '#8a5bb0', '#fff4e0', '#ff8c42']];
      street(2.15, 6.6, () => { const [wall, roof, cloth, shutter, flower] = looks[n++ % 4]; P.townHouse(k, { wall, roof, cloth, shutter, flower, lit, floors: n % 2 ? 2 : 1 }); });
      many(6, 1.7, 2.6, () => P.fountain(k)); many(10, 0.8, 3, () => P.topiary(k, '#4f9a48'), { near: 2 }); many(12, 1.35, 2.6, () => P.parasolTable(k, k.pick(['#3b7fb5', '#d8443c', '#ffd23f'])), { near: 2.5 });
      many(22, 1.15, 3.9, () => P.tree(k, k.pick(['#5fae45', '#4e9e52', '#79bb48']), k.rand(1.05, 1.35))); dress(ctx, many, ['#ff5a78', '#ffd23f', '#ffffff', '#5f8fe8']);
      P.sky(ctx, { balloons: [['#ffd23f', '#d8443c'], ['#2f9488', '#fff3dc']] });
    },
  },
  'lavender-village': {
    seed: 13, ground: ['#a3b872', '#c9cd86'], grass: ['#d8dc9a', '#9ab56a', '#b9c97c'], road: { bed: '#c9a676', kerb: '#e9ddc6', stones: ['#efdcb8', '#e6cda4', '#f5e8cf', '#dcc096', '#ead6b4'] },
    build(ctx) {
      const { k, lit } = ctx, { many, street, landmark } = placer(ctx); let n = 0;
      landmark(2.4, 5.6, () => P.windmill(k, { wall: '#f6e2c0', roof: '#8a5bb0', trim: '#7a5a9a' }), { s: 1.2 });
      const looks = [['#f3dcb6', '#c4774a', '#7a6ab0', '#b46be0'], ['#ecd2ae', '#b5653c', '#5f86b0', '#ffffff'], ['#f8e8cc', '#c98a5a', '#8a5bb0', '#ff8fb0']];
      street(2.1, 4.4, () => { const [wall, roof, door, flower] = looks[n++ % 3]; P.cottage(k, { wall, roof, door, flower, lit, beams: false }); }, { step: 12.5, gap: 10 });
      plots(ctx, many, ['#8a66cf', '#9a78dc', '#7a58c4'], 'lavender'); many(22, 0.62, 4, () => P.pine(k, '#4f8a55', false, 0.95)); many(8, 1, 1.4, () => P.hay(k)); dress(ctx, many, ['#b46be0', '#ffffff', '#ffd23f', '#d95bd0']);
      P.sky(ctx, { balloons: [['#8a66cf', '#fff3dc']] });
    },
  },
  'tulip-garden': {
    seed: 17, ground: ['#86bd68', '#abd07a'], grass: ['#c3e08a', '#7bb262', '#9dca70'], road: STONE,
    build(ctx) {
      const { k, lit } = ctx, { many, street, landmark } = placer(ctx); let n = 0;
      landmark(2.4, 6, () => P.windmill(k), { s: 1.4 });
      const looks = [['#fff3df', '#c4553c', '#3f7fa8', '#ff5a78'], ['#dcebf2', '#3f6f9c', '#d8443c', '#ffd23f'], ['#fbe3c0', '#4f8f6a', '#e58a2b', '#ffffff']];
      street(2.1, 4.4, () => { const [wall, roof, door, flower] = looks[n++ % 3]; if (n % 4 === 0) P.windmill(k, { roof: '#3f7fa8', trim: '#c4553c' }); else P.cottage(k, { wall, roof, door, flower, lit }); }, { step: 13, gap: 10 });
      plots(ctx, many, [['#ff4f6d'], ['#ffc93c'], ['#ff8fc0'], ['#ffffff', '#ff4f6d'], ['#b46be0'], ['#ff8a3c', '#ffc93c']], 'tulip'); many(18, 1.15, 3.9, () => P.tree(k, k.pick(['#5fae45', '#79bb48', '#f29bb8']), k.rand(1, 1.3))); dress(ctx, many, ['#ff5a78', '#ffd23f', '#ffffff', '#b46be0']);
      P.sky(ctx, { balloons: [['#ff4f6d', '#ffffff'], ['#ffc93c', '#ff8a3c']] });
    },
  },
  'garden-maze': {
    seed: 26, ground: ['#8cbf66', '#b4d07a'], grass: ['#cbe08a', '#84b562', '#a5cc70'], road: { bed: '#c9a676', kerb: '#fff6e6', stones: ['#f3e0bc', '#ead0a6', '#f9ecd4', '#e0c398', '#efdab6'] },
    build(ctx) {
      const { k } = ctx, { put, many, landmark } = placer(ctx); let n = 0;
      landmark(3, 5, () => P.gazebo(k), { s: 1.35 });
      many(5, 1.7, 2.6, () => P.fountain(k), { near: 3 });
      // Rows of hedge with openings, turned at the corners, like the walls of a maze.
      for (let z = -2.2; z > ctx.EDGE - 2; z -= 3.45) for (let x = -ctx.halfW; x < ctx.halfW; x += 3.3) { n++; const c = k.pick(['#3f8a42', '#4a9548', '#458f3f']), f = n % 5 === 0 ? k.pick(['#ff5a78', '#ffffff', '#ff8fc0']) : undefined; if (k.r() < 0.18) continue; if (k.r() < 0.72) { if (put(x, z, 1.32, 1.3, () => P.hedge(k, 3.4, 1.35, 0.85, c, { flower: f }))) continue; } put(x, z - 0.4, 1.05, 1.4, () => P.hedge(k, 0.85, 1.35, 3, c, { flower: f })); }
      many(26, 0.6, 2.7, () => P.topiary(k, '#4a9a45'), { near: 1.7 }); many(10, 0.95, 1, () => P.bench(k), { near: 2.2 }); many(22, 0.45, 1, () => P.pot(k, k.pick(['#ff5a78', '#ffd23f', '#ffffff']), 1.15, '#e6ddd0'), { near: 1.6, far: 5 }); many(60, 0.5, 0.3, () => P.flowers(k, ['#ff5a78', '#ffd23f', '#ffffff', '#ff8fc0']));
      P.sky(ctx, {});
    },
  },
  'castle-valley': {
    seed: 42, ground: ['#7fb562', '#a8cc74'], grass: ['#bfdc84', '#74aa5a', '#97c46a'], road: STONE, hills: 1.35, water: river([1002], '#8fdcec', '#4fa8d4'),
    build(ctx) {
      const { k, lit } = ctx, { many, street, landmark } = placer(ctx); let n = 0;
      crossings(ctx); landmark(4.4, 11, () => P.castle(k, { wall: '#e9dcc4', roof: '#4f6fb0', flag: '#d8443c', lit }), { s: ctx.phone ? 0.78 : 1, dz: 7 });
      const looks = [['#f3e2c4', '#b5653c', '#3b7fb5', '#ff5a78'], ['#ead6b8', '#5a7a9c', '#d8443c', '#ffffff'], ['#f6e9d4', '#7a8a4a', '#e58a2b', '#ffd23f']];
      street(2.1, 4.4, () => { const [wall, roof, door, flower] = looks[n++ % 3]; P.cottage(k, { wall, roof, door, flower, lit }); }, { step: 11, gap: 9 });
      many(34, 0.95, 4.6, () => P.pine(k, k.pick(['#3f8a52', '#4a9558']), false, k.rand(0.9, 1.2))); many(18, 1.15, 3.9, () => P.tree(k, k.pick(['#6fb045', '#f29bb8', '#8abb48']), k.rand(1, 1.3))); many(16, 0.9, 0.7, () => P.rock(k, 1.4)); dress(ctx, many, ['#ff5a78', '#ffd23f', '#ffffff', '#6f8fe0']);
      P.sky(ctx, { mountains: '#8fa3c4', balloons: [['#d8443c', '#ffd23f']] });
    },
  },
  'canal-town': {
    seed: 51, ground: ['#9cab6e', '#bcc084'], grass: ['#cfd08e', '#93a968'], road: { bed: '#a8876a', kerb: '#efe2cf', stones: ['#dcb796', '#cfa582', '#e8cbae', '#c4977a', '#d9b08e'] }, hills: 0.35, water: river([587, 1417], '#8fd0dc', '#5a92bc', 2.0, '#b8a58c'), bare: () => false,
    build(ctx) {
      const { k, lit } = ctx, { many, street, landmark } = placer(ctx); let n = 0;
      crossings(ctx); landmark(2.4, 9, () => P.clockTower(k, { lit, wall: '#d98f6f', roof: '#4a6a7a' }), { s: 0.72, dz: 6 });
      const walls = ['#c9614a', '#e8b06a', '#5f8fa8', '#d98a8a', '#8aa87a', '#e9d3a8', '#a86a8a'], doors = ['#2f5f7f', '#8a3f3a', '#2f6f5a', '#e0a43c'];
      street(1.5, 5.6, () => P.canalHouse(k, { wall: walls[n % 7], door: doors[n++ % 4], lit, flower: k.pick(['#ff5a78', '#ffd23f', '#ffffff']) }), { step: 7.6, gap: 2.6, first: 3.8 });
      ctx.river.forEach(z => { for (let x = -ctx.halfW + 2; x < ctx.halfW; x += k.rand(4, 6.5)) if (ctx.roadDist(x, z) > 3) k.at(x, ctx.waterY + 0.02, z + k.rand(-0.5, 0.5), () => P.boat(k, k.pick(['#d8443c', '#3b7fb5', '#2f9488', '#e58a2b']), k.r() < 0.4 ? k.pick(['#ffe0b0', '#ff9f7a']) : undefined, 0.95)); });
      many(24, 1, 3.2, () => P.lamp(k, lit), { near: 1.7, far: 9 }); many(18, 1.15, 3.9, () => P.tree(k, k.pick(['#7fa84a', '#c9a23f', '#5f9a52']), k.rand(0.95, 1.2))); many(10, 1.35, 2.6, () => P.parasolTable(k, k.pick(['#d8443c', '#3b7fb5'])), { near: 2.5 }); many(34, 0.45, 1, () => P.pot(k, k.pick(['#ff5a78', '#ffd23f', '#ffffff', '#d95bd0']), 1.1), { near: 1.6 }); many(10, 0.95, 1, () => P.bench(k), { near: 2.1 }); many(24, 0.7, 0.8, () => P.bush(k, '#5f9a4c', '#ff8fb0', 0.9));
      P.sky(ctx, { cloud: '#ffe9e0' });
    },
  },
  seaside: {
    seed: 63, ground: ['#efd5a0', '#f7e3b8'], road: { bed: '#a9774a', kerb: '#fff3dc', stones: ['#d9a56c', '#cb945a', '#e3b680', '#bf8650', '#d29d64'] }, hills: 0.6,
    water: ({ phone }) => { const shore = z => (phone ? 4.5 : 11) + Math.sin(z * 0.23) * (phone ? 0.5 : 1.2), far = 9; return { y: -0.42, shallow: '#b0f0e4', deep: '#58aed4', sand: '#d9b98a', dip: (x, z) => { const d = x - shore(z); return d > -1 ? Math.min(2.2, (d + 1) * 0.42) : 0; }, shore: (x, z, wide) => (wide && x > shore(z) - 1 ? 1 : Math.max(0, 1 - Math.abs(x - shore(z)) / 1.4)), river: [], coast: shore, far }; },
    build(ctx) {
      const { k, lit } = ctx, { put, many, street } = placer(ctx); let n = 0;
      const coast = z => (ctx.phone ? 4.5 : 11) + Math.sin(z * 0.23) * (ctx.phone ? 0.5 : 1.2);
      { const z = ctx.EDGE + 4, x = -(ctx.phone ? 5 : 9); put(x, z, 2, 8, () => P.lighthouse(k, lit), { s: ctx.phone ? 0.85 : 1.05 }); }
      for (let z = 1; z > ctx.EDGE - 9; z -= 0.09) for (const [d, s] of [[0.1, 0.13], [0.75, 0.08]]) { const x = coast(z) + d + Math.sin(z * 1.9) * 0.16 + k.rand(-0.09, 0.09); k.one('snow', '#ffffff', x, ctx.fall(z) + ctx.waterY + 0.07, z, { s: [s * k.rand(0.7, 1.5), 0.035, s] }); }
      for (let z = -4; z > ctx.EDGE - 4; z -= k.rand(4.5, 6.5)) for (let x = coast(z) + (ctx.phone ? 2.4 : 3); x < ctx.halfW; x += k.rand(5, 8)) k.at(x, ctx.fall(z) + ctx.waterY, z + k.rand(-1, 1), () => P.boat(k, k.pick(['#d8443c', '#3b7fb5', '#2f9488', '#fffaf0']), k.pick(['#ffd9a0', '#ff8f6a', '#fff3dc', '#8fd0e0']), k.rand(0.9, 1.3)));
      const looks = [['#dff1f7', '#e4776a', '#3d9fc4'], ['#fff6e6', '#3d9fc4', '#e4776a'], ['#ffe1d6', '#5a8fb0', '#2f9488']]; street(2.1, 4.4, () => { const [wall, roof, door] = looks[n++ % 3]; P.cottage(k, { wall, roof, door, flower: '#ff5a78', lit, beams: false }); }, { step: 13, gap: 9 });
      many(12, 1.05, 2.6, () => P.beachHut(k, k.pick(['#e4576a', '#3d9fc4', '#ffc93c', '#2f9488'])), { near: 2.4 }); many(20, 0.8, 4.2, () => P.palm(k, k.rand(0.95, 1.25))); many(14, 1.4, 2.4, () => P.umbrella(k, k.pick(['#e4576a', '#3d9fc4', '#ffc93c', '#2f9488'])), { near: 2.4 }); many(12, 1, 3.2, () => P.lamp(k, lit), { near: 1.7, far: 4.6 });
      many(50, 0.3, 0.1, () => P.shell(k)); many(14, 0.7, 0.6, () => P.rock(k, 1.1, '#b8a596')); many(26, 0.6, 0.7, () => { for (let i = 0; i < 26; i++) k.one('blade', k.pick(['#a9b86a', '#c4c47a', '#8fa85a']), k.rand(-0.3, 0.3), 0, k.rand(-0.2, 0.2), { ry: k.rand(-1.5, 1.5), s: [0.07, k.rand(0.4, 0.75), 0.5] }); });
      P.sky(ctx, { cloud: '#ffe4d6' });
    },
  },
  'autumn-park': {
    seed: 74, ground: ['#a8ad5e', '#cfbd6c'], grass: ['#e0c878', '#b59a4a', '#cfae58'], road: STONE, water: river([1002], '#9fd0d8', '#5f9cb8', 1.7, '#b89a6a'),
    build(ctx) {
      const { k, lit } = ctx, { many, landmark, street } = placer(ctx), reds = ['#e2572e', '#f08a2c', '#f2b33a', '#c93f3a', '#e8a03a']; let n = 0;
      crossings(ctx); landmark(3, 5, () => P.gazebo(k, '#a4543f'), { s: 1.35 });
      street(2.1, 4.4, () => { const [wall, roof, door] = [['#f3dcb6', '#8a4a3a', '#3f6f6a'], ['#ead0a8', '#6a5a4a', '#c4553c']][n++ % 2]; P.cottage(k, { wall, roof, door, flower: '#ffd23f', lit }); }, { step: 15, gap: 13 });
      many(58, 1.15, 3.9, () => P.tree(k, k.pick(reds), k.rand(1.05, 1.5))); many(14, 0.95, 1, () => P.bench(k), { near: 2.2 }); many(12, 1, 3.2, () => P.lamp(k, lit), { near: 1.7, far: 4.6 }); many(16, 0.5, 0.7, () => P.pumpkin(k, k.rand(0.9, 1.4))); many(8, 1, 1.4, () => P.hay(k)); many(46, 0.8, 0.3, () => P.leafPile(k, reds, k.rand(0.6, 1))); many(18, 0.7, 0.8, () => P.bush(k, k.pick(['#c9743a', '#b5a04a']), undefined)); many(14, 0.6, 0.5, () => P.rock(k));
      for (let i = 0; i < 2600; i++) { const x = k.rand(-ctx.halfW, ctx.halfW), z = k.rand(ctx.EDGE - 6, 0); if (!ctx.wet(x, z)) k.one('leaf', k.pick(reds), x, ctx.height(x, z) + (ctx.roadDist(x, z) < 1.2 ? 0.16 : 0.07), z, { ry: k.rand(-3, 3), rx: k.rand(-0.3, 0.3), s: k.rand(0.12, 0.2) }); }
      P.sky(ctx, {});
    },
  },
  'snowy-mountains': {
    seed: 85, ground: ['#dfe8fb', '#f4f7ff'], road: { bed: '#9aa6c4', kerb: '#ffffff', stones: ['#cdd6ea', '#bcc8e2', '#e2e8f5', '#b0bdda', '#d6d4e4'] }, hills: 1.3,
    build(ctx) {
      const { k, lit } = ctx, { many, street } = placer(ctx); let n = 0;
      street(2.1, 4.5, () => { const [wall, door] = [['#a8694a', '#d8443c'], ['#8f5a42', '#3b7fb5'], ['#b87a54', '#2f8f6a']][n++ % 3]; P.cottage(k, { wall, roof: '#7a5a5a', door, lit, snow: true }); }, { step: 10.5, gap: 8.5 });
      many(62, 0.95, 4.6, () => P.pine(k, k.pick(['#2f6f62', '#3a7a68', '#2f6270']), true, k.rand(0.9, 1.35))); many(14, 0.75, 2.6, () => P.snowman(k), { near: 2 }); many(18, 1, 3.2, () => P.lamp(k, lit), { near: 1.7, far: 5 }); many(24, 0.7, 0.6, () => { P.rock(k, 1.1, '#98a2bd'); k.ball(0.45, '#ffffff', 0, 0.36, -0.05, { s: [1.2, 0.35, 0.8] }); });
      many(60, 0.6, 0.2, () => k.ball(k.rand(0.4, 0.8), '#f8fbff', 0, 0, 0, { s: [1.5, 0.3, 1] }));
      P.sky(ctx, { cloud: '#f3dcf0', mountains: '#7f8fc4', peaks: true, stars: 40, flakes: 420 });
    },
  },
  'sky-castle': {
    seed: 96, ground: ['#a98ae0', '#cfa8f0'], grass: ['#e6c4ff', '#b596ee', '#c9a6f5'], road: { bed: '#c98ad0', kerb: '#fff0fa', stones: ['#ffe2f2', '#ffd0e6', '#fff0dc', '#f6c4e8', '#ffe8c4'] },
    build(ctx) {
      const { k, lit } = ctx, { put, many, landmark } = placer(ctx), sweets = ['#ff5a9a', '#7a6bff', '#ffc93c', '#4fd0d8', '#ff8a5a'];
      landmark(4.6, 11, () => P.castle(k, { wall: '#ffe3f0', roof: '#8a5be0', flag: '#ffc93c', lit }), { s: ctx.phone ? 0.85 : 1.2, dz: 7 });
      many(12, 1.2, 2, () => { P.cloudPuff(k, 0.62, '#f6e6ff'); }, { near: 3 });
      many(26, 0.85, 3.2, () => P.lollipop(k, k.pick(sweets), k.pick(['#ffd0e6', '#d9ccff', '#c4f2f4']), k.rand(0.95, 1.3))); many(22, 0.85, 2, () => P.crystal(k, k.pick(['#b06bff', '#5fb8ff', '#ff7ad0']), k.rand(0.95, 1.35)));
      many(24, 1.15, 3.9, () => P.tree(k, k.pick(['#f58ad0', '#9a7bf0', '#6fc4e8']), k.rand(1, 1.3))); many(16, 0.6, 2.3, () => P.candyCane(k, k.pick(sweets), 1.1)); many(34, 0.5, 0.7, () => P.gumdrop(k, k.pick(sweets))); many(16, 1, 3.2, () => P.lamp(k, lit), { near: 1.7, far: 5 }); many(50, 0.55, 0.3, () => P.flowers(k, ['#ffffff', '#ffc93c', '#ff8fc0'])); many(24, 0.7, 0.8, () => P.bush(k, '#8a6be0', '#ffe2f2'));
      P.sky(ctx, { cloud: '#cdbcf5', moon: true, stars: 170 });
    },
  },
};
