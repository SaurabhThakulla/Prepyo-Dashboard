import { useApp } from '@/context/AppContext';
import { natTitle } from '@/lib/types';
import React from 'react';
import { Play, FileText, Calendar, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { CEFR_LEVELS, Mock, MockAttempt, MOCK_SCALES, isCdsSchemaExam } from '@/lib/types';

/**
 * Titles for mock attempts whose mock is not in the catalogue: the IELTS
 * section mocks and the full mock, which are started from their own pages.
 */
export const SECTION_MOCK_TITLES: Record<string, string> = {
  'mock-ielts-full': 'IELTS Full Mock Test',
  'mock-ielts-listening-gen': 'IELTS Listening Mock',
  'mock-ielts-reading-gen': 'IELTS Academic Reading Mock',
  'mock-ielts-gt-reading-gen': 'IELTS General Training Reading Mock',
  'mock-ielts-writing-gen': 'IELTS Writing Mock',
  'mock-ielts-speaking-gen': 'IELTS Speaking Mock',
};

/** PTE mock tests list their sessions (with the full report) instead of these attempt rows. */
export const PTE_MOCK_ATTEMPT_IDS = new Set([
  'mock-pte-full', 'mock-pte-speaking', 'mock-pte-writing', 'mock-pte-reading', 'mock-pte-listening',
]);

interface ScoreReportListProps {
  attempts: MockAttempt[];
  /** Used to show the mock's title instead of its id. */
  mocks: Mock[];
  onReview: (attempt: MockAttempt) => void;
  onBrowseCatalog: () => void;
}

/** Fallback title for a mock attempt when the current catalog does not list its ID (e.g. switched JLPT level). */
function mockTitleFor(attempt: MockAttempt, mocks: Mock[]): string {
  const fromCatalog = mocks.find(mock => mock.id === attempt.mockId)?.title;
  if (fromCatalog) return fromCatalog;
  if (SECTION_MOCK_TITLES[attempt.mockId]) return SECTION_MOCK_TITLES[attempt.mockId];
  const jlpt = /^mock-jlpt-(n[45])-(?:r2-)?(\d+)$/.exec(attempt.mockId);
  if (jlpt) return `JLPT ${jlpt[1].toUpperCase()} Mock Test ${Number(jlpt[2])}`;
  return attempt.mockId;
}

/** Past attempts, newest first, each opening into a ScoreReport. */
export default function ScoreReportList({
  attempts,
  mocks,
  onReview,
  onBrowseCatalog,
}: ScoreReportListProps) {
  const { user } = useApp();
  if (attempts.length === 0) {
    return (
      <Card className="text-center py-16 p-6 border-dashed border-border space-y-3">
        <FileText className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold text-foreground">No score reports yet</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Complete a mock exam and its scorecard will appear here.
          </p>
        </div>
        <Button onClick={onBrowseCatalog} size="sm" className="font-bold text-xs gap-1.5 mt-2">
          <Play className="w-3.5 h-3.5 fill-white" />
          <span>Browse catalog</span>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {attempts.map(attempt => (
        <Card
          key={attempt.id}
          className="p-4 sm:p-5 border-border hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="indigo">{attempt.exam}</Badge>
              <span className="text-xs font-bold text-foreground">
                {natTitle(mockTitleFor(attempt, mocks), user?.natTest)}
              </span>
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(attempt.completedAt).toLocaleDateString('en-US')}
              </span>
              <span>•</span>
              <span>{Math.round(attempt.durationSeconds / 60)} min</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 max-sm:border-t max-sm:border-border/60 max-sm:pt-3">
            <div className="sm:text-right">
              <div className="text-[11px] font-bold text-muted-foreground uppercase">
                {attempt.exam === 'IELTS' ? 'Band' : attempt.exam === 'FRENCH' ? 'Level' : isCdsSchemaExam(attempt.exam) ? 'Net marks' : 'Score'}
              </div>
              <div className="font-display text-2xl font-black text-foreground">
                {attempt.exam === 'IELTS'
                  ? attempt.userScore.toFixed(1)
                  : attempt.exam === 'FRENCH'
                    ? CEFR_LEVELS[Math.round(attempt.userScore)] ?? '—'
                  : isCdsSchemaExam(attempt.exam)
                    ? attempt.userScore.toFixed(2)
                    : attempt.exam === 'JLPT'
                      ? `${Math.round(attempt.userScore)} / ${MOCK_SCALES[attempt.examVersionId]?.max ?? 180}`
                      : Math.round(attempt.userScore)}
              </div>
            </div>

            <Button onClick={() => onReview(attempt)} size="sm" className="font-bold text-xs gap-1.5 shadow-sm">
              <span>Review</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
