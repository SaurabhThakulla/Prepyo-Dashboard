import React, { lazy, Suspense, useState } from 'react';
import { useApp } from '@/context/AppContext';
import ExamDateDialog from '@/components/dashboard/ExamDateDialog';
import ExamCountdown from '@/components/dashboard/ExamCountdown';
import SkillQuestionCard from '@/components/dashboard/SkillQuestionCard';
import CurrentPlanCard from '@/components/dashboard/CurrentPlanCard';
import DashboardQuickTests from '@/components/dashboard/DashboardQuickTests';
import SkillProfileCard from '@/components/dashboard/SkillProfileCard';
import MistakesPage from '@/pages/MistakesPage';
import { planHeadline } from '@/components/onboarding/onboarding';
import { startFrenchTour } from '@/components/onboarding/tourSteps';
import { useDashboardSummary } from '@/lib/hooks/useDashboardSummary';
import { daysUntilExam, formatExamDate } from '@/lib/dates';
import { EXAM_LABELS, isAdmin, isCdsSchemaExam } from '@/lib/types';
import { vocabLanguage } from '@/lib/vocab';
import { DashboardPageSkeleton } from '@/components/layout/PageSkeleton';
import { BookOpen, Calculator, Compass, Globe } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import WorkFieldSelect from '@/components/dashboard/WorkFieldSelect';
import JLPTLevelSwitch from '@/components/dashboard/JLPTLevelSwitch';
import FrenchSwitch from '@/components/dashboard/FrenchSwitch';
import FrenchLevelCheckCard from '@/components/dashboard/FrenchLevelCheckCard';
import CdsTrackSwitch from '@/cds/CdsTrackSwitch';
import NccWingSwitch from '@/cds/NccWingSwitch';
import { cdsPapersFor, useCdsMocks, useCdsSets, useCdsTrack, useNccWing, cdsPaperName, cdsSubtask } from '@/cds/cdsShared';

// Loaded on its own: the word lists are large.
const DailyWords = lazy(() => import('@/pages/VocabPage').then(m => ({ default: m.DailyWords })));

