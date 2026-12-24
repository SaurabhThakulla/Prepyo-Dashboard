import { useState } from 'react';
import { Table2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const PEOPLE: [french: string, english: string][] = [
  ['je', 'I'],
  ['tu', 'you (casual)'],
  ['il / elle / on', 'he / she / we'],
  ['nous', 'we'],
  ['vous', 'you (polite, plural)'],
  ['ils / elles', 'they'],
];
/** The helper verbs with their subject, one a row of PEOPLE. */
const HAVE = ['j’ai', 'tu as', 'il a', 'nous avons', 'vous avez', 'ils ont'];
const GOING = ['je vais', 'tu vas', 'il va', 'nous allons', 'vous allez', 'ils vont'];

const REGULAR = [
  { id: 'er', label: '-er verbs', verb: 'parler', english: 'to speak', stem: 'parl', endings: ['e', 'es', 'e', 'ons', 'ez', 'ent'], past: 'é' },
  { id: 'ir', label: '-ir verbs', verb: 'finir', english: 'to finish', stem: 'fin', endings: ['is', 'is', 'it', 'issons', 'issez', 'issent'], past: 'i' },
];
const IRREGULAR = [
  { verb: 'être', english: 'to be', forms: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], past: 'j’ai été' },
  { verb: 'avoir', english: 'to have', forms: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], past: 'j’ai eu' },
  { verb: 'aller', english: 'to go', forms: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], past: 'je suis allé(e)' },
  { verb: 'faire', english: 'to do, to make', forms: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], past: 'j’ai fait' },
];
const GROUPS = [...REGULAR.map(({ id, label }) => ({ id, label })), { id: 'irregular', label: 'Irregular' }];

const CELL = 'border border-border px-1.5 py-2 sm:px-2';

/** The button on a unit's gate, and the table it opens: the whole table on a wide screen, one verb group at a time below that. */
export default function FrenchVerbTable() {
  const [group, setGroup] = useState('er');
  const only = (id: string) => (id === group ? '' : 'max-lg:hidden');
  const ending = (text: string) => <b className="font-extrabold text-primary">{text}</b>;

  return (
    <Dialog>
      <DialogTrigger className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-slate-800 shadow-md transition-transform hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60">
        <Table2 className="h-3.5 w-3.5" aria-hidden /> Verb table
      </DialogTrigger>
      <DialogContent className="lg:max-w-6xl">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle>French verb table</DialogTitle>
          <DialogDescription>Learn the coloured endings: other regular verbs take the same ones.</DialogDescription>
        </DialogHeader>
        <div role="group" aria-label="Verb group" className="flex gap-1 rounded-xl border border-border bg-muted/60 p-1 lg:hidden">
          {GROUPS.map(g => (
            <button
              key={g.id}
              type="button"
              aria-pressed={g.id === group}
              onClick={() => setGroup(g.id)}
              className={`flex-1 rounded-lg px-2 py-2 text-xs font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${g.id === group ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full border-collapse [overflow-wrap:normal] text-center text-[13px] text-foreground sm:text-sm">
            <thead className="bg-muted/60">
              <tr>
                <th scope="col" rowSpan={2} className={`${CELL} text-left`}>Who</th>
                {REGULAR.map(v => (
                  <th key={v.id} scope="colgroup" colSpan={3} className={`${CELL} ${only(v.id)}`}>
                    <span lang="fr">{v.verb}</span> <span className="font-normal text-muted-foreground">{v.english}</span>
                  </th>
                ))}
                <th scope="colgroup" colSpan={4} className={`${CELL} ${only('irregular')}`}>Irregular verbs, present</th>
              </tr>
              <tr>
                {REGULAR.map(v => [
                  ['Present', ''],
                  ['Past', `avoir + -${v.past}`],
                  ['Near future', `aller + ${v.verb}`],
                ].map(([tense, how]) => (
                  <th key={v.id + tense} scope="col" className={`${CELL} ${only(v.id)}`}>
                    {tense}
                    {how && <span lang="fr" className="block text-[11px] font-normal text-muted-foreground">{how}</span>}
                  </th>
                )))}
                {IRREGULAR.map(v => (
                  <th key={v.verb} scope="col" className={`${CELL} ${only('irregular')}`}>
                    <span lang="fr">{v.verb}</span>
                    <span className="block text-[11px] font-normal text-muted-foreground">{v.english}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PEOPLE.map(([who, english], i) => (
                <tr key={who}>
                  <th scope="row" className={`${CELL} text-left`}>
                    <span lang="fr">{who}</span>
                    <span className="block text-[11px] font-normal text-muted-foreground">{english}</span>
                  </th>
                  {REGULAR.map(v => [
                    <>{v.stem}{ending(v.endings[i])}</>,
                    <>{HAVE[i]} <span className="whitespace-nowrap">{v.stem}{ending(v.past)}</span></>,
                    <>{GOING[i]} {v.verb}</>,
                  ].map((form, k) => (
                    <td key={v.id + k} lang="fr" className={`${CELL} ${only(v.id)}`}>{form}</td>
                  )))}
                  {IRREGULAR.map(v => (
                    <td key={v.verb} lang="fr" className={`${CELL} font-semibold ${only('irregular')}`}>{v.forms[i]}</td>
                  ))}
                </tr>
              ))}
              {/* The regular verbs have these two in columns of their own. */}
              {(['Past', 'Near future'] as const).map(tense => (
                <tr key={tense} className={`bg-muted/40 ${only('irregular')}`}>
                  <th scope="row" className={`${CELL} text-left`}>{tense}</th>
                  {REGULAR.map(v => (
                    <td key={v.id} colSpan={3} className={`${CELL} text-xs text-muted-foreground ${only(v.id)}`}>In the columns above</td>
                  ))}
                  {IRREGULAR.map(v => (
                    <td key={v.verb} lang="fr" className={`${CELL} ${only('irregular')}`}>{tense === 'Past' ? v.past : `je vais ${v.verb}`}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-muted-foreground">
          <li>Before a vowel, <span lang="fr">je</span> becomes <span lang="fr">j’</span>: <span lang="fr">j’ai, j’aime</span>.</li>
          <li><span lang="fr">Aller</span> makes its past with <span lang="fr">être</span>, and the ending follows the person: <span lang="fr">il est allé, elle est allée, ils sont allés, elles sont allées</span>.</li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}
