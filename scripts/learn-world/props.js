// The things that stand in the world. Every one stands on (0, 0, 0) and faces the viewer (+z).
import { mix, noise } from './kit.js';
const PI = Math.PI;
const shade = (c, t) => mix(c, t > 0 ? '#ffffff' : '#1a1426', Math.abs(t));

/** Leaves over a ball: a dark core with leaves lying outward on it, lighter to the top. */
export function foliage(k, r, c, x, y, z, { n = 420, size = 0.2, kind = 'leaf', squash = 0.9, flower, flowers = 0 } = {}) {
  k.ball(r * 0.9, shade(c, -0.35), x, y, z, { s: [1, squash, 1] });
  for (let i = 0; i < n; i++) {
    const u = k.r() * 2 - 1, a = k.r() * PI * 2, q = Math.sqrt(1 - u * u), nx = q * Math.cos(a), nz = q * Math.sin(a);
    if (nz < -0.75 && u < 0.2) continue; // the far side is never seen
    const R = r * k.rand(0.86, 1.05);
    k.one(kind, shade(c, (u * 0.5 + 0.1) * 0.42 + k.rand(-0.12, 0.12)), x + nx * R, y + u * R * squash, z + nz * R, { ry: Math.atan2(nx, nz) + k.rand(-0.7, 0.7), rx: -u * 1.1 + k.rand(-0.1, 0.9), s: size * k.rand(0.75, 1.3) });
  }
  for (let i = 0; i < flowers; i++) {
    const u = k.rand(-0.3, 1), a = k.r() * PI * 2, q = Math.sqrt(1 - u * u), nx = q * Math.cos(a), nz = q * Math.sin(a);
    k.one('petal', shade(flower, k.rand(-0.05, 0.25)), x + nx * r * 1.05, y + u * r * squash * 1.05, z + nz * r * 1.05, { s: k.rand(0.05, 0.085) * Math.max(1, r) });
  }
}
export function tree(k, c, s = 1) {
  k.at(0, 0, 0, () => {
    const lean = k.rand(-0.15, 0.15);
    k.tube([[0, -0.1, 0], [lean * 0.4, 0.8, 0], [lean, 1.7, 0]], 0.17, '#8a5b3d'); k.cyl(0.18, 0.32, 0.4, '#8a5b3d');
    k.tube([[lean * 0.7, 1.2, 0], [0.45, 1.75, 0.1], [0.7, 2.1, 0.1]], 0.08, '#7d5136'); k.tube([[lean * 0.7, 1.2, 0], [-0.4, 1.7, 0.1], [-0.65, 2.1, 0]], 0.08, '#7d5136');
    for (const [x, y, z, r] of [[-0.72, 2.25, 0.1, 0.72], [0.74, 2.3, 0, 0.74], [0, 2.2, 0.5, 0.74], [0.05, 3.0, 0, 0.88], [-0.45, 2.8, -0.2, 0.62], [0.5, 2.85, 0.25, 0.6]]) foliage(k, r * k.rand(0.92, 1.1), c, x + lean, y, z, { n: 330, size: 0.23 });
  }, { s, ry: k.rand(-0.4, 0.4) });
}
export function bush(k, c, flower, s = 1) {
  k.at(0, 0, 0, () => { for (const [x, y, z, r] of [[-0.42, 0.3, 0, 0.42], [0.42, 0.3, 0.05, 0.4], [0, 0.42, 0.12, 0.5]]) foliage(k, r, c, x, y, z, { n: 170, size: 0.15, flower, flowers: flower ? 16 : 0 }); }, { s });
}
export function pot(k, flower, s = 1, c = '#c9683f') {
  k.at(0, 0, 0, () => { k.lathe([[0, 0], [0.2, 0], [0.3, 0.42], [0.35, 0.42], [0.35, 0.52], [0.27, 0.52]], c); foliage(k, 0.36, '#4e9a4b', 0, 0.68, 0, { n: 130, size: 0.13, flower, flowers: 26 }); }, { s });
}
export function flowers(k, colors, spread = 0.8, n = 14) {
  for (let i = 0; i < n; i++) {
    const x = k.rand(-spread, spread), z = k.rand(-spread * 0.7, spread * 0.7), h = k.rand(0.22, 0.42), c = k.pick(colors);
    k.one('blade', '#4d9a45', x, 0, z, { s: [0.05, h, 0.1] });
    for (let p = 0; p < 5; p++) k.one('petal', shade(c, k.rand(-0.05, 0.15)), x + Math.cos(p * 1.257) * 0.055, h, z + Math.sin(p * 1.257) * 0.055, { s: [0.052, 0.03, 0.052] });
    k.one('petal', '#ffd75e', x, h + 0.02, z, { s: 0.035 });
  }
}
export function rock(k, s = 1, c = '#a9a7a4') { k.at(0, 0, 0, () => { for (let i = 0; i < 3; i++) k.one('stone', shade(c, k.rand(-0.1, 0.12)), k.rand(-0.4, 0.4), 0.12, k.rand(-0.2, 0.2), { ry: k.rand(0, 3), rz: k.rand(-0.2, 0.2), s: [k.rand(0.4, 0.75), k.rand(0.3, 0.6), k.rand(0.4, 0.6)] }); }, { s }); }

