// Lays out a scene on its ground, lights it and renders it. The camera is a long way off and looks down, so the picture has one scale all over
// and the road can be drawn to an exact line, which the web page then puts its levels on.
import * as THREE from 'three';
import { CLOUD_BANK, LAYOUTS, roadAt, SCENE_HOUR } from '../../src/lib/learn/world.ts';
import { Kit, mix, C, noise, smooth } from './kit.js';
import { SCENES, LIGHTS } from './scenes.js';
import { billow, cloudPuff } from './props.js';

export const S = 50, TILT = 0.72, SIN = Math.sin(TILT), COS = Math.cos(TILT);
/** Pixels from the bottom of the picture → how far back on flat ground. */
export const back = v => -v / (S * SIN);
/** The page's road in the model's own pixels: a phone's picture is modelled full size and shrunk. */
export const roadPx = (v, layout) => roadAt(layout, v * LAYOUTS[layout].scale) / LAYOUTS[layout].scale;

export function make(name, layout, opt = {}) {
  const def = { ...SCENES[name], light: LIGHTS[SCENE_HOUR[name]] }, { width, scale, heights } = LAYOUTS[layout], W = width / scale, H = heights[opt.length] / scale, k = new Kit(def.seed ?? 5), scene = new THREE.Scene();
  const EDGE = back(H - 480); // the land starts to fall away here, to make a horizon
  const halfW = W / S / 2 + 3, zFar = EDGE - 24, L = def.light;
  // Distance to the road's middle line, sampled once.
  const line = []; for (let v = -150; v <= H - 90; v += 6) line.push([roadPx(v, layout) / S, back(v)]);
  const roadDist = (x, z) => { let m = 1e9; for (const p of line) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
  const fall = z => (z < EDGE ? -0.036 * (EDGE - z) ** 2 : 0);
  const water = def.water?.({ halfW, EDGE, back, phone: layout === 'phone', H }), dip = water ? water.dip : () => 0;
  const height = (x, z) => fall(z) + (def.hills ?? 1) * (water ? 1 - water.shore(x, z, 2.2) : 1) * smooth(1.6, 6, roadDist(x, z)) * (noise(x * 0.16 + 9, z * 0.16) * 1.7 - 0.45 + noise(x * 0.5, z * 0.5) * 0.2) - dip(x, z);
  const ctx = { k, W, H, area: (W * H) / (2400 * 1910), halfW, EDGE, fall, line, roadDist, height, roadX: z => roadPx(-z * S * SIN, layout) / S, lit: L.night, back, phone: layout === 'phone', S, SIN, COS };

  // Ground.
  const nx = Math.round(halfW * 5), nz = Math.round(H / 5.6), g = new THREE.PlaneGeometry(halfW * 2, 1, nx, nz), pos = g.attributes.position, col = [], z0 = 6;
  const groundColor = (x, z) => { const n = noise(x * 0.35 + 3, z * 0.35) * 0.65 + noise(x * 1.3, z * 1.3) * 0.35, c = mix(def.ground[0], def.ground[1], n), s = water ? water.shore(x, z) : 0; return s > 0 ? c.lerp(C(water.sand), s) : c; };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = z0 + (0.5 - pos.getY(i)) * (zFar - z0); pos.setXYZ(i, x, height(x, z), z);
    const c = groundColor(x, z); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); 
  { const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } }
  g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); ground.receiveShadow = ground.castShadow = true; scene.add(ground);

  // Road: a bed of sand, rows of cobbles across it and a kerb on both sides.
  const R = 1.02, r = def.road;
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i], [px, pz] = line[i - 1], len = Math.hypot(x - px, z - pz); ctx.along = (ctx.along ?? 0) + len;
    while ((ctx.next ?? 0) < ctx.along) {
      ctx.next = (ctx.next ?? 0) + 0.34; ctx.row = (ctx.row ?? 0) + 1;
      const t = 1 - (ctx.along - ctx.next + 0.34) / len, cx = px + (x - px) * t, cz = pz + (z - pz) * t, ry = Math.atan2(x - px, z - pz), y = height(cx, cz) + dip(cx, cz); // over water the road is a bridge
      k.at(cx, y, cz, () => {
        k.box(R * 2 + 0.3, 0.1, 0.5, r.bed, 0, -0.04, 0, { r: 0.02 });
        const n = 5; for (let j = 0; j < n; j++) { const w = (R * 2) / n; k.one('stone', mix(k.pick(r.stones), '#ffffff', k.rand(0, 0.12)), -R + (j + 0.5) * w + (ctx.row % 2 ? 0.1 : -0.1), 0.06 + k.rand(-0.012, 0.018), k.rand(-0.02, 0.02), { ry: k.rand(-0.06, 0.06), s: [w * 0.92, 0.12, 0.315] }); }
        if (ctx.row % 2) for (const s of [-1, 1]) k.one('stone', mix(r.kerb, '#ffffff', k.rand(0, 0.2)), s * (R + 0.2), 0.09, 0, { ry: k.rand(-0.08, 0.08), s: [0.27, 0.27, 0.6] });
      }, { ry });
    }
  }
  // Grass, thinner where feet go.
  if (def.grass) for (let i = 0, n = halfW * 2 * (13 - EDGE) * (opt.quick ? 60 : 130); i < n; i++) {
    const x = k.rand(-halfW, halfW), z = k.rand(EDGE - 13, 1), d = roadDist(x, z); if (d < 1.3 || (water && water.shore(x, z) > 0.25) || (def.bare && def.bare(x, z, ctx))) continue;
    k.one('blade', mix(groundColor(x, z), k.pick(def.grass), k.rand(0.15, 0.6)), x, height(x, z) - 0.02, z, { ry: k.rand(-1.2, 1.2), s: [k.rand(0.05, 0.085), k.rand(0.14, 0.3), 0.25] });
  }
  if (water) {
    const w = new THREE.PlaneGeometry(1, 1, Math.round(halfW * 9), Math.round(H / 2.7)), p = w.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * halfW * 2, z = z0 + (0.5 - p.getY(i)) * (zFar - z0), d = dip(x, z), n = noise(x * 1.1 + z * 0.5, z * 3.2) * 0.6 + noise(x * 2.7, z * 6) * 0.4;
      p.setXYZ(i, x, fall(z) + water.y + n * 0.09, z);
      const q = mix(water.shallow, water.deep, smooth(-water.y, 1.6, d)).lerp(C('#ffffff'), smooth(0.72, 0.9, n) * 0.35); c.push(q.r, q.g, q.b);
    }
    w.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); { const a = w.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } } w.computeVertexNormals();
    if (w.attributes.normal.getY(0) < 0) { const n = w.attributes.normal; for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
    const m = new THREE.Mesh(w, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m);
    ctx.wet = (x, z) => dip(x, z) > -water.y * 0.7; ctx.waterY = water.y; ctx.river = water.river;
  } else ctx.wet = () => false;
  def.build(ctx);
  k.build(scene, L.night);

  // Camera: the picture's foot is flat ground at z = 0.
  const cam = new THREE.OrthographicCamera(-W / S / 2, W / S / 2, H / S, 0, 0.1, 400), dir = new THREE.Vector3(0, -SIN, -COS);
  cam.position.copy(dir).multiplyScalar(-90); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  scene.fog = new THREE.Fog(L.haze, 104 - EDGE * COS, 104 - EDGE * COS + (L.hazeFar ?? 60));
  return { scene, cam, W, H, k, L };
}
/** A long bank of cloud on nothing, which the page lays over the join between two units. */
function bank(L) {
  const W = LAYOUTS.wide.width, H = CLOUD_BANK, k = new Kit(12), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-W / S / 2, W / S / 2, H / S / 2, -H / S / 2, 0.1, 400);
  cam.position.set(0, 90 * SIN, 90 * COS); cam.lookAt(0, 0, 0);
  for (let i = 0; i < 150; i++) { const r = k.rand(0.55, 1.15); billow(k, r, '#ffffff', -W / S / 2 - 1 + (W / S + 2) * i / 149, k.rand(-1, 1) * (1.75 - r) * 0.9, k.rand(-0.5, 0.5)); }
  k.box(W / S + 4, 0.7, 0.4, '#ffffff', 0, -0.45, -0.4, { mat: 'cloud' });
  k.build(scene, false); return { scene, cam, W, H, k, L, clear: true };
}
/** One cloud on nothing, to drift across the sky. */
function puff(L) {
  const W = 420, H = 200, k = new Kit(23), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-W / S / 2, W / S / 2, H / S / 2, -H / S / 2, 0.1, 400);
  cam.position.set(0, 90 * SIN, 90 * COS); cam.lookAt(0, 0, 0); k.at(0, -1.1, 0, () => cloudPuff(k, 1.45)); k.build(scene, false); return { scene, cam, W, H, k, L, clear: true };
}

