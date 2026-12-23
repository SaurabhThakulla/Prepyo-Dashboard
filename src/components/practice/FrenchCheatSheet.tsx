import { useState, type ReactNode } from 'react';
import { NotebookText } from 'lucide-react';
import { frenchCheatSheet } from '@/data/frenchCheatSheets';

/** A French task's cheat sheet: a grammar chapter's rules, or an exam task's steps, template, phrases and common mistakes. */
export default function FrenchCheatSheet({ typeId }: { typeId: string }) {
  const [open, setOpen] = useState(false);
  const sheet = frenchCheatSheet(typeId);
  if (!sheet) return null;
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <NotebookText className="h-3.5 w-3.5 text-primary" aria-hidden />
        {open ? 'Hide cheat sheet' : 'Cheat sheet'}
      </button>
      {open && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-4 text-sm leading-relaxed text-foreground" data-testid="cheat-sheet">
          {sheet.steps && (
            <Part title="Steps">
              <ol className="list-decimal space-y-1 pl-5">{sheet.steps.map(s => <li key={s}>{s}</li>)}</ol>
            </Part>
          )}
          {sheet.rules && <Part title="Rules"><Pairs pairs={sheet.rules} /></Part>}
          {sheet.template && (
            <Part title="Template: fill in the …">
              <p lang="fr" data-dictionary className="whitespace-pre-line rounded-lg bg-muted/40 px-3 py-2">{sheet.template}</p>
            </Part>
          )}
          {sheet.phrases && <Part title={sheet.template ? 'Useful phrases' : 'Key words'}><Pairs pairs={sheet.phrases} /></Part>}
          <Part title="Common mistakes">
            <ul className="list-disc space-y-1 pl-5">{sheet.mistakes.map(m => <li key={m}>{m}</li>)}</ul>
          </Part>
          {sheet.tip && <p className="text-xs text-muted-foreground">Tip: {sheet.tip}</p>}
        </div>
      )}
    </div>
  );
}

function Pairs({ pairs }: { pairs: [string, string][] }) {
  return (
    // As many columns as fit: one beside a writing task, more across a full-width set.
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-x-6 gap-y-2">
      {pairs.map(([fr, en]) => (
        <li key={fr}><span lang="fr" data-dictionary className="font-semibold">{fr}</span> <span className="block text-xs text-muted-foreground">{en}</span></li>
      ))}
    </ul>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</h4>
      {children}
    </section>
  );
}
