import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { SetResult } from '@/institution/api';

/** The result of a JLPT or EPS-TOPIK Institute Mock, on the exam's own scale. */
export default function SetResultCard({ title, result }: { title: string; result: SetResult | null }) {
  if (!result) return <Card className="p-5 text-sm text-muted-foreground">There is no result for this test.</Card>;
  return (
    <Card className="space-y-4 bg-gradient-to-br from-primary/10 via-transparent to-transparent p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="font-display text-4xl font-semibold tabular-nums text-foreground">
            {Math.round(result.score)} <span className="text-lg text-muted-foreground">/ {result.max}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {result.correct} of {result.total} right
          </p>
        </div>
        {result.passed != null && (
          <Badge variant={result.passed ? 'success' : 'default'}>{result.passed ? 'Pass' : `Below pass (${result.passMark} / ${result.max})`}</Badge>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {result.sections.map(section => (
          <div key={section.skill} className="rounded-lg border border-border bg-card px-3 py-2">
            <p className="text-xs text-muted-foreground">{section.name}</p>
            <p className="font-display text-lg font-semibold tabular-nums text-foreground">
              {Math.round(section.score)} / {section.max}
            </p>
            {section.min ? (
              <p className={`text-xs ${section.score < section.min ? 'text-rose-600 dark:text-rose-400' : 'text-muted-foreground'}`}>Needs {section.min} to pass</p>
            ) : null}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">A practice score from the share of right answers. The official test scales its scores.</p>
    </Card>
  );
}
