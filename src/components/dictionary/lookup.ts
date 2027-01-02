// Free English dictionary from Wiktionary's public API: no key, no cost to us.
const API = 'https://en.wiktionary.org/api/rest_v1/page/definition/';

/** The learner's language: a French learner's words are looked up as French first, then as English. */
export type DictionaryLang = 'en' | 'fr';

export interface DictionaryEntry {
  word: string;
  /** The language the meanings were found under. */
  lang: DictionaryLang;
  baseWord?: string;
  definitions: { partOfSpeech: string; text: string }[];
  examples: string[];
}

interface ApiSense { definition?: string; examples?: string[] }
interface ApiUsage { partOfSpeech?: string; definitions?: ApiSense[] }
type ApiResponse = Partial<Record<DictionaryLang, ApiUsage[]>>;

const MAX_ITEMS = 5;
const cache = new Map<string, Promise<DictionaryEntry | null>>();

// A French word's shortened first part: l'été, j'ai, qu'il. Not aujourd'hui.
const ELISION = /^(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)'(?=.)/i;

/** A single word in Latin letters worth looking up, without punctuation, or null. */
export function cleanWord(raw: string, lang: DictionaryLang = 'en'): string | null {
  const trimmed = raw.trim().replace(/’/g, "'").replace(/^\P{Script=Latin}+|\P{Script=Latin}+$/gu, '');
  const word = lang === 'fr' ? trimmed.replace(ELISION, '') : trimmed;
  return /^\p{Script=Latin}[\p{Script=Latin}'-]{1,29}$/u.test(word) ? word : null;
}

function text(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** The word a "form of" sense points to ("present participle of drive" → drive). */
function baseOf(html: string): string | undefined {
  const href = new DOMParser().parseFromString(html, 'text/html')
    .querySelector('.form-of-definition-link a[href^="/wiki/"]')?.getAttribute('href');
  return href ? cleanWord(decodeURIComponent(href.slice(6).split('#')[0])) ?? undefined : undefined;
}

export function toEntry(word: string, data: ApiResponse, lang: DictionaryLang = 'en'): DictionaryEntry | null {
  const definitions: DictionaryEntry['definitions'] = [];
  const examples: string[] = [];
  let baseWord: string | undefined;
  for (const usage of data[lang] ?? []) {
    for (const sense of usage.definitions ?? []) {
      const def = text(sense.definition ?? '');
      if (!def) continue;
      baseWord ??= baseOf(sense.definition ?? '');
      if (definitions.length < MAX_ITEMS) definitions.push({ partOfSpeech: (usage.partOfSpeech ?? '').toLowerCase(), text: def });
      for (const ex of sense.examples ?? []) {
        const t = text(ex);
        if (t && examples.length < MAX_ITEMS) examples.push(t);
      }
    }
  }
  // An English word on a French learner's page (instructions, feedback) keeps its English meaning.
  if (definitions.length === 0) return lang === 'fr' ? toEntry(word, data) : null;
  return { word, lang, baseWord: baseWord !== word ? baseWord : undefined, definitions, examples };
}

async function fetchPage(word: string, lang: DictionaryLang): Promise<DictionaryEntry | null> {
  const res = await fetch(API + encodeURIComponent(word));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`dictionary ${res.status}`);
  return toEntry(word, (await res.json()) as ApiResponse, lang);
}

// Page names are case-sensitive: "Monday" lives under its capital, "Driving" under "driving".
async function fetchEntry(word: string, lang: DictionaryLang): Promise<DictionaryEntry | null> {
  const lower = word.toLowerCase();
  const entry = (await fetchPage(lower, lang)) ?? (lower !== word ? await fetchPage(word, lang) : null);
  // "donnez-moi" and "est-ce" have no page of their own; the verb in front does.
  if (!entry && lang === 'fr' && word.includes('-')) return lookUp(word.split('-')[0], lang);
  // "library's" has no page of its own; "it's" does, so the owner is only the fallback.
  return entry ?? (/'s$/i.test(word) ? lookUp(word.slice(0, -2), lang) : null);
}

/** Looks a word up once per page load (its own meanings only, so it shows fast). */
export function lookUp(word: string, lang: DictionaryLang = 'en'): Promise<DictionaryEntry | null> {
  const key = `${lang}:${word}`;
  let hit = cache.get(key);
  if (!hit) {
    hit = fetchEntry(word, lang);
    hit.catch(() => cache.delete(key));
    cache.set(key, hit);
  }
  return hit;
}

/** Adds the base word's meanings, since "plural of X" alone does not help a learner. */
export async function withBase(entry: DictionaryEntry): Promise<DictionaryEntry> {
  if (!entry.baseWord) return entry;
  const base = await lookUp(entry.baseWord, entry.lang).catch(() => null);
  if (!base) return entry;
  return {
    ...entry,
    definitions: [...entry.definitions, ...base.definitions].slice(0, MAX_ITEMS + 1),
    examples: [...entry.examples, ...base.examples].slice(0, MAX_ITEMS),
  };
}

/** Starts a lookup (and its base word) in the background, ignoring failures. */
export function prefetch(word: string, lang: DictionaryLang = 'en'): void {
  lookUp(word, lang).then(entry => entry && withBase(entry), () => null).catch(() => null);
}

/** A French speaker saying a word, with the page that names the speaker and the licence. */
export interface Recording { url: string; page: string }
interface SoundFile { title: string; videoinfo?: { url: string; descriptionurl: string; derivatives?: { src: string; type?: string }[] }[] }

const SOUNDS = 'https://fr.wiktionary.org/w/api.php?origin=*&format=json&formatversion=2&action=query&redirects=1&generator=images&gimlimit=max&prop=videoinfo&viprop=url|derivatives&titles=';
// Said two ways in French: the recording of the common one ("is", not "east"; silent s). Checked by their sound.
const COMMON_SOUND: Record<string, string> = { est: 'LoquaxFR-est', plus: 'LoquaxFR-plus', tous: 'WikiLucas00-tous (s muet)' };
const recordings = new Map<string, Promise<Recording | null>>();

export function pickRecording(word: string, files: SoundFile[]): Recording | null {
  const wanted = (COMMON_SOUND[word.toLowerCase()] ?? word).toLowerCase();
  const named = (start: string) => files.find(f => {
    const name = f.title.replace(/^[^:]+:/, '').replace(/\.\w+$/, '').replace(/’/g, "'").toLowerCase();
    return name.startsWith(start) && name.endsWith(`-${wanted}`);
  });
  // Lingua Libre's recordings say the word alone; the older "Fr-" ones may add an article.
  const info = (named('ll-q150 (fra)-') ?? named('fr-'))?.videoinfo?.[0];
  // MP3 only: iPhones do not play the OGG originals.
  const url = info?.derivatives?.find(d => d.type === 'audio/mpeg')?.src;
  return info && url ? { url, page: info.descriptionurl } : null;
}

/** A French speaker's free recording of a word (Wikimedia Commons, as French Wiktionary lists it), or null. */
export function findRecording(word: string): Promise<Recording | null> {
  let hit = recordings.get(word);
  if (!hit) {
    hit = fetch(SOUNDS + encodeURIComponent([...new Set([word.toLowerCase(), word])].join('|')))
      .then(async res => {
        if (!res.ok) throw new Error(`recordings ${res.status}`);
        return pickRecording(word, ((await res.json()) as { query?: { pages?: SoundFile[] } }).query?.pages ?? []);
      })
      // Not remembered, so the next tap tries again.
      .catch(() => { recordings.delete(word); return null; });
    recordings.set(word, hit);
  }
  return hit;
}
