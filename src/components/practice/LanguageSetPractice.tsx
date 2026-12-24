import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Bot,
  CheckCircle2,
  Clock,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Send,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AdminPageSkeleton, PracticePageSkeleton } from '@/components/layout/PageSkeleton';
import PracticeUnavailable from '@/components/practice/PracticeUnavailable';
import QuestionDrawer, { setParts } from '@/components/practice/QuestionDrawer';
import BookmarkButton from '@/components/practice/BookmarkButton';
import QuestionHeader from '@/components/practice/QuestionHeader';
import KoreanHelp from '@/components/practice/KoreanHelp';
import PromptAudio from '@/components/practice/PromptAudio';
import QuestionFigure from '@/components/practice/QuestionFigure';
import OptionContent, { hasPictureOptions, MarkedText } from '@/components/practice/OptionContent';
import ConversationPassage, { conversationTurns } from '@/components/practice/ConversationPassage';
import InlineBlankPassage, { passageHasGaps } from '@/components/practice/InlineBlankPassage';
import PracticeActionBar from '@/components/practice/flow/PracticeActionBar';
import MyScore from '@/components/practice/flow/MyScore';
import { SetResultSummary } from '@/components/practice/ResultParts';
import { useExclusivePanel } from '@/components/layout/sidePanels';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/toast';
import { api, ApiError, errorMessage } from '@/lib/api';
import { answerMark, OPTION_MARK_CLASS, OPTION_MARK_LABEL } from '@/lib/answerMarks';
import { allowsMultipleChoices, answerGloss } from '@/lib/choices';
import { isReadAloudTask, isRepeatSentenceTask, isWordHighlightTask, passageText } from '@/lib/listening';
import { loadCompleted, saveCompleted } from '@/lib/practiceProgress';
import { queryKeys } from '@/lib/queryKeys';
import { getExamQuestionRecords, recordQuestionAttempt } from '@/lib/questionStorage';
import { subTestsLeft } from '@/lib/subscriptions';
import { matchesTypeKey, taskInstruction, taskSummary, typeLabel } from '@/lib/syllabus';
import { combineSetTopics } from '@/lib/setTopics';
import { answeredContext, questionContext } from '@/lib/tutorContext';
import { fetchAllQuestions } from '@/lib/hooks/useResources';
import {
  EXAM_MAX_SCORE,
  ExamType,
  isAdmin,
  isInstitutionStudent,
  isPremiumUser,
  jlptLevelOf,
  listeningPlays,
  PracticeAttempt,
  Question,
  SkillType,
  hasCoach,
} from '@/lib/types';

const FrenchCheatSheet = React.lazy(() => import('@/components/practice/FrenchCheatSheet'));
const AdminQuestionAuthoring = React.lazy(() => import('@/components/admin/AdminQuestionAuthoring'));

export const SET_SIZE = 5;
const PILL = 'h-9 gap-1.5 rounded-full px-3 text-xs font-bold sm:px-4';

interface SetItemResult {
  attempt: PracticeAttempt;
  review: Question & { correctAnswers?: string[]; explanation?: string };
  xpAwarded: number;
}

