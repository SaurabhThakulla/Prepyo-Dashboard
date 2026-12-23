// The modelling kit: solid parts are merged into one mesh per material, small repeated parts (leaves, tiles, stones, grass) are instanced.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = c => new THREE.Color(c);
export const mix = (a, b, t) => C(a).lerp(C(b), t);
export function rng(seed) {
  let a = seed * 7919 + 13;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g;
}
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cache = new Map();
const geo = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

export class Kit {
  constructor(seed) {
    this.r = rng(seed); this.m = new THREE.Matrix4(); this.stack = []; this.sailMat = 'matte'; this.solid = {}; this.many = {}; this.lights = [];
  }
  rand(a, b) { return a + (b - a) * this.r(); }
  pick(list) { return list[Math.floor(this.r() * list.length)]; }
  /** Runs `fn` with everything it adds moved, turned (about y) and scaled. */
  at(x, y, z, fn, { ry = 0, rx = 0, rz = 0, s = 1 } = {}) {
    this.stack.push(this.m.clone());
    const sc = Array.isArray(s) ? V(...s) : V(s, s, s);
    this.m.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), sc));
    fn(); this.m = this.stack.pop();
  }
  add(g, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, mat = 'matte' } = {}) {
    const sc = Array.isArray(s) ? V(...s) : V(s, s, s);
    const m = this.m.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), sc));
    const h = g.clone().applyMatrix4(m);
    for (const k of Object.keys(h.attributes)) if (k !== 'position' && k !== 'normal') h.deleteAttribute(k);
    const n = h.attributes.position.count, c = C(color), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    h.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!h.index) h.setIndex([...Array(n).keys()]);
    (this.solid[mat] ??= []).push(h);
  }
  // Basic shapes; `y` is the foot of the shape.
  box(w, h, d, c, x = 0, y = 0, z = 0, o = {}) {
    const r = Math.min(o.r ?? 0.05, w / 2.01, h / 2.01, d / 2.01);
    this.add(geo(`b${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)}`, () => new RoundedBoxGeometry(w, h, d, 3, r)), c, { x, y: y + h / 2, z, ...o });
  }
  cyl(rt, rb, h, c, x = 0, y = 0, z = 0, o = {}) { this.add(geo(`c${rt},${rb},${h},${o.n ?? 24}`, () => new THREE.CylinderGeometry(rt, rb, h, o.n ?? 24)), c, { x, y: y + h / 2, z, ...o }); }
  ball(r, c, x = 0, y = 0, z = 0, o = {}) { this.add(geo('s', () => new THREE.SphereGeometry(1, 28, 20)), c, { x, y, z, ...o, s: Array.isArray(o.s) ? o.s.map(k => k * r) : r }); }
  torus(R, r, c, x, y, z, o = {}) { this.add(geo(`t${R},${r},${o.arc ?? 7}`, () => new THREE.TorusGeometry(R, r, 12, 40, o.arc ?? Math.PI * 2)), c, { x, y, z, ...o }); }
  lathe(points, c, x = 0, y = 0, z = 0, o = {}) { this.add(new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), o.n ?? 40), c, { x, y, z, ...o }); }
  tube(points, r, c, o = {}) { this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => V(...p))), o.n ?? 24, r, 10), c, o); }
  /** A flat outline given depth `d` along z, its corners softened. */
  plate(points, d, c, o = {}) {
    const sh = points instanceof THREE.Shape ? points : new THREE.Shape(points.map(p => new THREE.Vector2(...p)));
    this.add(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 20 }), c, o);
  }
  /** One instance of a small part. */
  one(kind, color, x, y, z, { rx = 0, ry = 0, rz = 0, s = 1 } = {}) {
    const sc = Array.isArray(s) ? V(...s) : V(s, s, s);
    const m = this.m.clone().multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), sc));
    (this.many[kind] ??= []).push([m, C(color)]);
  }
  /** A light that shines at night (a lamp, a window). */
  glow(x, y, z, color = '#ffb347', power = 1) { this.lights.push([V(x, y, z).applyMatrix4(this.m), C(color), power]); }

  build(scene, night) {
    const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
    const mats = {
      matte: std({ roughness: 0.82 }),
      gloss: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide }),
      metal: std({ roughness: 0.35, metalness: 0.75 }),
      glass: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.08, clearcoat: 1 }),
      lit: night ? new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.9, 1.9, 1.9), fog: false }) : new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.1, clearcoat: 1 }),
      cloud: std({ roughness: 1, fog: false }), far: std({ roughness: 1, fog: false }),
    };
    for (const [k, list] of Object.entries(this.solid)) {
      const mesh = new THREE.Mesh(mergeGeometries(list), mats[k]); mesh.castShadow = k !== 'lit'; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
    }
    const shapes = {
      leaf: leafGeo(1, 0.62), needle: leafGeo(1, 0.3), petal: new THREE.SphereGeometry(1, 8, 6), blade: bladeGeo(),
      tile: new RoundedBoxGeometry(1, 0.2, 1, 2, 0.09), stone: new RoundedBoxGeometry(1, 1, 1, 3, 0.22), snow: new THREE.SphereGeometry(1, 14, 10),
    };
    const im = { leaf: std({ roughness: 0.7 }), needle: std({ roughness: 0.75 }), petal: std({ roughness: 0.55 }), blade: std({ roughness: 0.8 }), tile: std({ roughness: 0.62 }), stone: std({ roughness: 0.72 }), snow: std({ roughness: 0.9 }) };
    for (const m of Object.values(im)) m.vertexColors = false;
    for (const [k, list] of Object.entries(this.many)) {
      const mesh = new THREE.InstancedMesh(shapes[k], im[k], list.length);
      list.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c); });
      mesh.castShadow = k !== 'blade'; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
    }
  }
}
function leafGeo(l, w) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -w / 2, 0.1, l * 0.45, w / 2, 0.1, l * 0.45, 0, 0.02, l, 0, -0.06, l * 0.45], 3));
  g.setIndex([0, 4, 1, 0, 2, 4, 1, 4, 3, 4, 2, 3]); g.computeVertexNormals(); return g;
}
function bladeGeo() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.32, 0.55, 0.12, 0.32, 0.55, 0.12, 0, 1, 0.42], 3));
  // Lit like the ground it grows from, so a lawn reads as one soft surface.
  g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(5).fill([0, 1, 0.15]).flat(), 3));
  g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); return g;
}
/** Cloth: a patch from corners (or a fan from the first two), bulging by `puff`. */
Kit.prototype.sail = function (p, c, puff = 0, fan = false) {
  const g = new THREE.BufferGeometry(), v = p.map(q => V(...q));
  if (fan) {
    const pos = v.flatMap(q => [q.x, q.y, q.z]); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex([0, 2, 3, 0, 3, 1, 1, 3, 4]);
  } else {
    const n = 6, pos = [], idx = [], nor = V(0, 0, 0).crossVectors(v[2].clone().sub(v[0]), v[3].clone().sub(v[2])).normalize(); if (nor.y < 0) nor.negate();
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const a = v[0].clone().lerp(v[1], j / n), b = v[2].clone().lerp(v[3], j / n), q = a.lerp(b, i / n).addScaledVector(nor, puff * Math.sin(Math.PI * j / n) * Math.min(1, i / 2) * 0.6 - puff * Math.sin(Math.PI * i / n) * 0.5);
      pos.push(q.x, q.y, q.z); if (i < n && j < n) { const o = i * (n + 1) + j; idx.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2); }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  }
  g.computeVertexNormals(); this.add(g, c, { mat: this.sailMat });
};
/** A block narrowing from w0 x d0 at the foot to w1 x d1 at height h. */
Kit.prototype.prism = function (w0, d0, w1, d1, h, c, y = 0) {
  const q = (w, d, yy) => [[-w / 2, yy, d / 2], [w / 2, yy, d / 2], [w / 2, yy, -d / 2], [-w / 2, yy, -d / 2]], a = q(w0, d0, 0), b = q(w1, d1, h), pos = [];
  const quad = (p0, p1, p2, p3) => pos.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
  for (let i = 0; i < 4; i++) quad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]); quad(b[0], b[1], b[2], b[3]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); this.add(g, c, { y });
};
