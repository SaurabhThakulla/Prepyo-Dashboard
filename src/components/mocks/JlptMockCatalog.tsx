import React from 'react';
import { Award } from 'lucide-react';
import MockPaperList from '@/components/mocks/MockPaperList';
import JLPTLevelSwitch from '@/components/dashboard/JLPTLevelSwitch';
import { useApp } from '@/context/AppContext';
import { jlptLevelOf, levelLabel, natTitle, Mock, MockAttempt, MockPaperItem } from '@/lib/types';

interface JlptMockCatalogProps {
  tabs: React.ReactNode;
  mocks: Mock[];
  attempts: MockAttempt[];
  isLoading: boolean;
  onStart: (mock: Mock) => void;
  onReview: (attempt: MockAttempt) => void;
}

/**
 * The JLPT mock catalogue: the level switch, shared banner and numbered test
 * list (N5 / NAT-TEST 5Q or N4 / NAT-TEST 4Q).
 */
export default function JlptMockCatalog({
  tabs,
  mocks,
  attempts,
  isLoading,
  onStart,
  onReview,
}: JlptMockCatalogProps) {
  const { user } = useApp();
  const level = jlptLevelOf(user);
  const passScore = level === 'N4' ? 90 : 80;
  // shortcut: JFT-Basic has practice but no mocks yet (JFT_PLAN.md step 5); its catalogue says so.
  const jft = level === 'JFT';
  const jtest = level === 'JTEST';

  const papers: MockPaperItem[] = mocks.map((mock, index) => {
    const numMatch = /(\d+)$/.exec(mock.id);
    const number = numMatch ? Number(numMatch[1]) : index + 1;
    const done = attempts
      .filter(a => a.mockId === mock.id)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    const latest = done[0];
    const sectionNames = mock.sections.map(s => s.name.replace('Language Knowledge ', '')).join(' · ');

    return {
      id: mock.id,
      exam: 'JLPT',
      section: level,
      module: level,
      number,
      revision: 1,
      title: `${mock.totalDurationMinutes} min · ${mock.totalQuestions} questions${sectionNames ? ` · ${sectionNames}` : ''}`,
      status: latest ? 'completed' : 'not_started',
      attemptId: latest?.id,
      score: latest ? Math.round(latest.userScore) : null,
      lastAttemptAt: latest?.completedAt,
      attemptCount: done.length,
      isUpdated: false,
    };
  });

  return (
    <div className="w-full pb-10">
      <div className="relative flex items-center overflow-hidden bg-gradient-to-r from-primary to-indigo-600 px-4 py-5 sm:min-h-48 text-white sm:px-6 sm:py-10 lg:px-8">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-center gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:flex">
              <Award className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <h1 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">
                {jtest ? 'J.TEST Mock Tests' : jft ? 'JFT-Basic Mock Tests' : natTitle(`JLPT ${level} Mock Tests`, user?.natTest)}
              </h1>
              <p className="hidden text-sm text-white/85 sm:block">
                {jtest
                  ? 'Full-length J.TEST D-E (JLPT N3/N4) Official Level Sample: Reading & Writing (70m, 74q) and Listening (35m, 38q).'
                  : jft
                    ? '60 minutes, four sections, scored 10–250 with 200 for A2.'
                    : <>Full-length timed {levelLabel(level, user?.natTest)} papers: Vocabulary, Grammar &amp; Reading (0–120) and Listening (0–60). Pass mark: {passScore} / 180.</>}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <JLPTLevelSwitch />
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <div className="flex justify-end">{tabs}</div>

        {jft ? (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            JFT-Basic mock tests are on their way. Practise every section in Practice in the meantime.
          </p>
        ) : (
          <MockPaperList
            variant="page"
            papers={papers}
            isLoading={isLoading}
            exam="JLPT"
            section={level}
            onStart={paper => {
              const target = mocks.find(m => m.id === paper.id);
              if (target) onStart(target);
            }}
            onResume={paper => {
              const target = mocks.find(m => m.id === paper.id);
              if (target) onStart(target);
            }}
            onRetake={paper => {
              const target = mocks.find(m => m.id === paper.id);
              if (target) onStart(target);
            }}
            onReview={paper => {
              const target = attempts.find(a => a.id === paper.attemptId);
              if (target) onReview(target);
            }}
          />
        )}
      </div>
    </div>
  );
}
