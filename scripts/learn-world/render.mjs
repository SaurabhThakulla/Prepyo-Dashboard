// Renders the Learn map's pictures from the 3D models beside this file into public/learn-world.
//   node scripts/learn-world/render.mjs [scene or bank or puff] [wide|phone] [--quick]
// With no names it makes every picture (about ten minutes). --quick is a rough look, written to OUT only.
// Needs three, esbuild and puppeteer-core, which this app does not ship: they come from ../prepyo-videos, with Chrome and ffmpeg.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), videos = resolve(here, '../../../prepyo-videos'), remotion = join(videos, 'ncc-cds-videos/remotion');
const esbuild = createRequire(join(remotion, 'package.json'))('esbuild'), puppeteer = createRequire(join(videos, 'package.json'))('puppeteer-core');
const [only, onlyLayout] = process.argv.slice(2).filter(a => !a.startsWith('--')), quick = process.argv.includes('--quick');
const out = quick ? process.env.OUT : resolve(here, '../../public/learn-world');
if (!out) throw new Error('--quick needs OUT, a folder for rough pictures');
mkdirSync(out, { recursive: true });

const normal = ['cafe-street', 'library-village', 'bakery-street', 'clocktower-square', 'lavender-village', 'tulip-garden', 'garden-maze', 'castle-valley', 'canal-town', 'seaside', 'autumn-park', 'snowy-mountains'];
const long = ['clocktower-square', 'lavender-village', 'castle-valley', 'seaside', 'autumn-park']; // the places of the 26-level work courses
const jobs = [
  ...['wide', 'phone'].flatMap(layout => [...normal.map(s => [s, layout, 'normal']), ['sky-castle', layout, 'castle'], ...long.map(s => [s, layout, 'long'])]),
  ...['bank', 'puff'].flatMap(kind => ['morning', 'noon', 'gold', 'sunset', 'dusk', 'night'].map(hour => [`${kind}:${hour}`, 'wide', 'normal'])),
].filter(([name, layout]) => (!only || only.split(',').includes(name.split(':')[0])) && (!onlyLayout || layout === onlyLayout));

const js = (await esbuild.build({ entryPoints: [join(here, 'world.js')], bundle: true, write: false, format: 'iife', nodePaths: [join(remotion, 'node_modules')] })).outputFiles[0].text;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--use-angle=d3d11', '--enable-gpu', '--force_high_performance_gpu', '--ignore-gpu-blocklist'] });
try {
  for (const [name, layout, length] of jobs) {
    const t = Date.now(), page = await browser.newPage(); // a fresh page gives the graphics card its memory back
    page.on('pageerror', e => console.error('page:', e.message));
    await page.setContent('<!doctype html><body></body>'); await page.addScriptTag({ content: js });
    const { png } = await page.evaluate((n, l, options) => window.renderWorld(n, l, options), name, layout, quick ? { passes: 30, scale: layout === 'phone' ? 0.74 : 0.6, quick, length } : { passes: 200, scale: layout === 'phone' ? 0.74 * 2 : 1, length });
    await page.close();
    const base = join(out, name.includes(':') ? name.replace(':', '-') : `${name}-${layout}${length === 'long' ? '-long' : ''}`);
    writeFileSync(`${base}.png`, Buffer.from(png.split(',')[1], 'base64'));
    if (!quick) { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${base}.png`, '-c:v', 'libwebp', '-quality', '76', '-compression_level', '6', `${base}.webp`]); rmSync(`${base}.png`); }
    console.log(base.split(/[\\/]/).pop(), `${((Date.now() - t) / 1000).toFixed(0)}s`);
  }
} finally { await browser.close(); }