export function lamp(k, lit) {
  const iron = '#2d3546';
  k.lathe([[0, 0], [0.24, 0], [0.24, 0.08], [0.13, 0.2], [0.1, 0.45], [0.055, 0.55], [0.05, 2.5], [0.12, 2.55], [0.12, 2.62], [0, 2.62]], iron, 0, 0, 0, { mat: 'metal' });
  k.lathe([[0.1, 0], [0.2, 0.42], [0.2, 0.46]], lit ? '#ffdf9a' : '#fff3d0', 0, 2.62, 0, { mat: 'lit', n: 6 });
  k.lathe([[0.26, 0], [0.06, 0.22], [0.03, 0.34], [0, 0.36]], iron, 0, 3.07, 0, { mat: 'metal', n: 6 });
  for (let i = 0; i < 6; i++) k.tube([[Math.cos(i * 1.047) * 0.1, 2.62, Math.sin(i * 1.047) * 0.1], [Math.cos(i * 1.047) * 0.205, 3.07, Math.sin(i * 1.047) * 0.205]], 0.014, iron, { n: 2 });
  if (lit) k.glow(0, 2.6, 0.5, '#ffb054', 1.8);
}
export function bench(k) {
  for (const x of [-0.75, 0.75]) { k.box(0.08, 0.42, 0.5, '#2d3546', x, 0, 0, { mat: 'metal' }); k.box(0.08, 0.55, 0.07, '#2d3546', x, 0.4, -0.24, { mat: 'metal', rx: -0.15 }); }
  for (let i = 0; i < 4; i++) k.box(1.8, 0.05, 0.11, shade('#b9763f', k.rand(-0.1, 0.1)), 0, 0.42, -0.2 + i * 0.135);
  for (let i = 0; i < 3; i++) k.box(1.8, 0.11, 0.05, shade('#b9763f', k.rand(-0.1, 0.1)), 0, 0.56 + i * 0.145, -0.27 - i * 0.02, { rx: -0.15 });
}
/** A striped cloth cone or slope is built from its own slabs, so each stripe has an edge that catches the light. */
export function parasolTable(k, cloth) {
  k.lathe([[0, 0], [0.32, 0], [0.32, 0.06], [0.05, 0.12], [0.045, 2.35], [0, 2.4]], '#f4efe6');
  k.cyl(0.62, 0.62, 0.07, '#fffaf0', 0, 0.85, 0, { mat: 'gloss', n: 40 });
  const N = 12;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * PI * 2, a1 = ((i + 1) / N) * PI * 2, am = (a0 + a1) / 2, c = i % 2 ? '#fff8ea' : cloth;
    const p = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
    k.sail([p(a0, 0.02, 2.5), p(a1, 0.02, 2.5), p(a0, 1.25, 1.92), p(a1, 1.25, 1.92)], c, 0.1);
    k.sail([p(a0, 1.25, 1.92), p(a1, 1.25, 1.92), p(a0, 1.28, 1.72), p(am, 1.3, 1.64), p(a1, 1.28, 1.72)], c, 0, true);
  }
  k.ball(0.07, '#d9a441', 0, 2.53, 0, { mat: 'metal' });
  // Two chairs, and cups on the table.
  for (const s of [-1, 1]) k.at(s * 0.98, 0, 0.12, () => {
    k.cyl(0.27, 0.25, 0.06, '#c58b4f', 0, 0.48, 0); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) k.cyl(0.022, 0.022, 0.48, '#7a4b2c', x, 0, z);
    k.torus(0.25, 0.028, '#7a4b2c', 0, 0.78, -0.2, { arc: PI }); k.box(0.42, 0.24, 0.03, '#c58b4f', 0, 0.62, -0.21);
  }, { ry: -s * 1.2 });
  for (const s of [-1, 1]) { k.cyl(0.15, 0.13, 0.02, '#fff', s * 0.27, 0.92, 0.2, { mat: 'gloss' }); k.lathe([[0.05, 0], [0.09, 0.05], [0.1, 0.13], [0.085, 0.13]], cloth, s * 0.27, 0.94, 0.2, { mat: 'gloss' }); }
}
export function croissant(k, x, y, z, s, ry) {
  k.at(x, y, z, () => { for (let i = -3; i <= 3; i++) { const a = i * 0.36, r = 0.24 - Math.abs(i) * 0.042; k.ball(r, shade('#d98a35', 0.12 - Math.abs(i) * 0.09), Math.sin(a) * 0.62, 0.14, 0.62 - Math.cos(a) * 0.62, { ry: -a, s: [0.75, 0.9, 1], mat: 'gloss' }); } }, { s, ry });
}
const loaf = (k, x, y, z, s) => k.ball(0.2 * s, '#d79a4e', x, y, z, { s: [1.5, 0.75, 0.85], ry: k.rand(-0.3, 0.3) });
export function cart(k, cloth) {
  k.box(2.1, 0.7, 1.1, '#b8733c', 0, 0.75, 0); for (let i = 0; i < 7; i++) k.box(0.27, 0.62, 0.05, shade('#c98247', k.rand(-0.12, 0.1)), -0.9 + i * 0.3, 0.79, 0.56);
  k.box(2.3, 0.08, 1.3, '#8f5429', 0, 1.42, 0);
  for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) k.cyl(0.04, 0.04, 1.35, '#8f5429', s * 1.02, 1.45, z);
  k.at(0, 2.72, 0, () => awning(k, 2.5, 1.0, cloth, 10), {}); k.at(0, 2.72, 0, () => awning(k, 2.5, 1.0, cloth, 10), { ry: PI });
  k.box(2.4, 0.09, 0.12, '#8f5429', 0, 2.7, 0);
  for (const s of [-1, 1]) k.at(s * 0.7, 0.5, 0.66, () => { k.torus(0.46, 0.06, '#6b3d20', 0, 0, 0); k.ball(0.1, '#d9a441', 0, 0, 0.03, { mat: 'metal' }); for (let i = 0; i < 8; i++) k.box(0.05, 0.42, 0.04, '#8f5429', Math.sin(i * PI / 4) * 0.22, Math.cos(i * PI / 4) * 0.22 - 0.21, 0, { rz: -i * PI / 4 }); });
  for (let i = 0; i < 9; i++) croissant(k, -0.85 + (i % 5) * 0.42, 1.5 + (i > 4 ? 0.05 : 0), i > 4 ? -0.1 : 0.32, 0.42, k.rand(-0.4, 0.4));
}
export function awning(k, w, d, cloth, n = 9) {
  const s = w / n, drop = d * 0.52;
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + i * s, x1 = x0 + s, c = i % 2 ? '#fff8ea' : cloth;
    k.sail([[x0, 0, 0], [x1, 0, 0], [x0, -drop, d], [x1, -drop, d]], c, 0.06);
    k.sail([[x0, -drop, d], [x1, -drop, d], [x0, -drop - 0.13, d + 0.02], [(x0 + x1) / 2, -drop - 0.22, d + 0.02], [x1, -drop - 0.13, d + 0.02]], c, 0, true);
  }
}
export function windowAt(k, x, y, z, { w = 0.62, h = 0.95, lit, shutter, box, frame = '#fffaf0' } = {}) {
  k.box(w + 0.18, h + 0.18, 0.1, frame, x, y - 0.09, z);
  k.box(w, h, 0.06, lit ? k.pick(['#ffd27a', '#ffc35c', '#ffe0a0']) : '#7fb3cf', x, y, z + 0.035, { mat: 'lit', r: 0.01 });
  k.box(0.045, h, 0.05, frame, x, y, z + 0.055, { r: 0.01 }); k.box(w, 0.045, 0.05, frame, x, y + h * 0.58, z + 0.055, { r: 0.01 });
  k.box(w + 0.32, 0.09, 0.2, shade(frame, -0.06), x, y - 0.16, z + 0.05);
  if (shutter) for (const s of [-1, 1]) k.at(x + s * (w / 2 + 0.26), y, z + 0.07, () => { k.box(0.32, h + 0.04, 0.05, shutter, 0, -0.02, 0); for (let i = 0; i < 7; i++) k.box(0.24, 0.05, 0.045, shade(shutter, 0.12), 0, 0.06 + i * (h - 0.1) / 7, 0.025, { rx: 0.5 }); }, { ry: s * -0.12 });
  if (box) { k.box(w + 0.3, 0.2, 0.24, '#a8623a', x, y - 0.32, z + 0.16); for (let i = 0; i < 4; i++) foliage(k, 0.15, '#4e9a4b', x - w / 2 + 0.02 + i * (w - 0.04) / 3, y - 0.06, z + 0.2, { n: 36, size: 0.1, flower: box, flowers: 11 }); }
  if (lit) k.glow(x, y + h / 2, z + 0.5, '#ffab4a', 0.35);
}
/** Overlapping tiles on a slope that falls from (y1, z1) to (y0, z0), width w1 at the top and w0 at the foot. */
export function tiles(k, w0, w1, y0, z0, y1, z1, c, { size = 0.27, x = 0 } = {}) {
  const len = Math.hypot(y1 - y0, z0 - z1), rows = Math.ceil(len / (size * 0.72)), tilt = Math.atan2(y1 - y0, z0 - z1);
  for (let r = 0; r < rows; r++) {
    const t = (r + 0.35) / rows, w = w0 + (w1 - w0) * t, n = Math.max(1, Math.round(w / size));
    for (let i = 0; i < n; i++) k.one('tile', shade(c, k.rand(-0.13, 0.13)), x - w / 2 + (i + 0.5) * (w / n) + (r % 2 ? 0.25 : -0.25) * (w / n) * (n > 1 ? 1 : 0), y0 + (y1 - y0) * t + 0.03, z0 + (z1 - z0) * t, { rx: tilt - 0.13, s: [(w / n) * 0.97, size * 0.42, size * 1.12] });
  }
}
/** A town house: shop below, two floors above, a mansard roof with dormers. */
export function townHouse(k, { wall, roof, cloth, shutter, flower, lit, floors = 2, w = 3.6, d = 2.8, sign = 'croissant' }) {
  const h1 = 1.95, hf = 1.55, H = h1 + floors * hf, f = d / 2;
  k.box(w + 0.24, 0.22, d + 0.24, '#b9aea0'); k.box(w, H, d, wall, 0, 0.1, 0, { r: 0.07 });
  for (const s of [-1, 1]) for (let i = 0; i < H / 0.36 - 0.5; i++) k.box(i % 2 ? 0.34 : 0.24, 0.3, 0.12, shade('#efe4d2', k.rand(-0.06, 0.04)), s * (w / 2 - (i % 2 ? 0.14 : 0.09)), 0.24 + i * 0.36, f, { r: 0.04 });
  k.box(w + 0.16, 0.13, d + 0.16, '#f6ecdb', 0, h1 + 0.08, 0); k.box(w + 0.34, 0.2, d + 0.34, '#f6ecdb', 0, H, 0); k.box(w + 0.18, 0.12, d + 0.18, '#e4d6c0', 0, H - 0.12, 0);
  for (let i = 0; i < 10; i++) k.box(0.1, 0.13, 0.14, '#f6ecdb', -w / 2 + 0.2 + i * (w - 0.4) / 9, H - 0.22, f + 0.05, { r: 0.02 });
  for (let fl = 0; fl < floors; fl++) for (const s of [-1, 1]) windowAt(k, s * w * 0.235, h1 + 0.46 + fl * hf, f, { lit: lit && k.r() < 0.8, shutter, box: fl === 0 || k.r() < 0.5 ? flower : undefined });
  // Shop front.
  const wood = shade(cloth, -0.35);
  k.box(w - 0.5, 1.72, 0.16, wood, 0, 0.12, f + 0.02);
  k.box(1.5, 1.05, 0.08, lit ? '#ffd68a' : '#86b6cc', -0.62, 0.55, f + 0.09, { mat: 'lit', r: 0.02 }); k.box(1.66, 0.1, 0.24, '#f6ecdb', -0.62, 0.45, f + 0.12); k.box(0.05, 1.05, 0.06, wood, -0.62, 0.55, f + 0.13);
  for (let i = 0; i < 4; i++) croissant(k, -1.12 + i * 0.33, 0.56, f + 0.2, 0.26, k.rand(-0.4, 0.4));
  k.box(0.8, 1.56, 0.1, shade(cloth, -0.12), 0.82, 0.14, f + 0.08); k.box(0.52, 0.75, 0.05, lit ? '#ffd68a' : '#86b6cc', 0.82, 0.78, f + 0.14, { mat: 'lit', r: 0.02 }); k.ball(0.05, '#e2b04a', 1.1, 0.75, f + 0.17, { mat: 'metal' });
  k.box(1.05, 0.12, 0.5, '#cfc3b2', 0.82, 0, f + 0.32);
  k.at(0, h1 + 0.1, f + 0.08, () => awning(k, w - 0.25, 0.95, cloth, 11));
  if (lit) k.glow(0, 1.2, f + 1, '#ffab4a', 0.7);
  // Hanging sign.
  k.tube([[w / 2 - 0.12, h1 + 0.75, f], [w / 2 - 0.12, h1 + 0.8, f + 0.45], [w / 2 - 0.12, h1 + 0.75, f + 0.75]], 0.025, '#2d3546');
  k.at(w / 2 - 0.12, h1 + 0.36, f + 0.6, () => { k.cyl(0.3, 0.3, 0.07, '#fff8ea', 0, -0.035, 0, { rx: PI / 2 }); k.torus(0.3, 0.035, '#d9a441', 0, 0, 0, { mat: 'metal' }); k.at(0, -0.1, 0.06, () => { if (sign === 'croissant') croissant(k, 0, 0, 0, 0.32, 0); else k.ball(0.13, sign, 0, 0.1, 0); }); }, { ry: 0.35 });
  // Mansard roof.
  const y = H + 0.2, rh = 1.35, inset = 0.62;
  k.prism(w + 0.2, d + 0.2, w + 0.2 - inset * 2, d + 0.2 - inset * 2, rh, shade(roof, -0.25), y);
  tiles(k, w + 0.26, w + 0.22 - inset * 2, y, f + 0.14, y + rh, f + 0.12 - inset, roof);
  for (const s of [-1, 1]) k.at(0, 0, 0, () => tiles(k, d + 0.26, d + 0.22 - inset * 2, y, w / 2 + 0.14, y + rh, w / 2 + 0.12 - inset, roof), { ry: s * PI / 2 });
  k.box(w - inset * 2 + 0.36, 0.14, d - inset * 2 + 0.36, '#d9cbb5', 0, y + rh, 0); k.prism(w - inset * 2 + 0.2, d - inset * 2 + 0.2, w - inset * 2 - 1.1, 0.15, 0.7, shade(roof, -0.2), y + rh + 0.12); tiles(k, w - inset * 2 + 0.26, w - inset * 2 - 1.05, y + rh + 0.15, d / 2 - inset + 0.14, y + rh + 0.84, 0.08, shade(roof, 0.08));
  for (const s of [-1, 1]) k.at(s * w * 0.225, y + 0.18, f - 0.12, () => {
    k.box(0.78, 0.9, 0.6, '#f6ecdb'); k.box(0.42, 0.56, 0.05, lit ? '#ffd27a' : '#7fb3cf', 0, 0.18, 0.3, { mat: 'lit', r: 0.02 }); k.box(0.04, 0.56, 0.04, '#fff', 0, 0.18, 0.33); k.box(0.42, 0.04, 0.04, '#fff', 0, 0.44, 0.33);
    k.cyl(0.47, 0.47, 0.78, shade(roof, 0.05), 0, 0.5, 0.02, { rx: PI / 2, s: [1, 1, 0.62] });
  });
  for (const [x, z] of [[w * 0.3, -0.5], [-w * 0.32, -0.35]]) { k.box(0.42, 1.0, 0.42, '#b5714f', x, y + rh, z); k.box(0.52, 0.1, 0.52, '#d9cbb5', x, y + rh + 0.96, z); for (const q of [-0.1, 0.1]) k.cyl(0.07, 0.08, 0.24, '#c9683f', x + q, y + rh + 1.04, z); }
}
/** Ivy: leaves climbing a wall face `w` by `h`, thick at one side. */
export function ivy(k, x, y, z, w, h, c = '#4f9447') {
  for (let i = 0; i < w * h * 130; i++) {
    const u = k.r(), v = k.r(); if (u > 1 - v * 0.55 + (k.r() - 0.5) * 0.4) continue;
    k.one('leaf', shade(c, k.rand(-0.25, 0.25)), x + u * w, y + v * h, z + k.rand(0.02, 0.12), { rx: k.rand(0.7, 1.5), ry: k.rand(-0.6, 0.6), rz: k.rand(-0.6, 0.6), s: k.rand(0.13, 0.22) });
  }
}
export function fountain(k) {
  const st = '#e6ddd0';
  k.lathe([[0, 0], [1.55, 0], [1.6, 0.12], [1.5, 0.2], [1.5, 0.5], [1.62, 0.56], [1.62, 0.66], [1.38, 0.66], [1.34, 0.25], [0, 0.25]], st, 0, 0, 0, { n: 60 });
  k.cyl(1.36, 1.36, 0.06, '#58b9dc', 0, 0.46, 0, { mat: 'glass', n: 60 });
  k.lathe([[0, 0.3], [0.34, 0.3], [0.3, 0.5], [0.16, 0.7], [0.14, 1.3], [0.25, 1.42], [0.78, 1.58], [0.84, 1.7], [0.74, 1.72], [0.2, 1.62], [0.1, 1.7], [0.1, 2.1], [0.36, 2.22], [0.4, 2.3], [0, 2.3]], st, 0, 0, 0, { n: 48 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, c = Math.cos(a), s = Math.sin(a); k.tube([[c * 0.78, 1.7, s * 0.78], [c * 0.98, 1.62, s * 0.98], [c * 1.08, 0.5, s * 1.08]], 0.028, '#d8f3ff', { mat: 'glass' }); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, c = Math.cos(a), s = Math.sin(a); k.tube([[0, 2.3, 0], [c * 0.25, 2.75, s * 0.25], [c * 0.55, 1.72, s * 0.55]], 0.024, '#d8f3ff', { mat: 'glass' }); }
  for (let i = 0; i < 26; i++) { const a = k.r() * 6.3; k.one('petal', '#ffffff', Math.cos(a) * 1.08, 0.53, Math.sin(a) * 1.08, { s: [0.09, 0.03, 0.09] }); }
}
export function balloon(k, a, b) {
  for (let i = 0; i < 16; i++) {
    const g = [], n = 18;
    for (let j = 0; j <= n; j++) { const t = j / n, ph = t * 2.62, r = Math.sin(ph) * 1.7 * (1 - 0.1 * t), y = Math.cos(ph) * 1.9; g.push([r, y]); }
    for (let j = 0; j < n; j++) { const a0 = i / 16 * PI * 2, a1 = (i + 1) / 16 * PI * 2, p = (q, an) => [Math.cos(an) * q[0], q[1], Math.sin(an) * q[0]]; k.sail([p(g[j], a0), p(g[j], a1), p(g[j + 1], a0), p(g[j + 1], a1)], i % 2 ? a : b, 0.03); }
  }
  k.torus(0.76, 0.05, '#d9a441', 0, -1.64, 0, { rx: PI / 2 });
  for (let i = 0; i < 4; i++) { const x = Math.cos(i * PI / 2 + 0.78), z = Math.sin(i * PI / 2 + 0.78); k.tube([[x * 0.74, -1.64, z * 0.74], [x * 0.36, -2.55, z * 0.36]], 0.018, '#7a4b2c', { n: 2 }); }
  k.box(0.62, 0.48, 0.62, '#b9763f', 0, -3.0, 0, { r: 0.1 }); k.box(0.72, 0.1, 0.72, '#8f5429', 0, -2.56, 0);
}
/** A billow: a ball with smaller billows all over its lit side. */
export function billow(k, r, c, x, y, z) {
  k.ball(r, c, x, y, z, { mat: 'cloud', s: [1.1, 0.88, 0.9] });
  for (let i = 0; i < 16; i++) { const a = k.rand(0, PI * 2), u = k.rand(-0.35, 1), q = Math.sqrt(1 - u * u), f = Math.abs(Math.sin(a)); k.ball(r * k.rand(0.26, 0.5), c, x + Math.cos(a) * q * r * 0.95, y + u * r * 0.74, z + f * q * r * 0.72, { mat: 'cloud', s: [1.05, 0.9, 0.9] }); }
}
export function cloudPuff(k, s = 1, c = '#ffffff') {
  k.at(0, 0, 0, () => { for (let i = 0; i < 11; i++) { const x = k.rand(-1.9, 1.9), r = k.rand(0.55, 1.05) * (1 - Math.abs(x) * 0.22); billow(k, r, c, x, r * 0.62 + k.rand(0, 0.35) * (1 - Math.abs(x) / 2), k.rand(-0.35, 0.35)); } }, { s });
}
/** Far hills, mountains, clouds, stars, moon and balloons above the horizon. Heights are in pixels from the picture's foot. */
export function sky(ctx, { cloud = '#ffffff', balloons = [], clouds = ctx.phone ? 4 : 9, mountains, peaks, moon, stars = 0, flakes = 0 } = {}) {
  const { k, S, COS, SIN, W, H } = ctx, z = ctx.EDGE - 32, up = (v, dz = 0) => (v / S + (z + dz) * SIN) / COS; // height that lands on picture row v, `dz` behind z
  const X = () => k.rand(-0.5, 0.5) * W / S;
  for (let i = 0; i < clouds; i++) k.at((-0.5 + (i + k.r()) / clouds) * W / S, up(H - k.rand(60, 215)), z - i * 0.5, () => cloudPuff(k, k.rand(0.6, 1.2), cloud));
  if (mountains) for (let i = 0, n = Math.round(W / 210); i <= n; i++) k.at((-0.5 + i / n) * W / S, up(H - 330, -12), z - 12, () => mountain(k, k.rand(4, 5.6), k.rand(peaks ? 6 : 4.4, peaks ? 8 : 6), mountains, peaks ? 0.5 : 0.6));
  if (moon) k.at((ctx.phone ? 0.2 : 0.2) * W / S, up(H - 125, -8), z - 8, () => { k.ball(1.25, '#fff3c9', 0, 0, 0, { mat: 'lit' }); for (const [x, y, r] of [[-0.4, 0.3, 0.26], [0.35, -0.2, 0.32], [0.1, 0.55, 0.16], [-0.3, -0.5, 0.18]]) k.ball(r, '#f0dca0', x, y, 1.1, { mat: 'lit', s: [1, 1, 0.3] }); });
  for (let i = 0; i < stars; i++) k.ball(k.rand(0.025, 0.065), '#ffffff', X(), up(H - k.rand(5, 260), -20), z - 20, { mat: 'lit' });
  for (let i = 0; i < flakes; i++) { const v = k.rand(0, H), zz = 4; k.one('snow', '#ffffff', X(), (v / S + zz * SIN) / COS, zz, { s: k.rand(0.025, 0.06) }); }
  balloons.forEach(([a, b], i) => k.at((i ? 0.3 : -0.27) * W / S * (ctx.phone ? 0.75 : 1), up(H - (i ? 120 : 150)), z + 6, () => balloon(k, a, b), { s: i ? 0.6 : 0.85 }));
}

// ---- Places of their own -------------------------------------------------------------------------------------------

/** A block of leaves: hedges. Stands on y = 0. */
export function hedge(k, w, h, d, c, { flower, dense = 95, snow } = {}) {
  k.box(w * 0.97, h * 0.97, d * 0.94, shade(c, -0.35), 0, 0, 0, { r: 0.12 });
  const face = (n, f) => { for (let i = 0; i < n; i++) f(k.r(), k.r()); };
  face(w * h * dense, (u, v) => k.one('leaf', shade(c, k.rand(-0.2, 0.12) + v * 0.12), (u - 0.5) * w, v * h, d / 2, { rx: k.rand(-0.5, 0.9), ry: k.rand(-0.8, 0.8), s: k.rand(0.12, 0.2) }));
  face(w * d * dense, (u, v) => k.one('leaf', shade(c, k.rand(-0.05, 0.3)), (u - 0.5) * w, h, (v - 0.5) * d, { rx: k.rand(-1.4, -0.3), ry: k.rand(-3, 3), s: k.rand(0.12, 0.2) }));
  for (const s of [-1, 1]) face(d * h * dense, (u, v) => k.one('leaf', shade(c, k.rand(-0.2, 0.1)), s * w / 2, v * h, (u - 0.5) * d, { ry: s * 1.57 + k.rand(-0.7, 0.7), rx: k.rand(-0.5, 0.8), s: k.rand(0.12, 0.2) }));
  if (flower) face(w * h * 7, (u, v) => k.one('petal', shade(flower, k.rand(0, 0.3)), (u - 0.5) * w, v * h, d / 2 + 0.05, { s: k.rand(0.05, 0.08) }));
}
export function topiary(k, c, s = 1) {
  k.at(0, 0, 0, () => { k.lathe([[0, 0], [0.3, 0], [0.38, 0.5], [0.44, 0.5], [0.44, 0.62], [0.34, 0.62]], '#e6ddd0'); foliage(k, 0.55, c, 0, 1.05, 0, { n: 200, size: 0.15 }); foliage(k, 0.42, c, 0, 1.85, 0, { n: 150, size: 0.14 }); foliage(k, 0.28, c, 0, 2.45, 0, { n: 100, size: 0.12 }); }, { s });
}
export function pine(k, c, snow, s = 1) {
  k.at(0, 0, 0, () => {
    k.cyl(0.13, 0.22, 0.8, '#7a4b33');
    for (let t = 0; t < 6; t++) {
      const y = 0.5 + t * 0.6, r = 1.25 * (1 - t / 6.6), h = 1.0;
      k.cyl(0.02, r * 0.86, h, shade(c, -0.35), 0, y, 0);
      for (let i = 0, n = 190 * (1 - t / 8); i < n; i++) {
        const a = k.r() * PI * 2, v = Math.sqrt(k.r()), q = r * v; if (Math.sin(a) < -0.75) continue;
        const white = snow && k.r() < 0.62 - v * 0.1;
        k.one(white ? 'snow' : 'needle', white ? shade('#eef4ff', k.rand(-0.04, 0)) : shade(c, k.rand(-0.16, 0.16) + v * 0.08), Math.cos(a) * q, y + h * (1 - v) + 0.03, Math.sin(a) * q, white ? { s: [k.rand(0.1, 0.17), 0.055, k.rand(0.1, 0.17)] } : { ry: Math.atan2(Math.cos(a), Math.sin(a)) + k.rand(-0.35, 0.35), rx: k.rand(0.35, 0.8), s: k.rand(0.28, 0.42) });
      }
    }
    if (snow) k.ball(0.12, '#ffffff', 0, 4.45, 0);
  }, { s, ry: k.rand(-0.3, 0.3) });
}
export function palm(k, s = 1) {
  k.at(0, 0, 0, () => {
    const b = k.rand(-0.9, 0.9), P = t => [b * t * t, 3.6 * t, 0];
    for (let i = 0; i < 16; i++) { const p = P(i / 15); k.cyl(0.15 - i * 0.003, 0.19 - i * 0.004, 0.27, i % 2 ? '#a97a4c' : '#96683e', p[0], p[1], 0, { rz: -b * i / 15 * 0.4 }); }
    const [tx, ty] = P(1.03);
    for (let f = 0; f < 11; f++) {
      const a = f / 11 * PI * 2 + 0.2, L = k.rand(1.5, 1.9), pts = [0, 0.33, 0.66, 1].map(t => [tx + Math.cos(a) * L * t, ty + 0.75 * t - 1.35 * t * t, Math.sin(a) * L * t]);
      k.tube(pts, 0.03, '#5d8f3c', { n: 8 });
      for (let i = 2; i < 17; i++) { const t = i / 17, x = tx + Math.cos(a) * L * t, y = ty + 0.75 * t - 1.35 * t * t, z = Math.sin(a) * L * t; for (const q of [-1, 1]) k.one('needle', shade('#5fae4a', k.rand(-0.15, 0.2)), x, y, z, { ry: PI / 2 - a + q * 1.0, rx: 0.5, s: [0.55, 0.6, 0.62 * (1.15 - t * 0.6)] }); }
    }
    for (let i = 0; i < 3; i++) k.ball(0.14, '#7a4b2c', tx + Math.cos(i * 2) * 0.17, ty - 0.12, 0.12 + Math.sin(i * 2) * 0.1);
  }, { s });
}
/** A cottage with a steep tiled or snowy roof, beams, a porch light and a chimney. */
export function cottage(k, { wall, roof, door, flower, lit, snow, beams = true, w = 3.2, d = 2.4 }) {
  const h = 1.65, f = d / 2, rh = 1.7, eave = 0.38;
  k.box(w + 0.2, 0.28, d + 0.2, '#a89f95'); k.box(w, h, d, wall, 0, 0.12, 0, { r: 0.05 });
  for (const s of [-1, 1]) k.plate([[-f, 0], [f, 0], [0, rh]], 0.1, wall, { x: s * (w / 2 - 0.05) - 0.05, y: h + 0.1, ry: PI / 2 });
  const wood = snow ? '#6b4632' : '#8a5a3a';
  if (beams) { for (const x of [-w / 2 + 0.08, w / 2 - 0.08, -0.5, 0.5]) k.box(0.13, h, 0.1, wood, x, 0.14, f, { r: 0.03 }); for (const y of [0.2, h - 0.02]) k.box(w, 0.13, 0.1, wood, 0, y, f, { r: 0.03 }); }
  k.box(0.8, 1.3, 0.12, shade(door, -0.3), 0, 0.14, f + 0.04); k.box(0.66, 1.2, 0.1, door, 0, 0.15, f + 0.09); k.box(0.3, 0.34, 0.05, lit ? '#ffd27a' : '#7fb3cf', 0, 0.86, f + 0.13, { mat: 'lit', r: 0.02 }); k.ball(0.05, '#e2b04a', 0.22, 0.72, f + 0.17, { mat: 'metal' });
  for (const s of [-1, 1]) windowAt(k, s * w * 0.32, 0.72, f, { w: 0.5, h: 0.62, lit, shutter: undefined, box: flower });
  k.box(1.1, 0.12, 0.5, '#bdb3a6', 0, 0, f + 0.36);
  // Roof: two slopes; the front one is tiled.
  const y0 = h + 0.1 - eave * (rh / f) * 0.55, z0 = f + eave * 0.75, y1 = h + 0.14 + rh, W = w + 0.5;
  for (const s of [-1, 1]) { const L = Math.hypot(y1 - y0, z0), a = Math.atan2(y1 - y0, z0); k.box(W, 0.12, L, shade(roof, -0.25), 0, (y0 + y1) / 2 - 0.06, s * z0 / 2, { rx: s * a }); }
  tiles(k, W + 0.06, W + 0.06, y0 + 0.05, z0, y1 + 0.02, 0.02, snow ? '#eef4ff' : roof, { size: snow ? 0.34 : 0.26 });
  k.box(W + 0.1, 0.16, 0.26, snow ? '#ffffff' : shade(roof, 0.12), 0, y1 - 0.02, 0, { r: 0.07 });
  if (snow) { for (let i = 0; i < 26; i++) k.ball(k.rand(0.13, 0.22), '#f6f9ff', -W / 2 + W * i / 25, y0 + 0.05, z0 + 0.02, { s: [1.2, 0.75, 0.9] }); for (let i = 0; i < 15; i++) k.cyl(0.035, 0.002, k.rand(0.16, 0.36), '#dcefff', -W / 2 + 0.1 + W * k.r() * 0.94, y0 - 0.32, z0 + 0.04, { n: 6, mat: 'glass' }); }
  k.at(-w * 0.27, h + 0.75, 0.32, () => { k.box(0.72, 0.75, 0.75, wall, 0, 0, 0); k.box(0.36, 0.42, 0.05, lit ? '#ffd27a' : '#7fb3cf', 0, 0.2, 0.39, { mat: 'lit', r: 0.02 }); k.box(0.05, 0.42, 0.05, '#fffaf0', 0, 0.2, 0.41); for (const s of [-1, 1]) k.box(0.62, 0.09, 1.0, snow ? '#ffffff' : roof, s * 0.24, 0.8, 0.02, { rz: -s * 0.7 }); });
  k.box(0.46, 1.25, 0.46, '#a86a4d', w * 0.3, h + 0.75, -0.2); k.box(0.56, 0.12, 0.56, snow ? '#ffffff' : '#d9cbb5', w * 0.3, h + 1.98, -0.2);
  if (lit) k.glow(0, 0.9, f + 0.9, '#ffab4a', 0.9);
}
const clockFace = (k, r, y, z) => k.at(0, y, z, () => {
  k.cyl(r, r, 0.12, '#fffaf0', 0, -0.06, 0, { rx: PI / 2, n: 40 }); k.torus(r, r * 0.11, '#d9a441', 0, 0, 0.04, { mat: 'metal' });
  for (let i = 0; i < 12; i++) k.box(0.05, i % 3 ? r * 0.13 : r * 0.24, 0.04, '#3a3550', Math.sin(i * PI / 6) * r * 0.78, Math.cos(i * PI / 6) * r * 0.78 - r * 0.1, 0.08, { rz: -i * PI / 6 });
  k.box(0.08, r * 0.55, 0.04, '#3a3550', -r * 0.2, 0.0, 0.1, { rz: 0.9 }); k.box(0.06, r * 0.75, 0.04, '#3a3550', r * 0.12, 0, 0.12, { rz: -0.35 }); k.ball(0.08, '#d9a441', 0, 0, 0.13, { mat: 'metal' });
});
export function clockTower(k, { wall = '#f3e2c4', roof = '#4f7f9c', lit } = {}) {
  k.box(4.4, 0.35, 4.4, '#cfc3b2'); k.box(3.8, 0.35, 3.8, '#ded3c2', 0, 0.35, 0);
  k.box(3, 5.2, 3, wall, 0, 0.7, 0, { r: 0.1 });
  for (const x of [-1.4, 1.4]) for (let i = 0; i < 14; i++) k.box(i % 2 ? 0.46 : 0.32, 0.33, 0.2, shade('#e2d2b6', k.rand(-0.07, 0.05)), x - Math.sign(x) * (i % 2 ? 0.05 : 0), 0.74 + i * 0.37, 1.45);
  k.box(3.4, 0.25, 3.4, '#fff6e4', 0, 3.1, 0); k.box(3.5, 0.3, 3.5, '#fff6e4', 0, 5.8, 0);
  k.box(1.3, 1.9, 0.2, '#8a5a3a', 0, 0.75, 1.5); k.cyl(0.65, 0.65, 0.2, '#8a5a3a', 0, 2.55, 1.5, { rx: PI / 2 }); k.torus(0.72, 0.09, '#fff6e4', 0, 2.62, 1.6, { arc: PI });
  for (const s of [-1, 1]) windowAt(k, s * 0.75, 3.75, 1.5, { w: 0.5, h: 1.2, lit, box: '#ff5a78' });
  k.box(2.7, 2.7, 2.7, wall, 0, 6.05, 0, { r: 0.08 }); clockFace(k, 1.02, 7.4, 1.42); k.at(0, 0, 0, () => clockFace(k, 1.02, 7.4, 1.42), { ry: PI / 2 });
  k.box(3.2, 0.25, 3.2, '#fff6e4', 0, 8.7, 0);
  for (const x of [-1.05, 1.05]) for (const z of [-1.05, 1.05]) k.cyl(0.13, 0.15, 1.3, '#fff6e4', x, 8.9, z);
  k.lathe([[0.02, 0.95], [0.2, 0.9], [0.32, 0.6], [0.42, 0.2], [0.62, 0]], '#d9a441', 0, 9.05, 0, { mat: 'metal' });
  k.box(2.8, 0.2, 2.8, '#fff6e4', 0, 10.15, 0); k.prism(2.9, 2.9, 0.12, 0.12, 2.6, shade(roof, -0.2), 10.3);
  for (const ry of [0, PI / 2, -PI / 2]) k.at(0, 0, 0, () => tiles(k, 2.9, 0.2, 10.34, 1.48, 12.85, 0.08, roof, { size: 0.3 }), { ry });
  k.cyl(0.03, 0.05, 0.9, '#d9a441', 0, 12.8, 0, { mat: 'metal' }); k.ball(0.14, '#d9a441', 0, 12.95, 0, { mat: 'metal' });
}
/** The library: columns, steps, a dome, and books by the door. */
export function library(k, { lit } = {}) {
  for (let i = 0; i < 4; i++) k.box(6.4 - i * 0.35, 0.18, 4.4 - i * 0.35, shade('#e3d8c6', i * 0.08), 0, i * 0.18, 0.3);
  k.box(5, 3, 3.2, '#f6e6c8', 0, 0.7, 0);
  for (let i = 0; i < 4; i++) k.at(-1.7 + i * 1.133, 0.72, 1.95, () => { k.box(0.5, 0.16, 0.5, '#fffaf0'); k.lathe([[0, 0], [0.2, 0], [0.19, 1.2], [0.16, 2.4], [0.24, 2.5], [0.24, 2.6], [0, 2.6]], '#fffaf0', 0, 0.14, 0); k.box(0.52, 0.16, 0.52, '#fffaf0', 0, 2.72, 0); });
  k.box(5.3, 0.4, 4.4, '#fff6e4', 0, 3.58, 0.2); k.plate([[-2.7, 0], [2.7, 0], [0, 1.15]], 0.5, '#fff6e4', { y: 3.98, z: 1.9 });
  k.at(0, 4.3, 2.48, () => { for (const s of [-1, 1]) k.box(0.55, 0.42, 0.08, '#4a7fb0', s * 0.28, 0, 0, { ry: s * 0.25 }); k.box(0.06, 0.42, 0.1, '#d9a441', 0, 0, 0.03); });
  k.box(0.95, 1.9, 0.14, '#8a4f3a', 0, 0.74, 1.62); for (const s of [-1, 1]) windowAt(k, s * 1.35, 1.35, 1.6, { w: 0.6, h: 1.3, lit });
  k.cyl(1.5, 1.6, 0.8, '#f6e6c8', 0, 3.95, -0.3, { n: 48 }); k.lathe(Array.from({ length: 13 }, (_, i) => [1.62 * Math.cos(i / 12 * PI / 2), 1.5 * Math.sin(i / 12 * PI / 2)]), '#3f8f93', 0, 4.75, -0.3, { mat: 'gloss', n: 48 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.tube(Array.from({ length: 7 }, (_, j) => [Math.cos(a) * 1.64 * Math.cos(j / 6 * PI / 2), 4.76 + 1.53 * Math.sin(j / 6 * PI / 2), -0.3 + Math.sin(a) * 1.64 * Math.cos(j / 6 * PI / 2)]), 0.035, '#d9a441', { mat: 'metal', n: 10 }); }
  k.lathe([[0.3, 0], [0.26, 0.5], [0.34, 0.55], [0.03, 1.1], [0, 1.4]], '#d9a441', 0, 6.2, -0.3, { mat: 'metal' });
  for (const s of [-1, 1]) k.at(s * 2.6, 0, 2.6, () => books(k));
}
const BOOKS = ['#d8443c', '#3b7fb5', '#e5a02b', '#2f9488', '#8a5bb0', '#e4776a'];
export function books(k, s = 1) {
  k.at(0, 0, 0, () => { let y = 0; for (let i = 0; i < 5; i++) { const h = k.rand(0.2, 0.3), w = k.rand(1.05, 1.4), c = BOOKS[(i + Math.floor(k.r() * 6)) % 6]; k.at(k.rand(-0.08, 0.08), y, 0, () => { k.box(w, h * 0.7, 0.86, '#fff6e0', 0, h * 0.15, -0.02, { r: 0.01 }); k.box(w + 0.06, h * 0.16, 0.95, c, 0, 0, 0, { r: 0.02 }); k.box(w + 0.06, h * 0.16, 0.95, c, 0, h * 0.84, 0, { r: 0.02 }); k.box(w + 0.06, h, 0.09, c, 0, 0, 0.44, { r: 0.03 }); k.box(w * 0.5, h * 0.3, 0.02, '#ffe9b0', 0, h * 0.35, 0.49, { r: 0.005 }); }, { ry: k.rand(-0.3, 0.3) }); y += h; } }, { s });
}
export function windmill(k, { wall = '#fff3df', roof = '#c4553c', trim = '#3f7fa8' } = {}) {
  k.lathe([[0, 0], [1.75, 0], [1.75, 0.3], [1.55, 0.35], [1.15, 4.2], [0, 4.2]], wall, 0, 0, 0, { n: 10 }); k.cyl(1.86, 1.95, 0.35, '#a89f95', 0, 0, 0, { n: 10 });
  k.cyl(2.1, 2.1, 0.12, '#a9713f', 0, 1.7, 0, { n: 40 }); for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; k.cyl(0.035, 0.035, 0.5, '#fffaf0', Math.cos(a) * 2, 1.8, Math.sin(a) * 2, { n: 8 }); } k.torus(2, 0.045, '#fffaf0', 0, 2.3, 0, { rx: PI / 2 });
  k.box(0.75, 1.25, 0.14, trim, 0, 0.35, 1.52, { rx: -0.1 }); windowAt(k, 0, 2.7, 1.28, { w: 0.42, h: 0.6, box: undefined });
  k.lathe([[1.28, 0], [1.25, 0.25], [0.85, 1.0], [0.3, 1.4], [0, 1.45]], roof, 0, 4.2, 0, { n: 32 });
  k.at(0, 4.65, 1.35, () => {
    k.cyl(0.13, 0.13, 0.7, '#7a4b2c', 0, -0.5, -0.2, { rx: PI / 2 }); k.ball(0.24, '#d9a441', 0, 0, 0.2, { mat: 'metal' });
    for (let i = 0; i < 4; i++) k.at(0, 0, 0.12, () => { k.box(0.1, 3.1, 0.08, '#7a4b2c', 0, 0, 0); for (let j = 0; j < 9; j++) k.box(0.78, 0.05, 0.05, '#7a4b2c', 0.36, 0.6 + j * 0.29, 0); k.box(0.7, 2.4, 0.03, '#fffaf0', 0.4, 0.6, -0.035); k.box(0.05, 2.45, 0.06, '#7a4b2c', 0.74, 0.58, 0); }, { rz: i * PI / 2 + 0.42 });
  });
}
/** Rows of flowers in a patch `w` by `d`; `ok` says where they may grow. */
export function field(k, ctx, x0, z0, w, d, color, { kind = 'tulip', gap = 0.5, ok } = {}) {
  for (let r = 0; r * gap < d; r++) for (let x = -w / 2; x < w / 2; x += kind === 'tulip' ? 0.21 : 0.12) {
    const px = x0 + x + k.rand(-0.04, 0.04), pz = z0 - r * gap + k.rand(-0.05, 0.05); if (ctx.roadDist(px, pz) < 1.65 || (ok && !ok(px, pz))) continue;
    const y = ctx.height(px, pz), h = k.rand(0.36, 0.5), c = Array.isArray(color) ? color[r % color.length] : color;
    if (kind === 'tulip') { for (const s of [-1, 1]) k.one('blade', shade('#5da048', k.rand(-0.1, 0.1)), px, y, pz, { ry: s * 0.7, s: [0.09, h * 0.8, 0.25] }); for (let p = 0; p < 4; p++) k.one('petal', shade(c, k.rand(-0.06, 0.16)), px + Math.cos(p * 1.57) * 0.045, y + h + 0.05, pz + Math.sin(p * 1.57) * 0.045, { s: [0.062, 0.115, 0.062] }); }
    else { k.one('blade', '#7f9f6a', px, y, pz, { ry: k.rand(-1, 1), s: [0.07, h * 0.8, 0.2] }); for (let p = 0; p < 4; p++) k.one('petal', shade(c, k.rand(-0.1, 0.12) + p * 0.05), px + k.rand(-0.03, 0.03), y + h * 0.65 + p * 0.09, pz, { s: [0.085 - p * 0.012, 0.075, 0.08] }); }
  }
}
export function castle(k, { wall, roof, trim = '#fffaf0', flag, lit, scale = 1 }) {
  const cone = (r, h, y) => { k.cyl(0.02, r, h, shade(roof, -0.2), 0, y, 0, { n: 32 }); const rows = Math.ceil(h / 0.26); for (let i = 0; i < rows; i++) { const t = (i + 0.3) / rows, q = r * (1 - t) + 0.03, n = Math.max(4, Math.round(q * 6.28 / 0.26)); for (let j = 0; j < n; j++) { const a = (j + (i % 2) / 2) / n * PI * 2; if (Math.cos(a) < -0.4) continue; k.one('tile', shade(roof, k.rand(-0.1, 0.16)), Math.sin(a) * q, y + h * t, Math.cos(a) * q, { ry: a, rx: Math.atan2(h, r) - 0.1, s: [q * 6.4 / n, 0.1, 0.36] }); } } k.cyl(0.025, 0.03, 0.8, '#d9a441', 0, y + h - 0.05, 0, { mat: 'metal' }); k.plate([[0, 0], [0.62, 0.16], [0, 0.34]], 0.03, flag, { x: 0.02, y: y + h + 0.36 }); };
  const tower = (x, z, r, h, rh) => k.at(x, 0, z, () => {
    k.cyl(r, r * 1.08, h, wall, 0, 0, 0, { n: 36 }); k.lathe([[r, 0], [r * 1.22, 0.3], [r * 1.22, 0.72], [r * 1.1, 0.72]], trim, 0, h - 0.55, 0, { n: 36 });
    const n = Math.round(r * 11); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; k.box(0.22, 0.26, 0.16, trim, Math.sin(a) * r * 1.17, h + 0.12, Math.cos(a) * r * 1.17, { ry: a, r: 0.03 }); }
    for (let i = 0; i < h * r * 5; i++) { const a = k.rand(-1.3, 1.3); k.box(0.34, 0.17, 0.05, shade(wall, k.rand(-0.1, 0.12)), Math.sin(a) * r * 1.03, k.rand(0.2, h - 0.8), Math.cos(a) * r * 1.03, { ry: a, r: 0.03 }); }
    for (let y = h - 1.7, i = 0; y > 0.9 && i < 3; y -= 1.7, i++) for (const a of r > 0.95 ? [-0.55, 0.45] : [0.05]) k.at(Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 1.02, () => { k.box(0.4, 0.75, 0.1, trim, 0, 0, 0); k.cyl(0.2, 0.2, 0.1, trim, 0, 0.7, 0, { rx: PI / 2 }); k.box(0.26, 0.6, 0.1, lit ? '#ffd27a' : '#5d86a8', 0, 0.06, 0.03, { mat: 'lit', r: 0.02 }); k.cyl(0.13, 0.13, 0.1, lit ? '#ffd27a' : '#5d86a8', 0, 0.6, 0.03, { rx: PI / 2, mat: 'lit' }); if (lit) k.glow(0, 0.3, 0.7, '#ffab4a', 0.35); }, { ry: a });
    k.at(0, 0, 0, () => cone(r * 1.2, rh, h + 0.14));
  });
  k.at(0, 0, 0, () => {
    k.box(7.4, 2.6, 2.6, wall, 0, 0, 0); for (let i = 0; i < 13; i++) k.box(0.36, 0.38, 0.4, trim, -3.5 + i * 0.583, 2.75, 1.2, { r: 0.05 }); k.box(7.6, 0.22, 2.8, trim, 0, 2.55, 0);
    for (let i = 0; i < 60; i++) k.box(0.4, 0.19, 0.05, shade(wall, k.rand(-0.1, 0.12)), k.rand(-3.4, 3.4), k.rand(0.1, 2.3), 1.3, { r: 0.03 });
    k.box(3.7, 5.2, 2.2, wall, 0, 0, -0.7); k.box(3.9, 0.25, 2.4, trim, 0, 5.1, -0.7); for (let i = 0; i < 7; i++) k.box(0.34, 0.36, 0.34, trim, -1.7 + i * 0.567, 5.3, 0.3, { r: 0.05 });
    for (const x of [-1, 0, 1]) windowAt(k, x, 3.5, 0.42, { w: 0.4, h: 0.85, lit });
    k.torus(0.85, 0.16, trim, 0, 1.15, 1.36, { arc: PI }); for (const s of [-1, 1]) k.box(0.32, 1.2, 0.3, trim, s * 0.85, 0, 1.34); k.cyl(0.8, 0.8, 0.12, '#8a5230', 0, 1.1, 1.3, { rx: PI / 2 }); k.box(1.5, 1.2, 0.12, '#8a5230', 0, 0, 1.36); for (let i = 0; i < 5; i++) k.box(0.05, 1.75, 0.04, '#5d351d', -0.56 + i * 0.28, 0.02, 1.43); k.ball(0.07, '#d9a441', 0.12, 0.8, 1.47, { mat: 'metal' });
    tower(-3.7, 0.7, 0.95, 4.4, 2.5); tower(3.7, 0.7, 0.95, 4.4, 2.5); tower(-2.1, -0.4, 0.75, 6.6, 2.4); tower(2.1, -0.4, 0.75, 6.6, 2.4); tower(0, -0.9, 1.25, 8.2, 3.5);
  }, { s: scale });
}
export function stoneTower(k, c = '#d8cdbb') { k.cyl(1, 1.15, 3, c, 0, 0, 0, { n: 28 }); }
/** Parapets for the road's bridge, along z, `len` long. */
export function bridge(k, len, c = '#c2a27c') {
  for (const s of [-1, 1]) {
    for (let i = 0; i < len / 0.42; i++) { const t = (i + 0.5) / (len / 0.42), y = Math.sin(t * PI) * 0.3; k.one('stone', shade(c, k.rand(-0.1, 0.12)), s * 1.34, 0.3 + y, -len / 2 + t * len, { s: [0.3, 0.66 + y, 0.41] }); k.one('stone', shade(c, 0.25), s * 1.34, 0.72 + y * 1.5, -len / 2 + t * len, { s: [0.4, 0.14, 0.43] }); }
    for (const z of [-1, 1]) { k.box(0.5, 0.95, 0.5, shade(c, -0.08), s * 1.36, -0.1, z * len / 2); k.box(0.6, 0.12, 0.6, shade(c, 0.2), s * 1.36, 0.85, z * len / 2); }
  }
  // The arch seen from the front.
  k.box(2.9, 0.9, 0.3, shade(c, -0.12), 0, -0.95, len / 2 - 0.6);
}
export function boat(k, hull, sail, s = 1) {
  k.at(0, 0, 0, () => {
    const n = 14, L = 1.25, pts = i => { const t = i / n * 2 - 1, w = 0.5 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.4)); return [t * L, w, 0.42 + 0.22 * t * t]; };
    for (let i = 0; i < n; i++) { const a = pts(i), b = pts(i + 1); for (const q of [-1, 1]) k.sail([[a[0], a[2], q * a[1]], [b[0], b[2], q * b[1]], [a[0] * 0.85, -0.05, q * a[1] * 0.55], [b[0] * 0.85, -0.05, q * b[1] * 0.55]], i % 1 ? hull : hull); k.sail([[a[0], a[2] - 0.12, -a[1]], [b[0], b[2] - 0.12, -b[1]], [a[0], a[2] - 0.12, a[1]], [b[0], b[2] - 0.12, b[1]]], '#c58b4f'); }
    for (const q of [-1, 1]) k.tube(Array.from({ length: n + 1 }, (_, i) => { const p = pts(i); return [p[0], p[2], q * p[1]]; }), 0.04, '#fffaf0', { n: 28 });
    if (sail) { k.cyl(0.04, 0.05, 3, '#8a5a3a', 0, 0.3, 0); k.sail([[0.07, 3.15, 0], [0.09, 3.15, 0], [0.07, 0.75, 0], [1.25, 0.8, 0.1]], sail, 0.22); k.sail([[-0.07, 2.9, 0], [-0.09, 2.9, 0], [-0.07, 0.8, 0], [-0.95, 0.75, 0.1]], '#fffaf0', 0.18); k.plate([[0, 0], [0.4, 0.1], [0, 0.22]], 0.02, hull, { y: 3.15 }); }
    else { k.box(0.16, 0.08, 0.85, '#a9713f', -0.3, 0.32, 0); k.box(0.16, 0.08, 0.85, '#a9713f', 0.4, 0.32, 0); }
  }, { s, ry: k.rand(-0.35, 0.35) });
}
/** A narrow canal house with a stepped gable. */
export function canalHouse(k, { wall, door, lit, flower }) {
  const w = 2.5, h = 4.1, f = 1.2, roof = '#8a4a3c';
  k.box(w + 0.15, 0.25, 2.55, '#a89f95'); k.box(w, h, 2.4, wall, 0, 0.1, 0);
  for (let i = 0; i < 4; i++) k.box(w - i * 0.56, 0.44, 0.3, wall, 0, h + 0.08 + i * 0.44, f - 0.16), k.box(w - i * 0.56 + 0.1, 0.1, 0.4, '#fffaf0', 0, h + 0.46 + i * 0.44, f - 0.16);
  for (const s of [-1, 1]) k.box(0.1, 1.75, 2.3, roof, s * 0.62, h - 0.02, -0.12, { rz: s * 0.72 });
  k.cyl(0.2, 0.2, 0.08, lit ? '#ffd27a' : '#7fb3cf', 0, h + 0.75, f + 0.02, { rx: PI / 2, mat: 'lit' }); k.torus(0.22, 0.05, '#fffaf0', 0, h + 0.75, f + 0.04);
  for (const y of [1.75, 3.05]) for (const s of [-1, 1]) windowAt(k, s * 0.6, y, f, { w: 0.5, h: 0.75, lit: lit && k.r() < 0.85, box: y < 2 ? flower : undefined });
  k.box(0.72, 1.32, 0.12, '#fffaf0', -0.6, 0.12, f + 0.02); k.box(0.56, 1.2, 0.12, door, -0.6, 0.14, f + 0.05); windowAt(k, 0.55, 0.55, f, { w: 0.7, h: 0.7, lit });
  k.box(w + 0.1, 0.12, 0.2, '#fffaf0', 0, 1.42, f); if (lit) k.glow(0, 1, f + 1, '#ffab4a', 0.7);
}
export function lighthouse(k, lit) {
  for (let i = 0; i < 9; i++) k.one('stone', shade('#a39a90', k.rand(-0.12, 0.12)), Math.cos(i * 0.7) * 1.7, 0.15, Math.sin(i * 0.7) * 1.5, { ry: i, s: [1.1, 0.8, 0.95] });
  const R = y => 1.35 - y * 0.075; for (let i = 0; i < 7; i++) k.cyl(R(i + 1), R(i), 1, i % 2 ? '#d8443c' : '#fffaf0', 0, 0.3 + i, 0, { n: 44 });
  k.cyl(1.12, 0.95, 0.25, '#fffaf0', 0, 7.3, 0, { n: 44 }); k.torus(1.06, 0.035, '#2d3546', 0, 7.95, 0, { rx: PI / 2 }); for (let i = 0; i < 16; i++) k.cyl(0.02, 0.02, 0.42, '#2d3546', Math.cos(i * 0.3927) * 1.06, 7.54, Math.sin(i * 0.3927) * 1.06, { n: 6 });
  k.cyl(0.55, 0.55, 1, '#ffe08a', 0, 7.55, 0, { mat: 'lit', n: 12 }); for (let i = 0; i < 8; i++) k.box(0.05, 1, 0.05, '#2d3546', Math.cos(i * 0.785) * 0.57, 7.55, Math.sin(i * 0.785) * 0.57);
  k.lathe([[0.82, 0], [0.75, 0.15], [0.4, 0.62], [0.1, 0.85], [0, 0.88]], '#d8443c', 0, 8.55, 0); k.ball(0.12, '#d9a441', 0, 9.5, 0, { mat: 'metal' });
  k.box(0.7, 1.2, 0.2, '#3b7fb5', 0, 0.35, 1.3); for (const [y, a] of [[2.6, 0.3], [4.6, -0.3]]) k.box(0.3, 0.45, 0.12, lit ? '#ffd27a' : '#5d86a8', Math.sin(a) * R(y), y, Math.cos(a) * R(y), { ry: a, mat: 'lit' });
  if (lit) k.glow(0, 8, 0.9, '#ffd27a', 2);
}
export function beachHut(k, c) {
  k.box(1.7, 0.25, 1.7, '#a9713f'); for (let i = 0; i < 7; i++) k.box(0.225, 1.6, 0.08, i % 2 ? '#fffaf0' : c, -0.68 + i * 0.227, 0.25, 0.78, { r: 0.02 }); k.box(1.56, 1.6, 1.5, shade(c, 0.2), 0, 0.25, 0);
  k.plate([[-0.8, 0], [0.8, 0], [0, 0.72]], 0.08, '#fffaf0', { y: 1.85, z: 0.74 }); for (const s of [-1, 1]) k.box(1.12, 0.1, 1.9, c, s * 0.43, 2.12, 0.05, { rz: -s * 0.73 });
  k.box(0.6, 1.15, 0.08, shade(c, -0.25), 0, 0.27, 0.84); k.ball(0.045, '#e2b04a', 0.2, 0.85, 0.9, { mat: 'metal' }); k.torus(0.17, 0.06, '#ff6b5a', 0, 2.12, 0.86);
}
export function shell(k) { for (let i = 0; i < 7; i++) k.one('petal', shade('#ffd9c4', i % 2 ? 0.2 : -0.05), Math.sin((i - 3) * 0.32) * 0.12, 0.05, -Math.cos((i - 3) * 0.32) * 0.12, { ry: -(i - 3) * 0.32, s: [0.035, 0.03, 0.12] }); }
export function umbrella(k, c) { k.at(0, 0, 0, () => { k.cyl(0.04, 0.04, 2.3, '#fffaf0', 0, 0, 0); for (let i = 0; i < 12; i++) { const a0 = i / 12 * PI * 2, a1 = (i + 1) / 12 * PI * 2, p = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; k.sail([p(a0, 0.02, 2.4), p(a1, 0.02, 2.4), p(a0, 1.3, 1.85), p(a1, 1.3, 1.85)], i % 2 ? '#fffaf0' : c, 0.1); } k.ball(0.07, c, 0, 2.44, 0); }, { rz: 0.16 }); k.box(0.95, 0.05, 1.9, c, 1.15, 0.03, 0.3, { ry: 0.25 }); for (const z of [-0.5, 0, 0.5]) k.box(0.95, 0.055, 0.2, '#fffaf0', 1.15 + z * 0.25, 0.031, 0.3 + z, { ry: 0.25 }); k.ball(0.27, '#ffd23f', -0.75, 0.26, 0.5, { mat: 'gloss' }); }
export function snowman(k) {
  k.ball(0.62, '#f8fbff', 0, 0.52, 0); k.ball(0.45, '#f8fbff', 0, 1.33, 0); k.ball(0.33, '#f8fbff', 0, 1.95, 0);
  k.torus(0.31, 0.1, '#d8443c', 0, 1.68, 0, { rx: PI / 2 }); k.box(0.17, 0.5, 0.09, '#d8443c', 0.16, 1.18, 0.42, { rx: -0.15 });
  k.cyl(0.42, 0.42, 0.05, '#2d3546', 0, 2.2, 0); k.cyl(0.27, 0.29, 0.42, '#2d3546', 0, 2.23, 0); k.cyl(0.3, 0.3, 0.09, '#d8443c', 0, 2.27, 0);
  k.cyl(0.002, 0.065, 0.36, '#ff8c2b', 0, 1.78, 0.44, { rx: PI / 2, n: 12 }); for (const s of [-1, 1]) { k.ball(0.045, '#1d2333', s * 0.12, 2.03, 0.3); k.tube([[s * 0.38, 1.4, 0], [s * 0.75, 1.62, 0.1], [s * 1.0, 1.85, 0.1]], 0.032, '#7a4b33'); } for (const y of [1.2, 1.42]) k.ball(0.05, '#1d2333', 0, y, 0.44);
}
export function mountain(k, r, h, c, snowLine = 0.5, white = '#ffffff') {
  k.sailMat = 'far';
  const e = k.rand(0, 99), n = 40, m = 18;
  const P = (i, j) => { const t = j / m, a = (i % n) / n * PI * 2, x = Math.cos(a), y = Math.sin(a), rough = noise(x * 2.2 + e, y * 2.2 + t * 2.5) * 0.7 + noise(x * 6 + e, y * 6 + t * 7) * 0.4, q = r * (1 - t) ** 1.12 * (0.55 + rough); return [x * q + (noise(e, t * 3) - 0.5) * 1.3, h * t, y * q * 0.7]; };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const jag = snowLine + (noise(i * 0.55 + e, 3) - 0.5) * 0.5; k.sail([P(i, j + 1), P(i + 1, j + 1), P(i, j), P(i + 1, j)], j / m > jag ? white : shade(c, k.rand(-0.05, 0.05))); }
  k.sailMat = 'matte';
}
export function lollipop(k, a, b, s = 1) {
  k.at(0, 0, 0, () => {
    k.cyl(0.055, 0.055, 2, '#fffaf0', 0, 0, 0, { mat: 'gloss' }); k.cyl(0.72, 0.72, 0.26, b, 0, 2.42, 0, { rx: PI / 2, mat: 'gloss', n: 48 });
    for (const z of [0.13]) for (let q = 0; q < 2; q++) k.tube(Array.from({ length: 46 }, (_, i) => { const t = i / 45, an = t * 11 + q * PI, r = 0.05 + t * 0.62; return [Math.cos(an) * r, 2.55 + Math.sin(an) * r, z]; }), 0.062, q ? '#fffaf0' : a, { n: 110, mat: 'gloss' });
    k.torus(0.7, 0.1, a, 0, 2.55, 0, { mat: 'gloss' }); for (const q of [-1, 1]) k.ball(0.13, a, q * 0.15, 1.75, 0.08, { s: [1.2, 0.8, 0.5] });
  }, { s, rz: k.rand(-0.1, 0.1) });
}
export function crystal(k, c, s = 1) {
  k.at(0, 0, 0, () => { for (const [x, z, h, r, q] of [[0, 0, 1.9, 0.32, 0], [-0.42, 0.12, 1.2, 0.24, 0.32], [0.42, 0.1, 1.35, 0.25, -0.28], [0.12, 0.35, 0.75, 0.19, -0.12], [-0.2, 0.4, 0.55, 0.16, 0.25]]) k.at(x, -0.05, z, () => { k.cyl(r, r * 0.8, h * 0.72, shade(c, k.rand(-0.05, 0.12)), 0, 0, 0, { n: 6, mat: 'glass' }); k.cyl(0.005, r, h * 0.35, shade(c, 0.3), 0, h * 0.72, 0, { n: 6, mat: 'glass' }); }, { rz: q }); k.glow(0, 0.9, 0.9, c, 0.5); }, { s });
}
export function candyCane(k, c, s = 1) { k.at(0, 0, 0, () => { const p = t => t < 0.7 ? [0, t / 0.7 * 1.9, 0] : [0.38 - 0.38 * Math.cos((t - 0.7) / 0.3 * PI), 1.9 + 0.38 * Math.sin((t - 0.7) / 0.3 * PI), 0]; for (let i = 0; i < 22; i++) { const a = p(i / 22), b = p((i + 1) / 22); k.tube([a, b], 0.14, i % 2 ? '#fffaf0' : c, { n: 2, mat: 'gloss' }); } k.ball(0.14, c, ...p(1), { mat: 'gloss' }); }, { s, ry: k.rand(-0.4, 0.4) }); }
export function gumdrop(k, c) { k.lathe([[0, 0], [0.42, 0], [0.44, 0.1], [0.36, 0.45], [0.2, 0.66], [0, 0.72]], c, 0, 0, 0, { mat: 'gloss' }); for (let i = 0; i < 60; i++) { const a = k.r() * 6.3, y = k.r() * 0.6; k.one('petal', '#ffffff', Math.cos(a) * (0.44 - y * 0.32), y, Math.sin(a) * (0.44 - y * 0.32), { s: 0.018 }); } }
export function pumpkin(k, s = 1) { k.at(0, 0, 0, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.ball(0.3, shade('#ef8a2c', k.rand(-0.08, 0.08)), Math.cos(a) * 0.24, 0.3, Math.sin(a) * 0.24, { ry: -a, s: [0.95, 1, 0.62] }); } k.tube([[0, 0.5, 0], [0.03, 0.68, 0], [0.14, 0.78, 0]], 0.05, '#6f8a3c', { n: 6 }); }, { s }); }
export function hay(k) { k.cyl(0.72, 0.72, 1.25, '#e2b95a', 0, 0.09, 0, { rx: PI / 2, n: 32 }); for (let i = 0; i < 380; i++) { const a = k.r() * 6.3; k.one('needle', shade('#eccb74', k.rand(-0.2, 0.2)), Math.cos(a) * 0.72, 0.715 + Math.sin(a) * 0.72, k.rand(-0.6, 0.6), { ry: k.rand(-3, 3), rx: k.rand(-0.5, 0.5), s: 0.2 }); } for (let i = 1; i < 5; i++) k.torus(i * 0.14, 0.025, '#c99a3f', 0, 0.715, 0.64); }
export function leafPile(k, c, r = 0.8) { for (let i = 0; i < 170 * r; i++) { const a = k.r() * 6.3, q = Math.sqrt(k.r()) * r; k.one('leaf', shade(k.pick(c), k.rand(-0.1, 0.15)), Math.cos(a) * q, 0.03 + (1 - q / r) * 0.24, Math.sin(a) * q * 0.75, { ry: k.rand(-3, 3), rx: k.rand(-0.4, 0.4), s: k.rand(0.13, 0.22) }); } }
/** A baker's house: a cottage-shaped shop with an oven chimney and a giant sign. */
export function bakery(k, o) { townHouse(k, { ...o, floors: 1, w: 4.4 }); k.at(0, 3.55, 1.95, () => { k.box(2.9, 0.75, 0.16, '#8a4f2c', 0, -0.3, -0.42, { r: 0.1 }); k.box(2.7, 0.55, 0.16, '#a9683a', 0, -0.2, -0.37, { r: 0.08 }); for (let i = -1; i <= 1; i++) croissant(k, i * 0.8, -0.1, -0.2, 0.55, 0); }); }
export function breadStall(k, c) { cart(k, c); for (let i = 0; i < 5; i++) loaf(k, -0.8 + i * 0.4, 1.58, 0.05, 1); }
export function baguettes(k) { k.lathe([[0, 0], [0.4, 0], [0.5, 0.75], [0.54, 0.75], [0.54, 0.85], [0.42, 0.85]], '#b9763f'); for (let i = 0; i < 7; i++) k.tube([[Math.cos(i) * 0.12, 0.4, Math.sin(i) * 0.12], [Math.cos(i) * 0.3, 1.55, Math.sin(i) * 0.2]], 0.095, shade('#dd9f52', k.rand(-0.1, 0.1)), { n: 4 }); }
export function gazebo(k, roof = '#4f8f8a') {
  const N = 8, R = 1.9, q = i => i / N * PI * 2 + PI / N; k.cyl(R + 0.35, R + 0.45, 0.25, '#e6ddd0', 0, 0, 0, { n: 8 }); k.cyl(R + 0.1, R + 0.15, 0.2, '#f6f0e4', 0, 0.25, 0, { n: 8 });
  for (let i = 0; i < N; i++) { const x = Math.cos(q(i)) * R, z = Math.sin(q(i)) * R; k.lathe([[0.14, 0], [0.09, 0.15], [0.08, 2.2], [0.15, 2.35]], '#fffaf0', x, 0.44, z); const m = (q(i) + q(i + 1)) / 2; if (i !== 1) { k.box(1.35, 0.07, 0.07, '#fffaf0', Math.cos(m) * R * 0.93, 1.1, Math.sin(m) * R * 0.93, { ry: PI / 2 - m }); for (let j = -3; j <= 3; j++) k.box(0.05, 0.6, 0.05, '#fffaf0', Math.cos(m) * R * 0.93 - Math.sin(m) * j * 0.18, 0.5, Math.sin(m) * R * 0.93 + Math.cos(m) * j * 0.18); } }
  k.torus(R, 0.12, '#fffaf0', 0, 2.85, 0, { rx: PI / 2 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, b = (i + 1) / 16 * PI * 2, p = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; k.sail([p(a, 0.05, 4.6), p(b, 0.05, 4.6), p(a, 1.3, 3.5), p(b, 1.3, 3.5)], i % 2 ? shade(roof, 0.25) : roof, 0.08); k.sail([p(a, 1.3, 3.5), p(b, 1.3, 3.5), p(a, 2.3, 2.8), p(b, 2.3, 2.8)], i % 2 ? shade(roof, 0.25) : roof, 0.08); }
  k.lathe([[0.2, 0], [0.08, 0.2], [0.14, 0.4], [0.02, 0.8]], '#d9a441', 0, 4.5, 0, { mat: 'metal' });
  for (let i = 0; i < 90; i++) { const a = k.rand(0.2, 2.9); k.one('petal', k.pick(['#ff8fb0', '#ffffff', '#ff5a78']), Math.cos(a) * (R + 0.15), 2.8 + k.rand(-0.16, 0.16), Math.sin(a) * (R + 0.15), { s: k.rand(0.06, 0.1) }); }
}
