import { Check } from 'lucide-react';
import { frenchSkill } from '@/components/mocks/frenchSkills';
import type { Mock } from '@/lib/types';

interface FrenchProgressProps {
  mock: Mock;
  /** The section being sat, by its place in the mock. */
  sectionIndex: number;
  /** The section's questions in order: whether each has an answer. */
  answered: boolean[];
  current: number;
  /** The names of the tasks, for a writing or speaking section. */
  tasks?: string[];
}

/**
 * The way through a TCF or TEF paper. It only shows the place: the test goes one
 * way, so there is nothing to click. A question left blank stays amber.
 */
export default function FrenchProgress({ mock, sectionIndex, answered, current, tasks }: FrenchProgressProps) {
  const left = answered.length - current - 1;
  const blanks = answered.slice(0, current).filter(done => !done).length;
  return (
    <div className="mx-auto w-full max-w-6xl space-y-3">
      {mock.sections.length > 1 && (
        <ol aria-label="Sections" className="flex items-center gap-1.5 sm:gap-2">
          {mock.sections.map((section, i) => {
            const { en, icon: Icon } = frenchSkill(section.skill);
            const now = i === sectionIndex;
            const over = i < sectionIndex;
            return (
              <li
                key={section.id}
                aria-current={now ? 'step' : undefined}
                className={`flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-bold sm:flex-1 ${
                  now ? 'flex-1 border-primary bg-primary text-primary-foreground' : over ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-border bg-card text-muted-foreground'
                }`}
              >
                {over ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden /> : <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />}
                <span className={now ? 'truncate' : 'truncate max-sm:sr-only'}>{en}</span>
              </li>
            );
          })}
        </ol>
      )}
      {tasks ? (
        // Writing and speaking have two or three tasks: name them.
        <ol aria-label="Tasks" className="flex items-center gap-3">
          {tasks.map((name, i) => {
            const now = i === current;
            const over = i < current;
            return (
              <li key={name} aria-current={now ? 'step' : undefined} className={`flex min-w-0 items-center gap-3 ${i > 0 ? 'flex-1' : ''}`}>
                {i > 0 && <span className={`h-0.5 min-w-3 flex-1 rounded-full ${i <= current ? 'bg-primary' : 'bg-primary/20'}`} aria-hidden />}
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                      now ? 'border-primary bg-primary text-primary-foreground' : !over ? 'border-primary/25 bg-card text-muted-foreground' : answered[i] ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-amber-500 bg-card text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {over && answered[i] ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
                  </span>
                  <span className={`text-sm leading-tight ${now ? 'font-bold text-foreground' : 'font-medium text-muted-foreground max-sm:sr-only'}`}>
                    {name}
                    {over && <span className={answered[i] ? 'sr-only' : 'block text-xs text-amber-700 dark:text-amber-400'}>{answered[i] ? ' (answered)' : 'Left blank'}</span>}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="space-y-2">
          <p className="flex justify-between gap-3 text-sm text-muted-foreground">
            <span>{left === 0 ? 'Last question' : `${left} ${left === 1 ? 'question' : 'questions'} left`}</span>
            {blanks > 0 && <span className="font-semibold text-amber-700 dark:text-amber-400">{blanks} left blank</span>}
          </p>
          <div
            role="progressbar"
            aria-label="Progress in this section"
            aria-valuemin={1}
            aria-valuemax={answered.length}
            aria-valuenow={current + 1}
            className="flex gap-0.5 sm:gap-1"
          >
            {answered.map((done, i) => (
              <span
                key={i}
                className={`h-2 flex-1 rounded-full ${i === current ? 'bg-primary' : i > current ? 'bg-primary/15' : done ? 'bg-emerald-500' : 'bg-amber-400'}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
