/**
 * Rich, lush top-down 3D-shaded SVG biome backdrops for French units 12 and 14–21
 * while their unique generated 3D diorama images await the image-gen quota reset.
 *
 * Strictly top-down (zero sky, zero flat cartoon houses) so level spheres always
 * sit on grounded terrain with shaded hedges, cobblestone plazas, fountains,
 * warm glowing lanterns, and colorful foliage matching each unit's own palette.
 */
interface BiomePalette {
  grass1: string;
  grass2: string;
  leaf1: string;
  leaf2: string;
  leaf3: string;
  flower1: string;
  flower2: string;
  stone: string;
  water?: string;
}

const BIOMES: Record<string, BiomePalette> = {
  'fr-int-pronouns': {
    grass1: '#8fc7b6', grass2: '#5d9989',
    leaf1: '#3d8f7e', leaf2: '#56b09a', leaf3: '#88d4bf',
    flower1: '#fef08a', flower2: '#f9a8d4', stone: '#efe2cb', water: '#5eb8c4',
  },
  'fr-int-convo-news': {
    grass1: '#b7c4d6', grass2: '#7a8da8',
    leaf1: '#4c678a', leaf2: '#6b87ab', leaf3: '#9cb3cf',
    flower1: '#fde68a', flower2: '#fda4af', stone: '#e7dfd2',
  },
  'fr-int-canada': {
    grass1: '#d9c5be', grass2: '#a6837c',
    leaf1: '#b91c1c', leaf2: '#dc2626', leaf3: '#f97316',
    flower1: '#fef3c7', flower2: '#fca5a5', stone: '#efe6dc',
  },
  'fr-adv-tenses-voice': {
    grass1: '#dec493', grass2: '#a68553',
    leaf1: '#65803d', leaf2: '#89a34f', leaf3: '#c2cc6b',
    flower1: '#fef08a', flower2: '#fde68a', stone: '#f0e2c6',
  },
  'fr-adv-connectors-letters': {
    grass1: '#c6b3df', grass2: '#8b71b0',
    leaf1: '#5d4785', leaf2: '#8068ab', leaf3: '#b49ed6',
    flower1: '#fbcfe8', flower2: '#fef08a', stone: '#efe5f2',
  },
  'fr-adv-verbs-idioms': {
    grass1: '#7ab38a', grass2: '#467a57',
    leaf1: '#1e6b3f', leaf2: '#2f8f56', leaf3: '#68c488',
    flower1: '#fef08a', flower2: '#f472b6', stone: '#e3dbc8', water: '#4ca69a',
  },
  'fr-adv-ideas-society': {
    grass1: '#98bdd9', grass2: '#5f8aad',
    leaf1: '#2f6a94', leaf2: '#4a8ab5', leaf3: '#88bede',
    flower1: '#e0f2fe', flower2: '#fde047', stone: '#e8e4da',
  },
  'fr-adv-arguing': {
    grass1: '#c69fd4', grass2: '#885f99',
    leaf1: '#6b3a78', leaf2: '#8c589c', leaf3: '#be91cc',
    flower1: '#fde68a', flower2: '#f9a8d4', stone: '#ede2df',
  },
  'fr-exam-tcf': {
    grass1: '#354063', grass2: '#1d253d',
    leaf1: '#263354', leaf2: '#394b78', leaf3: '#5a6ea0',
    flower1: '#fde047', flower2: '#fbbf24', stone: '#545f82',
  },
  'fr-exam-tef': {
    grass1: '#354063', grass2: '#1d253d',
    leaf1: '#263354', leaf2: '#394b78', leaf3: '#5a6ea0',
    flower1: '#fde047', flower2: '#fbbf24', stone: '#545f82',
  },
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Generates a unique, lush, top-down 3D-shaded SVG landscape data URI for a unit.
 * Trees, sculpted hedge clusters, stone tiles, flower beds, and glowing lanterns
 * frame the LEFT and RIGHT margins so the center stays uncluttered for the path.
 */
export function frenchRichBackdropUrl(unitId: string): string | undefined {
  const b = BIOMES[unitId];
  if (!b) return undefined;
  const rand = mulberry32(hashId(unitId));
  const dark = unitId.startsWith('fr-exam');

  const parts: string[] = [];

  // Soft painterly ground texture rings
  for (let i = 0; i < 18; i++) {
    const cx = rand() * 1200;
    const cy = rand() * 900;
    const rx = 120 + rand() * 200;
    const ry = 80 + rand() * 140;
    parts.push(`<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="${i % 2 === 0 ? '#ffffff' : '#000000'}" opacity="${dark ? '0.06' : '0.05'}"/>`);
  }

  // Subtle decorative stone paving medallions on either side of the center road
  for (const [cx, cy] of [[250, 220], [950, 320], [210, 650], [990, 720]]) {
    parts.push(
      `<g transform="translate(${cx} ${cy})">` +
      `<ellipse cx="6" cy="8" rx="68" ry="52" fill="#000" opacity="0.16"/>` +
      `<ellipse cx="0" cy="0" rx="66" ry="50" fill="${b.stone}" opacity="0.88"/>` +
      `<ellipse cx="0" cy="0" rx="50" ry="36" fill="${b.water ?? b.stone}" stroke="#fff" stroke-opacity="0.4" stroke-width="3"/>` +
      (b.water ? `<circle cx="0" cy="0" r="18" fill="#fff" opacity="0.35"/><circle cx="-6" cy="-5" r="7" fill="#fff" opacity="0.5"/>` : `<circle cx="0" cy="0" r="14" fill="#fff" opacity="0.25"/>`) +
      `</g>`,
    );
  }

  // Lush 3D-shaded canopy tree clusters framing left (x < 340) and right (x > 860) margins
  const drawTree = (x: number, y: number, r: number) => {
    const shade = (dx: number, dy: number, rr: number, col: string) =>
      `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${rr.toFixed(1)}" fill="${col}"/>`;
    return (
      `<g>` +
      `<ellipse cx="${(x + 12).toFixed(1)}" cy="${(y + 18).toFixed(1)}" rx="${(r * 1.05).toFixed(1)}" ry="${(r * 0.85).toFixed(1)}" fill="#000" opacity="0.22"/>` +
      shade(0, 0, r, b.leaf1) +
      shade(-r * 0.22, -r * 0.2, r * 0.78, b.leaf2) +
      shade(-r * 0.34, -r * 0.32, r * 0.44, b.leaf3) +
      `<circle cx="${(x - r * 0.38).toFixed(1)}" cy="${(y - r * 0.36).toFixed(1)}" r="${(r * 0.16).toFixed(1)}" fill="#fff" opacity="0.32"/>` +
      `</g>`
    );
  };

  for (let i = 0; i < 20; i++) {
    const leftSide = i % 2 === 0;
    const x = leftSide ? 30 + rand() * 290 : 880 + rand() * 290;
    const y = 30 + rand() * 840;
    const r = 34 + rand() * 34;
    parts.push(drawTree(x, y, r));
  }

  // Blooming flower clusters tucked along the edges
  for (let i = 0; i < 30; i++) {
    const leftSide = i % 2 === 0;
    const x = leftSide ? 180 + rand() * 200 : 820 + rand() * 200;
    const y = 20 + rand() * 860;
    const col = i % 3 === 0 ? b.flower1 : b.flower2;
    parts.push(
      `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7" fill="${col}" opacity="0.9"/>` +
      `<circle cx="${(x - 2).toFixed(0)}" cy="${(y - 2).toFixed(0)}" r="2.2" fill="#fff" opacity="0.7"/>`,
    );
  }

  // Warm glowing street lanterns flanking the central promenade
  for (const [lx, ly] of [[370, 150], [830, 290], [365, 510], [835, 670], [380, 810]]) {
    parts.push(
      `<g>` +
      `<circle cx="${lx}" cy="${ly}" r="36" fill="${dark ? '#fde047' : '#fef08a'}" opacity="${dark ? '0.28' : '0.32'}"/>` +
      `<circle cx="${lx}" cy="${ly}" r="11" fill="#fde68a" stroke="#b45309" stroke-width="2.5"/>` +
      `<circle cx="${lx - 3}" cy="${ly - 3}" r="3.5" fill="#fff"/>` +
      `</g>`,
    );
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">` +
    `<defs><radialGradient id="bg" cx="50%" cy="50%" r="72%"><stop offset="0%" stop-color="${b.grass1}"/><stop offset="100%" stop-color="${b.grass2}"/></radialGradient></defs>` +
    `<rect width="1200" height="900" fill="url(#bg)"/>` +
    parts.join('') +
    `</svg>`;

  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}
