import { useCheckoutOptions } from '@/lib/hooks/useResources';
import { learnerCountry } from '@/lib/paddle';

/** Whether to offer Nepali help: the learner is in Nepal, or their browser is set to Nepali. */
export function useNepaliLearner(): boolean {
  const { data } = useCheckoutOptions();
  return learnerCountry(data?.country ?? '') === 'NP' || navigator.languages.some(l => /^ne\b/i.test(l));
}

// Romaji vowel → [standing alone, after a consonant]. Japanese "a" is आ ("ah"), never अ.
const VOWELS: Record<string, [string, string]> = {
  a: ['आ', 'ा'], i: ['इ', 'ि'], u: ['उ', 'ु'], e: ['ए', 'े'], o: ['ओ', 'ो'],
  ā: ['आऽ', 'ाऽ'], ī: ['ई', 'ी'], ū: ['ऊ', 'ू'], ē: ['एऽ', 'ेऽ'], ō: ['ओऽ', 'ोऽ'],
};
// Longest first, so "sh" is not read as "s".
const CONSONANTS: [string, string][] = [
  ['tsu', 'त्स'], ['sh', 'श'], ['ch', 'च'], ['k', 'क'], ['g', 'ग'], ['s', 'स'], ['z', 'ज़'], ['j', 'ज'], ['t', 'त'], ['c', 'च'],
  ['d', 'द'], ['n', 'न'], ['h', 'ह'], ['f', 'फ'], ['b', 'ब'], ['p', 'प'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['w', 'व'], ['v', 'भ'],
];

function soundWord(word: string): string | undefined {
  let out = '';
  let rest = word;
  let open = false; // a consonant is waiting for its vowel
  while (rest) {
    if (rest[0] === '-' || rest[0] === "'" || rest[0] === '’') {
      if (open) out += '्';
      open = false;
      rest = rest.slice(1);
      continue;
    }
    const vowel = VOWELS[rest[0]];
    if (vowel) {
      out += vowel[open ? 1 : 0];
      open = false;
      rest = rest.slice(1);
      continue;
    }
    const consonant = CONSONANTS.find(([roman]) => rest.startsWith(roman));
    if (!consonant) return undefined;
    if (open) out += '्';
    out += consonant[1];
    open = true;
    rest = rest.slice(consonant[0] === 'tsu' ? 2 : consonant[0].length);
  }
  return open ? `${out}्` : out;
}

/** Romaji in Nepali letters: "a" → आ, "ko-n-ni-chi-wa" → कोन्निचिवा. Undefined when the text is not all romaji. */
export function nepaliSound(roman: string): string | undefined {
  // A kanji word's reading is "がっこう · gakkō": only the romaji half is spelled out.
  const parts = roman.split(' · ').filter(part => !/[ぁ-んァ-ン一-龯]/.test(part));
  const out = parts.map(part => {
    const words = part.toLowerCase().replace(/[.,?!。]/g, '').split(' ').filter(Boolean).map(w => (/^[/+=→ー]$/.test(w) ? w : soundWord(w)));
    return words.length && words.every(Boolean) ? words.join(' ') : undefined;
  });
  return out.length && out.every(Boolean) ? out.join(' · ') : undefined;
}

/** Spells out the course's generated lines, whose words are translated but whose sentences are not. */
const TEMPLATES: [RegExp, (t: (en: string) => string | undefined, ...parts: string[]) => string | undefined][] = [
  [/^How do you say “(.+)” in Japanese\?$/, (t, en) => t(en) && `“${t(en)}” लाई जापानीमा कसरी भन्छन्?`],
  [/^Which letter is “(.+)”\?$/, (_, roman) => nepaliSound(roman) && `“${nepaliSound(roman)}” कुन अक्षर हो?`],
  [/^Which picture is (.+)\?$/, (_, ja) => `${ja} कुन चित्र हो?`],
  [/^(.+) \((.+)\) means “(.+)”\.$/, (t, ja, roman, en) => t(en) && `${ja} (${nepaliSound(roman) ?? roman}) को अर्थ “${t(en)}” हो।`],
];

/** Sounds quoted in a Nepali line, in Nepali letters: コ भनेको "ko" हो → "को"; やま (yama) → (यामा). */
const spellSounds = (ne: string) =>
  ne.replace(/(["“(])([a-zāīūēō'’ -]+)(["”)])/g, (all, open, roman, close) => {
    const sound = nepaliSound(roman);
    return sound ? open + sound + close : all;
  });

/** A Learn string in Nepali, from data/learnJapanese/nepali.json, or undefined when there is none. */
export function nepaliText(map: Record<string, string>, en: string): string | undefined {
  if (Object.hasOwn(map, en)) return spellSounds(map[en]);
  for (const [pattern, build] of TEMPLATES) {
    const found = en.match(pattern);
    if (found) return build(text => (Object.hasOwn(map, text) ? map[text] : /[a-z]/i.test(text) ? undefined : text), ...found.slice(1));
  }
  return undefined;
}
