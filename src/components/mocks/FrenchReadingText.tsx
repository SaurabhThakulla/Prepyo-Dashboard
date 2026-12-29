const PRINT = "font-[Georgia,'Times_New_Roman',serif] text-lg leading-8 text-foreground";

/** Whether a sign's first line is its heading: "ASCENSEUR EN PANNE", not "COULOIR 1 : nageurs lents". */
const isHeading = (line: string) => (line.match(/\p{Lu}/gu)?.length ?? 0) > (line.match(/\p{Ll}/gu)?.length ?? 0);

/**
 * A TCF or TEF reading text, shown as the thing it is: a sign on a wall, a message
 * on a phone, a letter, or a printed page. The words are never changed.
 */
export default function FrenchReadingText({ typeId, text }: { typeId: string; text: string }) {
  const parts = text.split('\n\n');

  if (typeId === 'fr-ce-notices') {
    const heading = isHeading(parts[0]);
    const lines = heading ? parts.slice(1) : parts;
    return (
      <article lang="fr" className="mx-auto w-full max-w-md overflow-hidden rounded-lg border-[3px] border-slate-900 bg-white text-center text-slate-900 dark:border-slate-300">
        {heading && <p className={`px-5 text-2xl font-extrabold leading-snug ${lines.length > 0 ? 'bg-slate-900 py-4 text-white' : 'py-12'}`}>{parts[0]}</p>}
        {lines.length > 0 && (
          <div className="space-y-2 px-5 py-8 text-xl font-medium leading-snug">
            {lines.map((line, i) => <p key={i} className="whitespace-pre-line">{line}</p>)}
          </div>
        )}
      </article>
    );
  }

  if (typeId === 'fr-ce-messages') {
    return (
      <article lang="fr" className="mx-auto w-fit max-w-md space-y-3 rounded-3xl rounded-bl-md bg-muted px-5 py-4 text-lg leading-7 text-foreground">
        {parts.map((part, i) => <p key={i} className="whitespace-pre-line">{part}</p>)}
      </article>
    );
  }

  if (typeId === 'fr-ce-letters' && parts.length > 2) {
    const [opening, ...rest] = parts;
    const greeting = opening.endsWith(',');
    return (
      <article lang="fr" className={`space-y-4 rounded-lg border border-border bg-card px-6 py-6 ${PRINT}`}>
        <p className={greeting ? '' : 'font-bold'}>{opening}</p>
        {rest.slice(0, -1).map((part, i) => <p key={i} className="whitespace-pre-line">{part}</p>)}
        <p className="text-right italic">{rest[rest.length - 1]}</p>
      </article>
    );
  }

  return (
    <article lang="fr" className={`space-y-4 ${PRINT}`}>
      {parts.map((part, i) => <p key={i} className="whitespace-pre-line">{part}</p>)}
    </article>
  );
}
