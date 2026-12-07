import { Question } from '@/lib/types';

const THEME_RULES: readonly [string, RegExp][] = [
  ['Health', /\b(doctor|hospital|clinic|medicine|fever|cold|sick|ill|hurt|pain|dentist|nurse|health|healthy|cough|stomach|headache|tooth|teeth|pharmacy|medical|injury|first aid)\b/i],
  ['Weather', /\b(rain|rains|raining|snow|weather|wind|sunny|cloudy|storm|typhoon|forecast|temperature|warm|cool|winter|summer|spring|autumn|monsoon|climate|humid)\b/i],
  ['Travel', /\b(train|bus|station|airport|flight|plane|trip|travel|ticket|bicycle|bike|car|drive|driving|road|cross|map|passport|subway|underground|taxi|ferry|hotel|visa|tour)\b/i],
  ['School', /\b(school|class|classes|university|college|teacher|sensei|student|exam|test|homework|study|studying|library|kanji|hiragana|katakana|lesson|notebook|pen|pencil|dictionary|read|reading|book|books)\b/i],
  ['Work', /\b(work|working|office|company|meeting|manager|boss|factory|job|salary|pay|overtime|colleague|coworker|business|contract|dormitory|tool|tools|machine|machines|safety|helmet|gloves|shift)\b/i],
  ['Shopping', /\b(shop|store|department store|supermarket|buy|bought|buying|sell|price|prices|cheap|expensive|cost|won|yen|money|wallet|cash|card|bag|shoes|clothes|coat|shirt|umbrella|assistants|clerk)\b/i],
  ['Food', /\b(food|eat|eating|ate|drink|drinking|cake|rice|bread|curry|restaurant|cafe|coffee|tea|water|milk|apple|fruit|watermelon|vegetables|cook|cooking|dish|kitchen|meal|lunch|dinner|breakfast|tasty|delicious|spicy|sweet)\b/i],
  ['Home', /\b(home|house|room|flat|apartment|door|window|bed|sleep|asleep|wake|bath|shower|laundry|washing machine|clean|cleaning|chair|table|desk|light|fridge|key)\b/i],
  ['Family', /\b(family|mother|father|mom|dad|parent|parents|brother|sister|child|children|son|daughter|husband|wife|baby|grandmother|grandfather|host family|friend|friends|birthday|party|wedding|guest)\b/i],
  ['Messages', /\b(phone|phoned|call|calling|called|mail|email|post|postbox|post office|parcel|parcels|delivery|letter|stamp|package|message|news|newspaper)\b/i],
  ['Hobbies', /\b(film|movie|music|song|sing|singing|singer|piano|guitar|swim|swimming|pool|sport|sports|football|soccer|match|game|park|walk|walking|museum|photo|camera|painting|festival|concert)\b/i],
  ['Schedule', /\b(time|clock|hour|hours|minute|minutes|schedule|calendar|monday|tuesday|wednesday|thursday|friday|saturday|sunday|week|weekend|month|year|morning|afternoon|evening|night|today|tomorrow|yesterday|early|late|plan|appointment)\b/i],
  ['Places', /\b(bank|bakery|city hall|salon|centre|center|building|floor|corner|outside|inside)\b/i],
  ['Science', /\b(cell|chloroplast|atom|chemical|acid|base|force|energy|light|lens|electric|magnet|gravity|oxygen|hydrogen|vitamin|protein|enzyme|biology|physics|chemistry)\b/i],
  ['History', /\b(king|emperor|dynasty|empire|revolt|movement|treaty|independence|ancient|medieval|mughal|maratha|british|harappa|vedic|buddha|ashoka|freedom)\b/i],
  ['Geography', /\b(river|mountain|himalaya|soil|plateau|ocean|sea|latitude|longitude|equator|glacier|forest|crop|desert|peninsula|island|volcano)\b/i],
  ['Polity', /\b(constitution|parliament|president|governor|supreme court|high court|writ|article|amendment|election|lok sabha|rajya sabha|panchayat|fundamental rights|citizen)\b/i],
  ['Economy', /\b(gdp|inflation|budget|tax|fiscal|monetary|reserve bank|rbi|trade|export|import|market|revenue|currency)\b/i],
  ['Defence', /\b(army|navy|air force|battalion|regiment|rifle|weapon|drill|parade|salute|cadet|ncc|rank|command|missile|aircraft|ship|radar|compass|bearing)\b/i],
  ['Maths', /\b(triangle|circle|radius|diameter|angle|area|volume|equation|quadratic|polynomial|sin|cos|tan|remainder|prime|ratio|percentage|profit|loss|interest|probability)\b/i],
  ['Grammar', /\b(no error|verb|noun|pronoun|adjective|adverb|preposition|conjunction|tense|passive|clause)\b/i],
];

/** Classifies a snippet of text into a short 1-2 word topic label. */
export function themeFromText(text: string): string | undefined {
  const cleaned = text.trim();
  if (!cleaned) return undefined;
  for (const [label, pattern] of THEME_RULES) {
    if (pattern.test(cleaned)) return label;
  }
  return undefined;
}

/** Joins up to four labels as "A, B, C & D". */
function formatTopicList(topics: string[]): string {
  const chosen = topics.slice(0, 4);
  if (chosen.length === 0) return '';
  if (chosen.length === 1) return chosen[0];
  if (chosen.length === 2) return `${chosen[0]} & ${chosen[1]}`;
  return `${chosen.slice(0, -1).join(', ')} & ${chosen[chosen.length - 1]}`;
}

/**
 * Builds a short, easy-to-understand title for a 5-question drawer set by
 * combining the topics covered across all questions in that set (never just Q1).
 */
export function combineSetTopics(items: Question[], fallbackLabel: string, setIndex: number): string {
  const distinctTypes = [...new Set(items.map(q => q.typeName?.trim()).filter(Boolean) as string[])];
  const rawTopics: string[] = [];

  for (const q of items) {
    if (q.contextTopic?.trim()) {
      rawTopics.push(q.contextTopic.trim());
      continue;
    }
    const text = q.englishPreview || q.contextPassage || q.prompt || '';
    const detected = themeFromText(text);
    if (detected) {
      rawTopics.push(detected);
    } else if (distinctTypes.length > 1 && q.typeName?.trim()) {
      rawTopics.push(q.typeName.trim());
    }
  }

  // Prefer specific topics ahead of the catch-all "Daily life" label.
  const uniqueSpecific: string[] = [];
  let hasDailyLife = false;
  for (const t of rawTopics) {
    if (t === 'Daily life') {
      hasDailyLife = true;
      continue;
    }
    if (!uniqueSpecific.includes(t)) uniqueSpecific.push(t);
  }
  if (hasDailyLife && uniqueSpecific.length < 4) {
    uniqueSpecific.push('Daily life');
  }

  if (uniqueSpecific.length >= 2) {
    return formatTopicList(uniqueSpecific);
  }
  if (distinctTypes.length >= 2) {
    return formatTopicList(distinctTypes);
  }
  const single = uniqueSpecific[0] || fallbackLabel || items[0]?.typeName || 'Practice';
  return `${single} · Set ${setIndex + 1}`;
}