function timeAllowed(seconds: number): string {
  if (seconds < 60) return `${seconds} seconds`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} s` : `${m} ${m === 1 ? 'minute' : 'minutes'}`;
}

function setQuestionTitle(title: string, idx: number): string {
  const trimmed = title.trim();
  if (!trimmed) return `Question ${idx + 1}`;
  if (/\s\d+$/.test(trimmed)) return trimmed.replace(/\s\d+$/, ` ${idx + 1}`);
  return trimmed.replace(/^#\d+\s*/, '');
}

function setDifficulty(items: Question[]): 'easy' | 'medium' | 'hard' | undefined {
  const order = ['hard', 'medium', 'easy'] as const;
  const count = (lvl: string) => items.filter(q => q.difficulty === lvl).length;
  return order.reduce<(typeof order)[number] | undefined>(
    (best, lvl) => (count(lvl) > (best ? count(best) : 0) ? lvl : best),
    undefined,
  );
}

/**
 * 5-questions-per-page practice view for JLPT and EPS-TOPIK (reading and listening),
 * mirroring NCC's 5-question batch practice flow.
 */
export default function LanguageSetPractice({
  activeExam,
  selectedSkill,
}: {
  activeExam: ExamType;
  selectedSkill: SkillType;
}) {
  const {
    user,
    refreshUser,
    setIsTutorOpen,
    setTutorContextPrompt,
    setActiveTestSession,
    closeTutorialVideo,
  } = useApp();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { key: locationKey } = useLocation();
  const typeParam = searchParams.get('type');
  const drawerParam = searchParams.get('drawer');
  const listInUrl = drawerParam === 'open' || drawerParam === '1';

  const isAdminUser = isAdmin(user);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(() => !isAdminUser);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(listInUrl);

  // Selected choices and blank responses per question ID, plus graded results after Submit set.
  const [chosen, setChosen] = useState<Record<string, string[]>>({});
  const [blankResponses, setBlankResponses] = useState<Record<string, Record<string, string>>>({});
  const [results, setResults] = useState<Record<string, SetItemResult>>({});
  const [submitting, setSubmitting] = useState(false);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [startedSetKey, setStartedSetKey] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [answerRound, setAnswerRound] = useState(0);
  const startFailedFor = useRef<string | null>(null);
  const startPending = useRef(false);

  const subTestsRemaining = subTestsLeft(user?.subscription);
  const listPage = !isAdminUser && isDrawerOpen;
  useExclusivePanel('right', !isAdminUser && !listPage, () => {});

  useEffect(() => {
    if (listInUrl) setIsDrawerOpen(true);
    else setIsDrawerOpen(false);
  }, [listInUrl, locationKey]);

  const showList = () => {
    const next = new URLSearchParams(searchParams);
    next.set('drawer', 'open');
    setSearchParams(next);
  };
  const hideList = () => {
    setIsDrawerOpen(false);
    if (!listInUrl) return;
    const next = new URLSearchParams(searchParams);
    next.delete('drawer');
    setSearchParams(next);
  };

  const jlptLevel = activeExam === 'JLPT' ? jlptLevelOf(user) : undefined;

  const loadQuestions = useCallback(async () => {
    if (isAdminUser) return;
    setLoading(true);
    setLoadFailed(false);
    try {
      const data = await queryClient.fetchQuery({
        queryKey: queryKeys.questions(activeExam, selectedSkill, jlptLevel),
        queryFn: () => fetchAllQuestions(activeExam, selectedSkill),
        staleTime: 5 * 60_000,
      });
      const all = data.questions ?? [];
      const list = typeParam
        ? all.filter(q => matchesTypeKey(q.typeName, typeParam) || matchesTypeKey(q.typeId, typeParam))
        : all;
      setQuestions(list);
      const done = loadCompleted(activeExam, selectedSkill, typeParam);
      setCompletedIds(done.filter(id => list.some(q => q.id === id)));
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [activeExam, selectedSkill, jlptLevel, typeParam, isAdminUser, queryClient]);

  useEffect(() => {
    setQuestions([]);
    setChosen({});
    setBlankResponses({});
    setResults({});
    setStartedSetKey(null);
    startFailedFor.current = null;
    if (!isAdminUser) void loadQuestions();
  }, [activeExam, selectedSkill, typeParam, isAdminUser, loadQuestions]);

  // Determine active 5-question set from ?set= or ?questionId=, defaulting to set 1 (index 0).
  const totalPages = Math.max(1, Math.ceil(questions.length / SET_SIZE));
  const page = useMemo(() => {
    const setParam = Number(searchParams.get('set'));
    if (setParam >= 1 && setParam <= totalPages) return setParam - 1;
    const reqId = searchParams.get('questionId');
    if (reqId) {
      const idx = questions.findIndex(q => q.id === reqId);
      if (idx >= 0) return Math.floor(idx / SET_SIZE);
    }
    return 0;
  }, [searchParams, questions, totalPages]);

  const set = useMemo(
    () => questions.slice(page * SET_SIZE, page * SET_SIZE + SET_SIZE),
    [questions, page],
  );

  const currentSetKey = set[0] ? `${activeExam}:${selectedSkill}:${typeParam ?? 'all'}:set-${page}` : null;
  const hasStarted = Boolean(currentSetKey && startedSetKey === currentSetKey);

  // Start the set automatically once questions are loaded and drawer is closed.
  const startSet = useCallback(async () => {
    const anchor = set[0];
    if (!anchor || !currentSetKey || hasStarted || startPending.current) return;
    closeTutorialVideo?.();
    startPending.current = true;
    setIsStarting(true);
    try {
      await api.post('/practice/start', {
        exam: activeExam,
        skill: selectedSkill,
        questionId: anchor.id,
      });
      setStartedSetKey(currentSetKey);
      setStartedAt(Date.now());
      await refreshUser();
    } catch (err) {
      startFailedFor.current = currentSetKey;
      if (err instanceof ApiError && err.isLimitReached) {
        toast.warning('Daily limit reached', 'You have reached your daily sub-test allowance.');
      } else {
        toast.error('Could not start practice', errorMessage(err));
      }
    } finally {
      startPending.current = false;
      setIsStarting(false);
    }
  }, [set, currentSetKey, hasStarted, activeExam, selectedSkill, closeTutorialVideo, refreshUser, toast]);

  useEffect(() => {
    if (
      !isAdminUser &&
      !listPage &&
      !loading &&
      set.length > 0 &&
      !hasStarted &&
      !isStarting &&
      subTestsRemaining > 0 &&
      currentSetKey &&
      startFailedFor.current !== currentSetKey
    ) {
      void startSet();
    }
  }, [isAdminUser, listPage, loading, set.length, hasStarted, isStarting, subTestsRemaining, currentSetKey, startSet]);

  // A bookmarked question picked from the list: its set opens at it.
  const [scrollToId, setScrollToId] = useState<string | null>(null);
  useEffect(() => {
    if (!scrollToId || !hasStarted || listPage) return;
    document.getElementById(`set-q-${scrollToId}`)?.scrollIntoView();
    setScrollToId(null);
  }, [scrollToId, hasStarted, listPage]);

  const setDone = set.length > 0 && set.some(q => Boolean(results[q.id]));

  useEffect(() => {
    if (hasStarted && !setDone && set[0]) {
      setActiveTestSession?.({
        isActive: true,
        title: `${selectedSkill.toUpperCase()}: ${set[0].typeName || 'Practice'}`,
        skill: selectedSkill,
        onStop: () => {},
      });
    } else {
      setActiveTestSession?.(null);
    }
    return () => {
      setActiveTestSession?.(null);
    };
  }, [hasStarted, setDone, set, selectedSkill, setActiveTestSession]);

  useEffect(() => () => setTutorContextPrompt(''), [currentSetKey, setTutorContextPrompt]);

  const isAnswered = (q: Question) =>
    (chosen[q.id]?.length ?? 0) > 0 ||
    Object.values(blankResponses[q.id] ?? {}).some(v => v.trim().length > 0);

  const answeredInSet = set.filter(isAnswered);
  const toCheck = set.filter(q => isAnswered(q) && !results[q.id]);

  const submitSet = async () => {
    if (toCheck.length === 0 || submitting) return;
    setSubmitting(true);
    const perQuestionSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000 / toCheck.length));
    try {
      const data = await api.post<{ results: SetItemResult[] }>('/practice/sets/submit', {
        exam: activeExam,
        answers: toCheck.map(q => ({
          questionId: q.id,
          selectedOptions: chosen[q.id]?.length ? chosen[q.id] : undefined,
          blankResponses: Object.keys(blankResponses[q.id] ?? {}).length ? blankResponses[q.id] : undefined,
          timeSpentSeconds: perQuestionSeconds,
        })),
      });

      const nextResults: Record<string, SetItemResult> = { ...results };
      const newlyCompleted = [...completedIds];
      for (const item of data.results ?? []) {
        const qid = item.attempt.questionId;
        nextResults[qid] = item;
        recordQuestionAttempt(
          activeExam,
          qid,
          item.attempt.isCorrect ? EXAM_MAX_SCORE[activeExam] : 0,
          EXAM_MAX_SCORE[activeExam],
          item.attempt.isCorrect,
        );
        if (!newlyCompleted.includes(qid)) newlyCompleted.push(qid);
      }
      setResults(nextResults);
      setCompletedIds(newlyCompleted);
      saveCompleted(activeExam, selectedSkill, typeParam, newlyCompleted);
      void queryClient.invalidateQueries({ queryKey: ['practice-history'] });
      await refreshUser();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError && err.isLimitReached) {
        toast.warning('Daily sub-test limit reached', errorMessage(err));
      } else {
        toast.error('Could not check your answers', errorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const clearSet = () => {
    setChosen(prev => {
      const next = { ...prev };
      for (const q of set) delete next[q.id];
      return next;
    });
    setBlankResponses(prev => {
      const next = { ...prev };
      for (const q of set) delete next[q.id];
      return next;
    });
    setResults(prev => {
      const next = { ...prev };
      for (const q of set) delete next[q.id];
      return next;
    });
    setAnswerRound(n => n + 1);
    setStartedAt(Date.now());
  };

  const goToSet = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    const next = new URLSearchParams(searchParams);
    next.set('set', String(clamped + 1));
    next.delete('drawer');
    next.delete('questionId');
    setSearchParams(next);
    window.scrollTo({ top: 0 });
  };

  const handleAskAITutor = () => {
    const focus = set.find(q => !isAnswered(q)) ?? set[0];
    if (!focus) return;
    const itemResult = results[focus.id];
    setTutorContextPrompt(
      itemResult
        ? answeredContext(itemResult.attempt, itemResult.review, 'I just answered this practice question. Let us discuss the answer.')
        : questionContext(focus, ''),
    );
    setIsTutorOpen(true);
  };

  if (isAdminUser) {
    return (
      <div data-practice-workspace className="w-full min-h-[calc(100vh-4rem)] p-0 m-0 flex flex-col bg-card">
        <React.Suspense fallback={<AdminPageSkeleton />}>
          <AdminQuestionAuthoring
            key={`admin-${selectedSkill}-${activeExam}-${typeParam || 'all'}`}
            skill={selectedSkill}
            initialTypeKey={typeParam ?? undefined}
            exam={activeExam}
          />
        </React.Suspense>
      </div>
    );
  }

  // Group all questions into sets of 5 for the QuestionDrawer list page.
  const localRecords = getExamQuestionRecords(activeExam);
  const drawerTaskName = (typeParam && typeLabel(activeExam, selectedSkill, typeParam)) || '';
  const drawerSets = Array.from({ length: Math.ceil(questions.length / SET_SIZE) }, (_, idx) => {
    const items = questions.slice(idx * SET_SIZE, idx * SET_SIZE + SET_SIZE);
    const done =
      items.length > 0 &&
      items.every(q => completedIds.includes(q.id) || (localRecords[q.id]?.attemptsCount ?? 0) > 0);
    return {
      id: String(idx + 1),
      title: combineSetTopics(items, drawerTaskName || 'Practice', idx),
      prompt: `${items.length} question${items.length === 1 ? '' : 's'}`,
      difficulty: setDifficulty(items),
      typeNames: [...new Set(items.map(q => q.typeName))],
      parts: setParts(items, idx + 1),
      done,
    };
  });

  if (listPage) {
    return (
      <div data-practice-workspace className="w-full min-h-[calc(100vh-4rem)] p-0 m-0 flex flex-col bg-card">
        <QuestionDrawer
          exam={activeExam}
          frenchLevel={user?.frenchLevel}
          natTest={user?.natTest}
          skill={selectedSkill}
          typeKey={typeParam}
          isMock={false}
          questions={drawerSets}
          currentQuestionId={hasStarted ? String(page + 1) : undefined}
          completedIds={drawerSets.filter(s => s.done).map(s => s.id)}
          isLoading={loading}
          onRetry={loadFailed ? () => void loadQuestions() : undefined}
          onClose={set.length > 0 ? hideList : undefined}
          onSelectQuestion={(item, part) => {
            goToSet(Number(item.id) - 1);
            setScrollToId(part?.id ?? null);
          }}
          onResetCompleted={() => {
            setCompletedIds([]);
            saveCompleted(activeExam, selectedSkill, typeParam, []);
          }}
        />
      </div>
    );
  }

  if (loading || (!hasStarted && subTestsRemaining > 0 && startFailedFor.current !== currentSetKey)) {
    return (
      <div data-practice-workspace className="w-full min-h-[calc(100vh-4rem)] bg-card">
        <PracticePageSkeleton />
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center gap-4 p-8 text-center">
        <WifiOff className="w-8 h-8 text-muted-foreground" />
        <div className="space-y-1">
          <p className="font-display text-lg font-semibold text-foreground">Couldn't load the questions</p>
          <p className="text-sm text-muted-foreground">Check your internet connection and try again.</p>
        </div>
        <Button onClick={() => void loadQuestions()} className="rounded-xl gap-2">
          <RefreshCw className="w-4 h-4" /> Try again
        </Button>
      </div>
    );
  }

  if (set.length === 0) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-8 text-center space-y-3 bg-card/20">
        <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
        <h3 className="text-sm font-bold text-foreground">No {selectedSkill} questions for {activeExam} yet</h3>
        <p className="text-xs text-muted-foreground">Try another skill or switch exam.</p>
      </div>
    );
  }

  if (!hasStarted && subTestsRemaining <= 0) {
    return (
      <PracticeUnavailable
        onRetry={undefined}
        isStarting={isStarting}
        institution={isInstitutionStudent(user)}
      />
    );
  }

  const head = set[0];
  const taskName = (typeParam && typeLabel(activeExam, selectedSkill, typeParam)) || head.typeName;
  // French task names spell other exams' names as initials ("Present Tense: -er" is PTE).
  const taskCode = activeExam === 'FRENCH' ? 'FR' : taskName.split(/[\s:&-]+/).filter(Boolean).slice(0, 3).map(w => w[0]).join('').toUpperCase();
  const isJLPT = activeExam === 'JLPT';
  const sharedInstruction = typeParam
    ? isJLPT
      ? taskSummary(activeExam, selectedSkill, typeParam)
      : taskInstruction(activeExam, selectedSkill, typeParam)
    : undefined;

  const rightCount = set.filter(q => results[q.id]?.attempt.isCorrect).length;
  const wrongCount = set.filter(q => results[q.id] && !results[q.id].attempt.isCorrect).length;

  return (
    <div data-practice-workspace className="w-full min-h-[calc(100vh-4rem)] p-0 m-0 max-sm:pb-20 flex flex-col bg-card">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-5 space-y-4 flex-1 flex flex-col">
        <div className="space-y-3.5 first:-mt-5">
          <QuestionHeader
            code={taskCode}
            title={taskName}
            actions={
              <>
                {hasCoach(activeExam) && <Button variant="outline" onClick={handleAskAITutor} className={`${PILL} gap-2`}>
                  <Bot className="w-4 h-4 text-primary" />
                  <span><span className="hidden sm:inline">Ask </span>AI Coach</span>
                </Button>}
                <span className={`${PILL} inline-flex items-center border border-border bg-card text-muted-foreground max-sm:ml-auto`}>
                  Set {page + 1} of {totalPages}
                </span>
                {head.timeLimitSeconds > 0 && (
                  <div className="hidden shrink-0 items-center gap-3 rounded-2xl bg-card px-4 py-2.5 sm:flex">
                    <Clock className="h-6 w-6 text-primary" aria-hidden />
                    <div className="leading-tight">
                      <p className="text-xs text-muted-foreground">Time per question</p>
                      <p className="text-sm font-bold text-primary">{timeAllowed(head.timeLimitSeconds)}</p>
                    </div>
                  </div>
                )}
                <Button variant="outline" onClick={showList} aria-label="Back to questions" className={`${PILL} gap-2 max-sm:order-first`}>
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back<span className="hidden sm:inline"> to questions</span></span>
                </Button>
              </>
            }
          >
            {sharedInstruction && (
              <p className="text-[13px] leading-snug text-muted-foreground sm:text-sm sm:leading-relaxed">{sharedInstruction}</p>
            )}
          </QuestionHeader>

          {activeExam === 'FRENCH' && set.every(q => q.typeId === head.typeId) && (
            <React.Suspense fallback={null}>
              <FrenchCheatSheet key={head.typeId} typeId={head.typeId} />
            </React.Suspense>
          )}

          {setDone && (
            <Card className="p-5 sm:p-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <SetResultSummary right={rightCount} wrong={wrongCount} total={set.length} />
            </Card>
          )}

          <div className="space-y-4">
            {set.map((question, idx) => {
              const itemResult = results[question.id];
              const reviewed = itemResult?.review;
              const selected = chosen[question.id] ?? [];
              const key = reviewed?.correctAnswers ?? null;
              const showOwnPrompt =
                Boolean(question.prompt?.trim()) &&
                question.prompt.trim() !== (sharedInstruction ?? '').trim();
              const turns = question.contextPassage ? conversationTurns(passageText(question)) : null;
              // French reading: a tap on a word opens the dictionary, where it can be saved.
              const dictionary = (question.exam === 'FRENCH' && question.skill === 'reading') || undefined;
              const isRight = itemResult?.attempt.isCorrect === true;
              const isWrong = itemResult?.attempt.isCorrect === false;

              return (
                <Card
                  key={question.id}
                  id={`set-q-${question.id}`}
                  className={`scroll-mt-24 overflow-hidden p-0 shadow-sm transition-colors ${
                    isRight
                      ? 'border-emerald-500/35'
                      : isWrong
                        ? 'border-rose-500/35'
                        : 'border-border'
                  }`}
                >
                  {/* Full-width card header band */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-5 ${
                      isRight
                        ? 'border-emerald-500/25 bg-emerald-50 dark:bg-emerald-500/10'
                        : isWrong
                          ? 'border-rose-500/25 bg-rose-50 dark:bg-rose-500/10'
                          : 'border-blue-100 bg-blue-50/90 dark:border-border dark:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="shrink-0 whitespace-nowrap rounded-md bg-primary px-2.5 py-1 text-xs font-bold tabular-nums text-primary-foreground">
                        #{idx + 1}
                      </span>
                      <h3 className="truncate text-sm sm:text-base font-bold text-foreground">
                        {setQuestionTitle(question.title, idx)}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                    {setDone && (
                      isRight ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </span>
                      ) : isWrong ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                          <XCircle className="h-3.5 w-3.5" /> Incorrect
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                          Skipped
                        </span>
                      )
                    )}
                    <BookmarkButton id={question.id} className="h-8 w-8" />
                    </div>
                  </div>

                  {/* Two-column body: stimulus/passage/audio/help on the left, choices/explanation on the right */}
                  <div className={`p-4 sm:p-5 ${isJLPT ? 'space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0' : 'space-y-4'}`}>
                    <div className="space-y-3.5">
                      {showOwnPrompt && (
                        <p data-dictionary={dictionary} lang={isJLPT ? 'ja' : undefined} className="text-[15px] font-semibold leading-relaxed text-foreground whitespace-pre-line">
                          {isJLPT ? <MarkedText text={question.prompt} /> : question.prompt}
                        </p>
                      )}

                      {question.imageUrl && (
                        question.typeId === 'jft-v-meaning' ? (
                          // A word picture: small, with no zoom. Its alt text must not name the word.
                          <img src={question.imageUrl} alt={`Picture for ${question.title}`} className="mx-auto w-full max-w-[14rem] rounded-xl border border-border bg-white" />
                        ) : question.typeId === 'tcf-co-image' ? (
                          // Small enough to stay in view with the choices while the statements play.
                          <img src={question.imageUrl} alt={question.title} className="mx-auto w-full max-w-sm rounded-xl" />
                        ) : (
                          <QuestionFigure src={question.imageUrl} alt={question.title} className="w-full rounded-xl" />
                        )
                      )}

                      {!isReadAloudTask(question) && (question.audioUrl || question.audioTranscript?.trim()) && (
                        <PromptAudio
                          key={`${question.id}-${answerRound}`}
                          questionId={question.id}
                          lang={question.exam === 'FRENCH' ? 'fr' : undefined}
                          audioUrl={question.audioUrl}
                          audioTranscript={reviewed?.audioTranscript ?? question.audioTranscript}
                          scriptOnRequest={question.scriptOnRequest}
                          singlePlay={question.skill === 'listening'}
                          repeat={listeningPlays(question)}
                          title={question.title}
                          layout="bar"
                          allowTranscript={true}
                        />
                      )}

                      {question.contextPassage && !isWordHighlightTask(question) && !isRepeatSentenceTask(question) && (
                        passageHasGaps(question.contextPassage) ? (
                          <div data-dictionary={dictionary}>
                            <InlineBlankPassage
                              passage={question.contextPassage}
                              blanks={question.blanks}
                              responses={blankResponses[question.id] ?? {}}
                              disabled={submitting || setDone}
                              reviewBlanks={reviewed?.blanks}
                              onChange={next => setBlankResponses(prev => ({ ...prev, [question.id]: next }))}
                            />
                          </div>
                        ) : (
                          <div
                            data-dictionary={dictionary}
                            lang={isJLPT ? 'ja' : undefined}
                            className="rounded-xl border border-primary/15 bg-primary/[0.035] px-4 py-3.5 text-base sm:text-[17px] text-foreground leading-relaxed whitespace-pre-line"
                          >
                            {turns ? (
                              <ConversationPassage turns={turns} className="whitespace-normal" />
                            ) : isJLPT ? (
                              <MarkedText text={passageText(question)} />
                            ) : (
                              passageText(question)
                            )}
                          </div>
                        )
                      )}

                      {(question.hasTranslation || reviewed?.audioTranslation) && (
                        <KoreanHelp
                          key={`help-${question.id}-${reviewed?.audioTranslation ? 'rev' : 'q'}`}
                          questionId={question.id}
                          language={isJLPT ? 'Japanese' : question.exam === 'FRENCH' ? 'French' : 'Korean'}
                          premium={isPremiumUser(user)}
                          institution={isInstitutionStudent(user)}
                          passage={passageText(question)}
                          answer={answerGloss(reviewed)}
                          prefetched={
                            reviewed?.audioTranslation
                              ? { text: reviewed.audioTranslation, audioUrl: reviewed.translationAudioUrl }
                              : undefined
                          }
                        />
                      )}
                    </div>

                    <div className="space-y-3">
                      {question.options && question.options.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            Choose your answer
                          </h4>
                          <div className={hasPictureOptions(question.options) ? 'grid grid-cols-2 gap-2.5' : 'space-y-2'}>
                            {question.options.map((opt, optIdx) => {
                              const checked = selected.includes(opt.id);
                              const mark = answerMark(opt.id, checked, key);
                              return (
                                <label
                                  key={opt.id}
                                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer text-[15px] transition-colors ${opt.imageUrl && question.exam === 'FRENCH' ? 'max-sm:flex-col max-sm:gap-2 max-sm:px-2' : ''} ${
                                    key
                                      ? OPTION_MARK_CLASS[mark]
                                      : checked
                                        ? 'border-primary bg-primary/[0.07] font-medium'
                                        : 'border-border bg-background hover:border-primary/40 hover:bg-primary/[0.03]'
                                  }`}
                                >
                                  <input
                                    type={allowsMultipleChoices(question) ? 'checkbox' : 'radio'}
                                    name={`answer-${question.id}`}
                                    checked={checked}
                                    disabled={submitting || setDone}
                                    onChange={e =>
                                      setChosen(prev => ({
                                        ...prev,
                                        [question.id]: allowsMultipleChoices(question)
                                          ? e.target.checked
                                            ? [...selected, opt.id]
                                            : selected.filter(id => id !== opt.id)
                                          : [opt.id],
                                      }))
                                    }
                                    className="h-4 w-4 shrink-0 rounded border-input text-primary focus:ring-primary"
                                  />
                                  <OptionContent option={opt} index={optIdx} label={question.exam === 'FRENCH' ? `Dessin ${opt.id}` : undefined} />
                                  {OPTION_MARK_LABEL[mark] && (
                                    <span
                                      className={`ml-auto shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                        mark === 'wrong'
                                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                      }`}
                                    >
                                      {OPTION_MARK_LABEL[mark]}
                                    </span>
                                  )}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {itemResult && reviewed?.explanation && (
                        <div
                          className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                            isRight
                              ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-900 dark:text-emerald-200'
                              : 'border-amber-500/25 bg-amber-500/[0.06] text-amber-900 dark:text-amber-200'
                          }`}
                        >
                          <Lightbulb className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
                          <div>
                            <span className="font-bold">Explanation: </span>
                            {reviewed.explanation}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="sticky bottom-[calc(var(--mobile-nav-h,0px)+0.5rem)] z-20 sm:bottom-[var(--mobile-nav-h,0px)] sm:-mx-6 lg:-mx-8 sm:[&>div]:rounded-none sm:[&>div]:border-x-0 sm:[&>div]:border-b-0 sm:[&>div]:px-6 lg:[&>div]:px-8">
            <PracticeActionBar
              hideMiddleOnPhone
              middle={
                <div className="flex items-center gap-1.5">
                  {set.map((q, i) => {
                    const itemResult = setDone ? results[q.id] : undefined;
                    const fill = itemResult
                      ? itemResult.attempt.isCorrect
                        ? 'border-emerald-400 bg-emerald-500 text-white'
                        : 'border-rose-400 bg-rose-500 text-white'
                      : isAnswered(q)
                        ? 'border-white bg-white text-[#13307f] dark:border-primary dark:bg-primary dark:text-primary-foreground'
                        : 'border-white/40 text-white dark:border-border dark:text-muted-foreground dark:hover:border-primary/60 dark:hover:text-foreground';
                    return (
                      <button
                        key={q.id}
                        type="button"
                        aria-label={`Go to question ${i + 1}`}
                        onClick={() => document.getElementById(`set-q-${q.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                        className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm sm:h-8 sm:w-8 sm:text-xs font-bold transition-all ${fill}`}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              }
              actions={
                <>
                  <Button
                    variant="ghost"
                    disabled={page === 0}
                    onClick={() => goToSet(page - 1)} aria-label="Previous set"
                    className={`${PILL} text-white hover:bg-white/15 hover:text-white dark:text-foreground dark:hover:bg-accent dark:hover:text-foreground disabled:opacity-40`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> <span>Prev<span className="hidden sm:inline">ious set</span></span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={clearSet}
                    disabled={submitting}
                    className={PILL}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Redo</span>
                  </Button>
                </>
              }
              end={
                !setDone ? (
                  <Button
                    disabled={toCheck.length === 0 || submitting}
                    onClick={() => void submitSet()}
                    className={`${PILL} bg-white text-[#13307f] hover:bg-white/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Checking…' : `Submit set (${answeredInSet.length}/${set.length})`}</span>
                  </Button>
                ) : page < totalPages - 1 ? (
                  <Button
                    onClick={() => goToSet(page + 1)} aria-label={`Next ${SET_SIZE} questions`}
                    className={`${PILL} bg-white text-[#13307f] hover:bg-white/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90`}
                  >
                    <span>Next <span className="sm:hidden">set</span><span className="hidden sm:inline">{SET_SIZE} questions</span></span> <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    All sets finished
                  </span>
                )
              }
            />
          </div>

          <MyScore questionIds={set.map(q => q.id)} bySet />
        </div>
      </div>
    </div>
  );
}
