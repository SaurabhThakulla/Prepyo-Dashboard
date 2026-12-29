import { Languages } from 'lucide-react';
import { splitTurns } from '@/lib/listeningScript';
import { splitChoices } from './EnglishVersion';

/** The stored text keeps the English labels, so it splits as the English does. */
const LABELS: Record<string, string> = {
  Text: 'पाठ', Question: 'प्रश्न', Choices: 'विकल्पहरू', Audio: 'अडियो', Picture: 'चित्र', Photo: 'फोटो', Scene: 'दृश्य',
  Pieces: 'टुक्राहरू', Man: 'पुरुष', Woman: 'महिला', Worker: 'कामदार', Teacher: 'शिक्षक',
};

/** Nepali ends a sentence with "।"; the text is stored with "." for the same splitting. */
const danda = (text: string) => text.replace(/(?<=[ऀ-ॿ)])\.(?=\s|$)/g, '।');

/** A Japanese question in Nepali: what was said or written, the question and the choices. */
export default function NepaliVersion({ text }: { text: string }) {
  if (!text) return <p className="text-xs text-muted-foreground">This question isn't in Nepali yet. Please use Help in English.</p>;
  return (
    <div lang="ne" className="space-y-1 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed text-foreground sm:p-4">
      <p className="flex items-center gap-1.5 text-xs font-bold">
        <Languages className="h-4 w-4 text-primary" aria-hidden /> नेपालीमा
      </p>
      {splitTurns(text).map((turn, i) => (
        <div key={i}>
          {turn.speaker && <span className="font-bold">{LABELS[turn.speaker] ?? turn.speaker}: </span>}
          {turn.speaker === 'Choices' ? (
            <ul className="mt-0.5 space-y-0.5">
              {splitChoices(turn.text).map(choice => <li key={choice}>{danda(choice)}</li>)}
            </ul>
          ) : (
            danda(turn.text)
          )}
        </div>
      ))}
    </div>
  );
}
