import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { useMockAttempts } from '@/lib/hooks/useResources';
import { DEFAULT_NCLC_TARGET, FRENCH_SKILLS, latestFrenchLevels, nclcLabel, reachesNclc } from '@/lib/nclc';
import { FRENCH_LEVEL_CHECK_ID } from '@/lib/types';

/**
 * Home's French standing: each skill's latest level as an NCLC estimate against the
 * learner's target, and the way into the free level check until it is taken.
 */
export default function FrenchLevelCheckCard() {
  const { user } = useApp();
  const { data, isPending } = useMockAttempts();
  if (isPending) return null;
  const attempts = data?.attempts ?? [];
  const taken = attempts.some(attempt => attempt.mockId === FRENCH_LEVEL_CHECK_ID);
  const levels = latestFrenchLevels(attempts, user?.frenchTest ?? 'TCF_CANADA');
  const rated = FRENCH_SKILLS.filter(skill => levels[skill]);
  const target = user?.targetScore ?? DEFAULT_NCLC_TARGET;
  const atTarget = rated.filter(skill => reachesNclc(levels[skill], target)).length;

  return (
    <Card className="space-y-4 p-5">
      {rated.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                <Gauge className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-sm font-bold">Your NCLC estimate · target NCLC {target}</p>
                <p className="text-xs text-muted-foreground">
                  {atTarget === FRENCH_SKILLS.length
                    ? 'Every skill is at your target. Keep it there with mocks.'
                    : `${atTarget} of ${FRENCH_SKILLS.length} skills at your target. From your latest level check and mocks.`}
                </p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm" className="font-bold text-xs">
              <Link to="/mocks">Take a mock</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FRENCH_SKILLS.map(skill => {
              const level = levels[skill];
              const ok = reachesNclc(level, target);
              return (
                <div key={skill} className={`rounded-xl border p-3 ${ok ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-border'}`}>
                  <p className="flex items-center gap-1 text-xs font-bold capitalize text-muted-foreground">
                    {skill}
                    {ok && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-label="At target" />}
                  </p>
                  <p className="mt-1 font-display text-lg font-black">{level ? nclcLabel(level) : '—'}</p>
                  <p className="text-xs text-muted-foreground">{level ? `CEFR ${level}` : 'Not rated yet'}</p>
                </div>
              );
            })}
          </div>
        </>
      )}
      {!taken && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {rated.length === 0 && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
              <Gauge className="h-5 w-5" />
            </div>
          )}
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
        </div>
      )}
    </Card>
  );
}
