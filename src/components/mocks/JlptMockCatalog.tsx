import React from 'react';
import { Award } from 'lucide-react';
import MockPaperList from '@/components/mocks/MockPaperList';
import JLPTLevelSwitch from '@/components/dashboard/JLPTLevelSwitch';
import { useApp } from '@/context/AppContext';
import { jlptLevelOf, Mock, MockAttempt, MockPaperItem } from '@/lib/types';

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
 * list (1-10 for N5 / NAT-TEST 5Q, and 1-10 for N4 / NAT-TEST 4Q).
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
  const natLabel = level === 'N4' ? 'NAT-TEST 4Q' : 'NAT-TEST 5Q';
  const passScore = level === 'N4' ? 90 : 80;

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
      <div className="relative flex min-h-48 items-center overflow-hidden bg-gradient-to-r from-primary to-indigo-600 px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:flex">
              <Award className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <h1 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">
                JLPT {level} Mock Tests ({natLabel})
              </h1>
              <p className="text-xs text-white/85 sm:text-sm">
                Full-length timed {level} papers: Vocabulary, Grammar &amp; Reading (0–120) and Listening (0–60). Pass mark: {passScore} / 180.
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
      </div>
    </div>
  );
}