/** Many passes, each lit by one point of the sun and one of the sky, averaged: soft shadows, shade in every corner, smooth edges. */
export function render(name, layout, { passes = 200, scale = 1, quick = false, length = 'normal' } = {}) {
  const [kind, hour] = name.split(':'), { scene, cam, W, H, k, L, clear } = kind === 'bank' ? bank(LIGHTS[hour]) : kind === 'puff' ? puff(LIGHTS[hour]) : make(name, layout, { quick, length });
  const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  const w = Math.round(W * scale), h = Math.round(H * scale); gl.setSize(w, h, false); gl.toneMapping = THREE.NoToneMapping;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.autoClear = true;
  const lightOf = (map) => { const l = new THREE.DirectionalLight('#fff', 1); l.castShadow = true; l.shadow.mapSize.set(map, map); const far = H / S / SIN / 2 + 16; Object.assign(l.shadow.camera, { left: -W / S / 2 - 14, right: W / S / 2 + 14, top: far, bottom: -far, near: 1, far: 400 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; scene.add(l, l.target); l.target.position.set(0, 0, clear ? 0 : -H / S / SIN / 2 - 4); return l; };
  const sun = lightOf(4096), sky = lightOf(2048); sun.color.set(L.sun); sun.intensity = L.sunPower;
  scene.add(new THREE.HemisphereLight(L.sky, L.bounce, L.fill ?? 0.45));
  const lamps = Array.from({ length: Math.min(4, k.lights.length) }, () => { const p = new THREE.PointLight('#fff', 1, 9, 1.6); scene.add(p); return p; });
  const type = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace }, one = new THREE.WebGLRenderTarget(w, h, type), sum = new THREE.WebGLRenderTarget(w, h, { ...type, type: THREE.FloatType, depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
  const vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const addMat = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: `uniform sampler2D t; uniform float n; varying vec2 u; void main(){ gl_FragColor=min(texture2D(t,u),vec4(8.))/n; }`, uniforms: { t: { value: one.texture }, n: { value: passes } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true, toneMapped: false });
  const skyMat = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,1.,1.); }', depthWrite: false, depthTest: false, uniforms: { a: { value: C(L.skyTop) }, b: { value: C(L.skyLow) }, low: { value: 1 - 285 / H } }, fragmentShader: 'uniform vec3 a,b; uniform float low; varying vec2 u; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(low,1.,u.y)),1.); }' });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat); bg.frustumCulled = false; bg.renderOrder = -1; if (!clear) scene.add(bg);
  gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear();
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const sunDir = new THREE.Vector3(...L.from).normalize(), base = cam.position.clone();
  for (let i = 1; i <= passes; i++) {
    const a = halton(i, 2), b = halton(i, 3), c = halton(i, 5), d = halton(i, 7);
    cam.setViewOffset(w, h, a - 0.5, b - 0.5, w, h); cam.position.copy(base);
    const spread = L.soft ?? 0.045, t = c * 6.283, q = Math.sqrt(d) * spread;
    sun.position.copy(sunDir).add(new THREE.Vector3(Math.cos(t) * q, Math.sin(t) * q * 0.6, Math.sin(t) * q)).normalize().multiplyScalar(180).add(sun.target.position);
    const up = Math.sqrt(halton(i, 11) * 0.94 + 0.05), e = halton(i, 13) * 6.283, out = Math.sqrt(1 - up * up);
    sky.position.set(Math.cos(e) * out, up, Math.sin(e) * out).multiplyScalar(180).add(sky.target.position);
    sky.color.copy(C(L.skyLight ?? L.sky)).lerp(C(L.sun), Math.max(0, sky.position.clone().sub(sky.target.position).normalize().dot(sunDir)) * 0.35); sky.intensity = L.skyPower * 1.35;
    lamps.forEach((p, j) => { const [at, col, pow] = k.lights[(i * lamps.length + j * 7 + i) % k.lights.length]; p.position.copy(at); p.color.copy(col); p.intensity = pow * (L.lampPower ?? 9) * k.lights.length / lamps.length; });
    gl.setRenderTarget(one); gl.render(scene, cam);
    quad.material = addMat; gl.autoClear = false; gl.setRenderTarget(sum); gl.render(qs, qc); gl.autoClear = true;
    if (i % 8 === 0) gl.getContext().finish(); // short jobs, so Windows does not think the card has hung
  }
  quad.material = new THREE.ShaderMaterial({ vertexShader: vs, toneMapped: false, uniforms: { t: { value: sum.texture }, ex: { value: L.exposure ?? 1 } }, fragmentShader: `uniform sampler2D t; uniform float ex; varying vec2 u;
    void main(){ vec4 q=texture2D(t,u); vec3 c=q.rgb/max(q.a,.001)*ex;
      vec3 x=c*.72; c=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); // filmic
      float l=dot(c,vec3(.2126,.7152,.0722)); c=clamp(mix(vec3(l),c,1.0),0.,1.);
      gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c))*q.a,q.a); }` });
  gl.setRenderTarget(null); gl.render(qs, qc);
  const png = gl.domElement.toDataURL('image/png');
  if (gl.getContext().isContextLost()) throw new Error(`${name}: the graphics card gave up; close other 3D programs and render it again`);
  return { png };
}
window.renderWorld = render;