export default function DashboardPage() {
  const { user, activeExam, pteVariant } = useApp();
  const [isExamDateOpen, setIsExamDateOpen] = useState(false);
  const { progress, isLoading } = useDashboardSummary(activeExam);
  const isCds = isCdsSchemaExam(activeExam);
  // CDS and NCC are practised as papers on their own backend: a card per paper, not per skill.
  const cds = useCdsMocks(isCds);
  const cdsTrack = useCdsTrack(activeExam === 'CDS');
  const nccWing = useNccWing(activeExam === 'NCC');
  const { data: cdsSets } = useCdsSets(isCds);
  // CDS and NCC questions answered in practice, by paper: each set's answers are keyed by question id.
  const answeredByPaper = new Map<string, Set<string>>();
  for (const set of cdsSets ?? []) {
    const paper = set.practice.startsWith('paper:') ? set.practice.slice('paper:'.length) : cdsSubtask(set.practice)?.paper;
    if (!paper) continue;
    const ids = answeredByPaper.get(paper) ?? new Set<string>();
    Object.keys(set.answers ?? {}).forEach(id => ids.add(id));
    answeredByPaper.set(paper, ids);
  }
  // The common bank and the cadet's own wing's bank (across all loaded bank papers).
  const nccBankTypes = ['ncc_common', `ncc_${nccWing}`] as const;
  const language = vocabLanguage(activeExam);

  if (isLoading) {
    return <DashboardPageSkeleton />;
  }

  const userName = user?.name?.split(' ')[0] ?? 'there';

  const examDate = user?.examDate ? formatExamDate(user.examDate) : null;
  const daysLeft = user?.examDate ? daysUntilExam(user.examDate) : null;

  const examDisplayName =
    activeExam === 'PTE'
      ? pteVariant === 'core'
        ? 'PTE Core'
        : 'PTE Academic'
      : EXAM_LABELS[activeExam];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
      {/* Greeting hero in the sidebar's blue; CDS and NCC get the tricolour, with navy (chakra blue) text */}
      <div
        className={`relative overflow-clip rounded-3xl p-5 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4 ${
          isCds
            ? 'bg-gradient-to-b from-[#FF9933] via-white to-[#138808] dark:from-[#8a4300] dark:via-slate-900 dark:to-[#0b5205] text-[#000080] dark:text-white shadow-[#138808]/20'
            : 'bg-gradient-to-br from-[color:var(--brand-from,#2a56cf)] via-primary to-[color:var(--brand-to,#132e7d)] dark:from-blue-900 dark:via-blue-950 dark:to-slate-950 text-white shadow-primary/20'
        }`}
      >
        {isCds ? (
          <span aria-hidden className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[14px] border-dotted border-[#000080]/15 dark:border-white/15" />
        ) : (
          <>
            <span aria-hidden className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[28px] border-white/10" />
            <span aria-hidden className="pointer-events-none absolute right-1/3 -bottom-24 h-48 w-48 rounded-full bg-sky-300/25 blur-3xl" />
          </>
        )}
        <div className="relative">
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight">
            {isCds ? 'Jai Hind' : activeExam === 'FRENCH' ? 'Bonjour' : 'Namaste'}, {userName}
          </h1>
          <p className={`text-sm mt-1.5 font-medium ${isCds ? 'text-[#000080]/80 dark:text-white/75' : 'text-white/75'}`}>
            {user ? planHeadline(user) : `Preparing for ${examDisplayName}`}
          </p>
        </div>

        <div className="relative flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
          {activeExam === 'JLPT' && <JLPTLevelSwitch />}
          {(activeExam === 'EPS_TOPIK' || activeExam === 'JLPT') && <WorkFieldSelect exam={activeExam} />}
          {activeExam === 'CDS' && <CdsTrackSwitch />}
          {activeExam === 'NCC' && <NccWingSwitch />}
          {activeExam === 'FRENCH' && (
            <div data-tour="french-switch" className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <FrenchSwitch />
            </div>
          )}
          <div className="flex gap-3">
            <ExamCountdown
              examDate={examDate}
              daysLeft={daysLeft}
              onEdit={() => setIsExamDateOpen(true)}
            />
            {activeExam === 'FRENCH' && user && !isAdmin(user) && (
              <button
                type="button"
                onClick={() => startFrenchTour({ userId: user.id, then: '/dashboard' })}
                className="flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-white px-3 text-xs font-bold text-primary shadow-sm transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-4"
              >
                <Compass className="h-4 w-4" aria-hidden />
                Tutorial
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Today's words, for every exam with vocab. */}
      {language && (
        <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
          <div data-tour="daily-vocab"><DailyWords key={language} language={language} home /></div>
        </Suspense>
      )}

      {isCds && <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 2xl:grid-cols-4 gap-3 sm:gap-4">
        {/* NCC: questions answered across each practice bank type, then one card per certificate's mocks. */}
        {activeExam === 'NCC' && nccBankTypes.map(type => {
          const total = cds.papers.filter(p => p.paperType === type).reduce((sum, p) => sum + p.totalQuestions, 0);
          return (
            <SkillQuestionCard
              key={type}
              skill="reading"
              icon={BookOpen}
              label={`${cdsPaperName(type)} Questions`}
              completed={Math.min(answeredByPaper.get(type)?.size ?? 0, total)}
              total={total}
              href={`/practice?skill=reading&paper=${type}`}
            />
          );
        })}
        {activeExam === 'NCC' && (['ncc_b', 'ncc_c'] as const).map(type => {
          const certMocks = cds.mockPapers.filter(p => p.paperType === type);
          return (
            <SkillQuestionCard
              key={type}
              skill="reading"
              icon={BookOpen}
              label={`${cdsPaperName(type)} Mocks`}
              completed={certMocks.filter(p => cds.attempts.some(a => a.paperId === p.id)).length}
              total={certMocks.length}
              href={`/mocks?paper=${type}`}
            />
          );
        })}
        {/* CDS: questions answered in each paper's practice bank, then its papers sat whole. */}
        {activeExam === 'CDS' && cdsPapersFor(cdsTrack).map(paper => {
          const bank = cds.papers.find(p => p.id === `cds_bank_${paper.type}`);
          const total = bank?.totalQuestions ?? 0;
          return (
            <SkillQuestionCard
              key={`${paper.type}-questions`}
              skill="reading"
              icon={paper.type === 'english' ? BookOpen : paper.type === 'gk' ? Globe : Calculator}
              label={`${paper.name} Questions`}
              completed={Math.min(answeredByPaper.get(paper.type)?.size ?? 0, total)}
              total={total}
              href={`/practice?skill=reading&paper=${paper.type}`}
            />
          );
        })}
        {activeExam === 'CDS' && cdsPapersFor(cdsTrack).map(paper => {
          const papers = cds.papers.filter(p => p.paperType === paper.type);
          return (
            <SkillQuestionCard
              key={paper.type}
              skill="reading"
              icon={paper.type === 'english' ? BookOpen : paper.type === 'gk' ? Globe : Calculator}
              label={`${paper.name} Papers`}
              completed={papers.filter(p => cds.attempts.some(a => a.paperId === p.id)).length}
              total={papers.length}
              href={`/mocks?paper=${paper.type}`}
            />
          );
        })}
      </div>}

      {/* Quick Tests: Speech Test & Listening Test */}
      {activeExam === 'PTE' && (
        <DashboardQuickTests />
      )}

      {/* Full-width Current Plan Banner */}
      <div data-tour="plan">
        <CurrentPlanCard user={user} aiGraded={!isCds} />
      </div>

      {/* French: NCLC per skill from the level check and mocks. */}
      {activeExam === 'FRENCH' && (
        <div data-tour="french-level">
          <FrenchLevelCheckCard />
        </div>
      )}
      {!isCds && activeExam !== 'FRENCH' && <SkillProfileCard progress={progress} />}

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
        <MistakesPage embedded />
      </div>

      <ExamDateDialog open={isExamDateOpen} onOpenChange={setIsExamDateOpen} />
    </div>
  );
}
