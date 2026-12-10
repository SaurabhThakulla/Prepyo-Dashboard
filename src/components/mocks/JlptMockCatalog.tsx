import React from 'react';
import { Award } from 'lucide-react';
import MockPaperList from '@/components/mocks/MockPaperList';
import JLPTLevelSwitch from '@/components/dashboard/JLPTLevelSwitch';
import { useApp } from '@/context/AppContext';
import { jlptLevelOf, levelLabel, natTitle, Mock, MockAttempt, MockPaperItem, SSW_TESTS } from '@/lib/types';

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
 * list (N5 / NAT-TEST 5Q or N4 / NAT-TEST 4Q), then the skill test mocks of the
 * learner's SSW field, one list a test.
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
  const jft = level === 'JFT';

  const sswVersions = [...new Set(mocks.map(m => m.examVersionId).filter(v => SSW_TESTS[v]))];
  const toPaper = (mock: Mock, index: number): MockPaperItem => {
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
  };
  const papers = mocks.filter(m => !SSW_TESTS[m.examVersionId]).map(toPaper);
  const list = (items: MockPaperItem[], section: string) => (
    <MockPaperList
      variant="page"
      papers={items}
      isLoading={isLoading}
      exam="JLPT"
      section={section}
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
  );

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
                {jft ? 'JFT-Basic Mock Tests' : natTitle(`JLPT ${level} Mock Tests`, user?.natTest)}
              </h1>
              <p className="hidden text-sm text-white/85 sm:block">
                {jft ? '60 minutes, four sections, scored 10–250 with 200 for A2.' : <>Full-length timed {levelLabel(level, user?.natTest)} papers: Vocabulary, Grammar &amp; Reading (0–120) and Listening (0–60). Pass mark: {passScore} / 180.</>}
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

        {list(papers, level)}

        {sswVersions.map(version => (
          <section key={version} className="space-y-3 pt-4">
            <div className="rounded-2xl bg-gradient-to-r from-primary to-indigo-600 px-4 py-4 text-white shadow-sm sm:px-5">
              <h2 className="font-display text-lg font-bold">SSW skill test: {SSW_TESTS[version].name}</h2>
              <p className="text-sm text-white/85">
                For your SSW field. In Japanese with furigana; pass mark {SSW_TESTS[version].pass} of {SSW_TESTS[version].max}.
              </p>
            </div>
            {list(mocks.filter(m => m.examVersionId === version).map(toPaper), 'SSW')}
          </section>
        ))}
      </div>
    </div>
  );
}
