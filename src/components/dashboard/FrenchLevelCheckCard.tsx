import React from 'react';
import { Link } from 'react-router-dom';
import { Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useMockAttempts } from '@/lib/hooks/useResources';
import { CEFR_LEVELS, FRENCH_LEVEL_CHECK_ID } from '@/lib/types';

/**
 * Home's way into the free French level check, taken once; after it, the
 * levels it found and a link back to the result.
 */
export default function FrenchLevelCheckCard() {
  const { data, isPending } = useMockAttempts();
  if (isPending) return null;
  const taken = data?.attempts.find(attempt => attempt.mockId === FRENCH_LEVEL_CHECK_ID);

  return (
    <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
        <Gauge className="h-5 w-5" />
      </div>
      {taken ? (
        <>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-sm font-bold">Your level check: {CEFR_LEVELS[Math.round(taken.userScore)] ?? 'Pre-A1'}</p>
            <p className="text-xs text-muted-foreground">
              {(['reading', 'listening', 'writing', 'speaking'] as const)
                .filter(skill => taken.skillScores[skill] != null)
                .map(skill => `${skill[0].toUpperCase()}${skill.slice(1)} ${CEFR_LEVELS[taken.skillScores[skill]!]}`)
                .join(' · ')}
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="font-bold text-xs">
            <Link to={`/mocks?review=${taken.id}`}>See result</Link>
          </Button>
        </>
      ) : (
        <>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-sm font-bold">Find your level: free TCF Canada check</p>
            <p className="text-xs text-muted-foreground">
              About 45 minutes: 10 reading and 6 listening questions from A1 to C2, one writing and one speaking task.
              Free, once. It sets your level.
            </p>
          </div>
          <Button asChild size="sm" className="font-bold text-xs">
            <Link to={`/mocks?start=${FRENCH_LEVEL_CHECK_ID}`}>Start the check</Link>
          </Button>
        </>
      )}
    </Card>
  );
}
