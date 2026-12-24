import { subTestsLeft } from '@/lib/subscriptions';
import React, { useState, useEffect, useLayoutEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import PracticeUnavailable from '@/components/practice/PracticeUnavailable';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import {
  RefreshCw,
  WifiOff,
  Clock,
  Bot,
  AlertCircle,
  Send,
  CheckCircle2,
  LayoutList,
  PanelRight,
  RotateCcw,
  Lock,
  ArrowLeft,
} from 'lucide-react';
import { isPteTaskAvailable, getPteTaskLockedReason, findPteTaskConfig } from '@/lib/pteExamConfig';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import AudioRecorder from '@/components/practice/AudioRecorder';
import { audioDelayFor, prepSecondsFor } from '@/components/practice/prepTime';
import QuestionFigure from '@/components/practice/QuestionFigure';
import PromptAudio from '@/components/practice/PromptAudio';
import CueCard, { parseCueCard } from '@/components/practice/CueCard';
import KoreanHelp from '@/components/practice/KoreanHelp';
import PracticeResultDialog from '@/components/practice/PracticeResultDialog';
import { answerMark, OPTION_MARK_CLASS, OPTION_MARK_LABEL } from '@/lib/answerMarks';
import ListeningAnswerInput from '@/components/practice/ListeningAnswerInput';
import OptionContent, { hasPictureOptions, MarkedText } from '@/components/practice/OptionContent';
import InlineBlankPassage, { passageHasGaps } from '@/components/practice/InlineBlankPassage';
import { LISTENING_GROUP_TYPE_NAMES, listeningPartOf } from '@/lib/listeningTypes';
import ConversationPassage, { conversationTurns } from '@/components/practice/ConversationPassage';
import { isAiRatedListening, isReadAloudTask, isRepeatSentenceTask, isWordHighlightTask, passageText } from '@/lib/listening';
import { allowsMultipleChoices, answerGloss } from '@/lib/choices';
import { minimumWritingWords, writingLengthNote, writingWordCount, writingWordTarget } from '@/lib/writing';
import { AdminPageSkeleton, PracticePageSkeleton, ReadingPracticeSkeleton } from '@/components/layout/PageSkeleton';
import { Evaluation, EXAM_MAX_SCORE, ExamType, hasCoach, isAdmin, isExamType, isInstitutionStudent, isPremiumUser, jlptLevelOf, listeningPlays, PracticeAttempt, Question, SkillType, ieltsModuleOf, isCdsSchemaExam } from '@/lib/types';
import FreePlanNotice from '@/institution/FreePlanNotice';
import PracticeActionBar, { CostChip, gradingUnits } from '@/components/practice/flow/PracticeActionBar';
import MyScore from '@/components/practice/flow/MyScore';

const ReadingPracticePanel = lazy(() => import('@/components/reading/ReadingPracticePanel'));
const ListeningPartPanel = lazy(() => import('@/components/listening/ListeningPartPanel'));
const ReadingMockPanel = lazy(() => import('@/components/reading/ReadingMockPanel'));
const SkillMockPanel = lazy(() => import('@/components/practice/SkillMockPanel'));
const WritingMockPanel = lazy(() => import('@/components/practice/WritingMockPanel'));
const ListeningMockPanel = lazy(() => import('@/components/practice/ListeningMockPanel'));
const SpeakingMockPanel = lazy(() => import('@/components/practice/SpeakingMockPanel'));
const FrenchCheatSheet = lazy(() => import('@/components/practice/FrenchCheatSheet'));
const PracticeMockPaywall = lazy(() => import('@/components/practice/PracticeMockPaywall'));
const AdminReadingAuthoring = lazy(() => import('@/components/admin/AdminReadingAuthoring'));
const AdminQuestionAuthoring = lazy(() => import('@/components/admin/AdminQuestionAuthoring'));
import { useReadingPracticePassages } from '@/lib/hooks/useReading';
import { listeningPartName, useListeningPracticeParts } from '@/lib/hooks/useListeningPractice';
import { fetchAllQuestions } from '@/lib/hooks/useResources';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryKeys';
import { readingPartOf, readingTypeNames, typeIdsFor } from '@/lib/readingTypes';
import { api, ApiError, errorMessage } from '@/lib/api';
import { answeredContext, questionContext } from '@/lib/tutorContext';
import { encodeForUpload } from '@/lib/audio';
import { matchesTypeKey, SYLLABUS, typeLabel } from '@/lib/syllabus';
import { pteMockHref } from '@/lib/pteMock/catalog';
import { loadMistakeTask } from '@/lib/mistakePractice';
import { useMistakeResolution } from '@/lib/hooks/useMistakeResolution';
import { useAICapabilities } from '@/lib/hooks/useAICapabilities';
import type { Delivery } from '@/lib/delivery';
import { useProgressStage } from '@/lib/hooks/useProgressStage';
import { loadCompleted, saveCompleted } from '@/lib/practiceProgress';
import QuestionDrawer from '@/components/practice/QuestionDrawer';
import QuestionHeader from '@/components/practice/QuestionHeader';
import ClampedPrompt from '@/components/practice/ClampedPrompt';
import { useExclusivePanel } from '@/components/layout/sidePanels';
import ScoringProgress from '@/components/practice/ScoringProgress';
import { recordQuestionAttempt } from '@/lib/questionStorage';
import BookmarkButton from '@/components/practice/BookmarkButton';

function getSubtaskTitle(exam: ExamType, skill: SkillType, typeKey?: string | null, mistakeId?: string): string {
  if (mistakeId) return 'Targeted Mistake Practice';
  if (typeKey) {
    const label = typeLabel(exam, skill, typeKey);
    if (label) return label;
    return typeKey
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }
  const skillName = skill.charAt(0).toUpperCase() + skill.slice(1);
  return `${exam} ${skillName} Practice`;
}

import { useToast } from '@/components/ui/toast';
import AnswerSelect from '@/components/ui/answer-select';

const PILL = 'h-9 gap-1.5 rounded-full px-3 text-xs font-bold sm:px-4';

const GRADING: Record<SkillType, 'deterministic' | 'ai' | 'speech'> = {
  reading: 'deterministic',
  listening: 'deterministic',
  writing: 'ai',
  speaking: 'speech',
};

interface EvaluationResponse {
  evaluation: Evaluation;
  xpAwarded: number;
  notificationId?: string;
}

interface SubmitResult {
  attempt?: PracticeAttempt;
  review?: Question;
  evaluation?: Evaluation;
  xpAwarded: number;
}

// CDS practises from its own backend, one question type at a time.
const CdsTaskPractice = React.lazy(() => import('@/cds/CdsTaskPractice'));
// JLPT and EPS-TOPIK practise in 5-question sets, as CDS/NCC do.
const LanguageSetPractice = React.lazy(() => import('@/components/practice/LanguageSetPractice'));

export default function PracticePage() {
  const [params] = useSearchParams();
  const { activeExam: contextExam, user } = useApp();
  const linkedExam = params.get('exam');
  const activeExam = isExamType(linkedExam) ? linkedExam : contextExam;
  const mistakeId = params.get('mistake') || undefined;
  const isMockMode = Boolean(params.get('mock'));

  if (isCdsSchemaExam(activeExam)) {
    return (
      <React.Suspense fallback={null}>
        <CdsTaskPractice key={`${params.get('type') ?? ''}-${params.get('paper') ?? ''}`} />
      </React.Suspense>
    );
  }
  // French writing and speaking are single AI-rated tasks, practised like IELTS and PTE's, not in sets.
  const frenchTask = activeExam === 'FRENCH' && (params.get('skill') === 'writing' || params.get('skill') === 'speaking');
  if ((activeExam === 'JLPT' || activeExam === 'EPS_TOPIK' || activeExam === 'FRENCH') && !frenchTask && !mistakeId && !isMockMode && !isAdmin(user)) {
    const skillParam = params.get('skill') as SkillType | null;
    const validSkills = Object.keys(SYLLABUS[activeExam]) as SkillType[];
    const selectedSkill: SkillType =
      skillParam && validSkills.includes(skillParam) ? skillParam : (validSkills[0] ?? 'reading');
    return (
      <React.Suspense fallback={<PracticePageSkeleton />}>
        <LanguageSetPractice
          key={`${activeExam}-${selectedSkill}-${params.get('type') ?? ''}`}
          activeExam={activeExam}
          selectedSkill={selectedSkill}
        />
      </React.Suspense>
    );
  }
  return (
    <PracticePageContent
      key={`${params.get('mistake') ?? ''}-${params.get('exam') ?? ''}-${params.get('skill') ?? ''}-${params.get('type') ?? ''}`}
    />
  );
}

function PracticePageContent() {
  const {
    user, activeExam: contextExam, pteVariant, setPteVariant, refreshUser, setIsTutorOpen, setTutorContextPrompt, setActiveTestSession,
    markNotificationAsRead, refreshNotifications, closeTutorialVideo,
  } = useApp();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // The server also files a "feedback ready" notification. A learner still
  // here is reading the feedback, so it is marked read at once; one who left
  // while it was being marked finds it waiting in the bell.
  const showEvaluation = (data: EvaluationResponse) => {
    if (!mounted.current) return;
    setResult({ evaluation: data.evaluation, xpAwarded: data.xpAwarded });
    // Refresh after marking, so the bell picks up any mission notice without
    // counting the feedback one as unread.
    void (data.notificationId ? markNotificationAsRead(data.notificationId) : Promise.resolve())
      .then(refreshNotifications);
  };
  const toast = useToast();
  const isTestMockMode = process.env.NODE_ENV === 'test';
  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const mistakeId = searchParams.get('mistake') || undefined;
  const linkedExam = searchParams.get('exam');
  const activeExam = isExamType(linkedExam) ? linkedExam : contextExam;
  const resolution = useMistakeResolution(mistakeId);

  const skillParam = searchParams.get('skill') as SkillType | null;
  const examSyllabus = activeExam ? SYLLABUS[activeExam] : undefined;
  const validSkills = (examSyllabus ? (Object.keys(examSyllabus) as SkillType[]) : ['reading', 'listening', 'writing', 'speaking']) as SkillType[];
  const selectedSkill: SkillType =
    skillParam && validSkills.includes(skillParam)
      ? skillParam
      : (validSkills[0] ?? 'reading');

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const isMockMode = Boolean(searchParams.get('mock'));
  // Task links add drawer=open: the task opens on its question list, a page of its own,
  // and the learner picks one (no credit until then).
  const drawerParam = searchParams.get('drawer');
  const listInUrl = drawerParam === 'open' || drawerParam === '1';
  // EPS-TOPIK reading items stand alone rather than sitting on a passage, so
  // they are dealt one at a time like listening, not from the passage list.
  const readingList =
    selectedSkill === 'reading' && activeExam !== 'EPS_TOPIK' && activeExam !== 'JLPT' && !isMockMode && !mistakeId && !isAdmin(user);
  // IELTS Listening Part 1-4: one recording and its questions, picked from a list of recordings.
  const listeningPart =
    selectedSkill === 'listening' && activeExam === 'IELTS' && !isMockMode && !mistakeId && !isAdmin(user)
      ? listeningPartOf(typeParam)
      : undefined;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(
    () => !mistakeId && !readingList && !listeningPart && Boolean(typeParam || drawerParam === 'open' || drawerParam === '1'),
  );
  // The list of mock papers opens with the page, so the learner picks one straight away.
  // Practice opens on its first question instead (a start costs a credit), with the list a tap away.
  // A link to one particular item keeps it shut, and so does reading with no task type.
  const opensOnList =
    isMockMode && !mistakeId && !searchParams.get('paper') && !searchParams.get('passage') && !searchParams.get('questionId') &&
    !(readingList && typeIdsFor(typeParam).length === 0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(
    () => opensOnList || drawerParam === 'open' || drawerParam === '1',
  );
  // Set when the question list could not be fetched, so the page offers a retry instead of loading forever.
  const [loadFailed, setLoadFailed] = useState(false);

  // Reading is practised by passage, not by single question, so its list is
  // the passages practice deals for the task (and its family).
  const readingFamily = useMemo(
    () => typeIdsFor(typeParam),
    [typeParam],
  );
  const readingPassagesQuery = useReadingPracticePassages(activeExam, readingFamily, readingList, readingPartOf(typeParam));
  const readingPassages = readingPassagesQuery.data?.passages ?? [];
  const passageParam = searchParams.get('passage');
  const listeningPartsQuery = useListeningPracticeParts(listeningPart, Boolean(listeningPart));
  const listeningParts = listeningPartsQuery.data?.parts ?? [];
  const recordingParam = searchParams.get('recording');

  // The practice list is a page: these learners get it (mocks, mistakes and admins do not).
  const drawerShown = readingList || (!isAdmin(user) && !mistakeId && !isMockMode);

  // Every click on a task link opens its list, even the task already on screen.
  // The URL holds the list, so the browser's back button moves between list and question.
  const { key: locationKey } = useLocation();
  useEffect(() => {
    if (listInUrl) setIsDrawerOpen(true);
    else if (drawerShown) setIsDrawerOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Moving to another task or mock without leaving the page opens its list too.
  const listKey = `${activeExam}:${selectedSkill}:${typeParam ?? ''}:${isMockMode ? 'mock' : 'practice'}`;
  const listOpenedFor = useRef(listKey);
  useEffect(() => {
    if (listOpenedFor.current === listKey) return;
    listOpenedFor.current = listKey;
    if (opensOnList) setIsDrawerOpen(true);
  }, [listKey, opensOnList]);

  const jlptLevel = activeExam === 'JLPT' ? jlptLevelOf(user) : undefined;

  const loadQuestionsForSubtask = useCallback(async () => {
    if (mistakeId) return;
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
        ? all.filter(question => {
            const matched =
              matchesTypeKey(question.typeName, typeParam) ||
              matchesTypeKey(question.typeId, typeParam);
            if (!matched) return false;

            const paramNorm = typeParam.toLowerCase();
            const isSingleParam = paramNorm.includes('single') || paramNorm.includes('mcsa');
            const isMultiParam = !isSingleParam && (paramNorm.includes('multiple') || paramNorm.includes('mcma'));

            if (isSingleParam && allowsMultipleChoices(question)) return false;
            if (isMultiParam && !allowsMultipleChoices(question)) return false;

            return true;
          })
        : all;

      setQuestions(list);
      const done = loadCompleted(activeExam, selectedSkill, typeParam);
      const known = done.filter(id => list.some(q => q.id === id));
      setCompletedIds(known);

      setCurrentQuestion(prev => {
        if (prev && list.some(q => q.id === prev.id)) return prev;
        const reqId = searchParams.get('questionId');
        if (reqId) {
          const found = list.find(q => q.id === reqId);
          if (found) return found;
        }
        return list[0] ?? null;
      });
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [activeExam, selectedSkill, jlptLevel, typeParam, mistakeId, searchParams, queryClient]);

  useEffect(() => {
    if (!isTestMockMode && !listeningPart && (isDrawerOpen || Boolean(typeParam)) && !mistakeId && questions.length === 0 && !loadFailed) {
      void loadQuestionsForSubtask();
    }
  }, [isDrawerOpen, typeParam, mistakeId, questions.length, loadFailed, loadQuestionsForSubtask, isTestMockMode, listeningPart]);

  const handleSelectQuestionFromDrawer = async (question: Question) => {
    closeTutorialVideo?.();
    hideList();
    // The question already open: back to it with the answer kept, no new start.
    if (question.id === currentQuestion?.id && hasStarted) return;
    setCurrentQuestion(question);
    resetAnswer();

    const startingKey = `${activeExam}:${selectedSkill}:${question.id}`;
    setStartedTask(startingKey);
    setStartedAt(Date.now());

    try {
      await api.post('/practice/start', {
        exam: activeExam,
        skill: selectedSkill,
        questionId: question.id,
      });
      await refreshUser();
    } catch {
      // allow practicing even if offline or session limit
    }
  };

  const [textAnswer, setTextAnswer] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [blankResponses, setBlankResponses] = useState<Record<string, string>>({});
  const [recording, setRecording] = useState<Blob | null>(null);
  // The recorder's phase and mic action, for the recording pill in the action bar.
  // The question whose prompt audio has played through. Keyed by id, so moving
  // to the next question starts out not heard.
  const [heardPromptFor, setHeardPromptFor] = useState<string | null>(null);
  // What the browser's own recogniser heard. It is what gets marked wherever
  // the provider has no model that can listen to the recording itself.
  const [spokenTranscript, setSpokenTranscript] = useState('');
  // Pace and pauses measured while recording. Undefined on a browser that
  // could not measure them, and then nothing claims to judge delivery.
  const [delivery, setDelivery] = useState<Delivery | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  // A result opens as a pop-up rather than under the answer; a button shows it again.
  const [showResult, setShowResult] = useState(false);
  useEffect(() => setShowResult(result !== null), [result]);
  const seeResultButton = result && (
    <Button variant="outline" onClick={() => setShowResult(true)} className={PILL}>
      See your result{result.evaluation?.estimatedScore != null && ` (${result.evaluation.estimatedScore})`}
    </Button>
  );
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const [startedTask, setStartedTask] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const startPending = useRef(false);
  const taskKey = currentQuestion ? `${activeExam}:${selectedSkill}:${currentQuestion.id}` : null;
  const latestTaskKey = useRef(taskKey);
  const hasStarted = Boolean(taskKey && startedTask === taskKey);
  // Scoring a recording needs a provider that accepts audio. Without one the
  // recorder still earns its place - record, listen back, try again - but
  // nothing grades the answer and no sub-test credit is spent, so the screen
  // says that instead of offering a Submit the server would refuse. Only a
  // known false counts: until the check answers, nothing is claimed either way.
  const isSpeakingTask = GRADING[selectedSkill] === 'speech';
  const capabilities = useAICapabilities(isSpeakingTask);
  // Two ways a spoken answer can be marked: the recording goes to a provider
  // that hears it, or the browser transcribes it and the words are marked
  // instead. The second cannot judge pronunciation, and says so.
  const scoreFromTranscript =
    isSpeakingTask && !capabilities?.speaking && capabilities?.speakingTranscript === true;
  const speakingUnscored =
    isSpeakingTask && capabilities?.speaking === false && !scoreFromTranscript;
  const subTestsRemaining = subTestsLeft(user?.subscription);

  // A question starts on its own; only a refused start stops it retrying, and shows the start card instead.
  const startFailedFor = useRef<string | null>(null);

  const handleStart = async () => {
    closeTutorialVideo?.();
    if (hasStarted || startPending.current || isStarting) return;
    startPending.current = true;
    setIsStarting(true);

    let targetQuestion = currentQuestion;
    try {
      let qList = questions;

      // Lazy load questions only when user explicitly clicks Start Practice
      if (!targetQuestion || qList.length === 0) {
        const data = mistakeId
          ? await loadMistakeTask(mistakeId, activeExam, selectedSkill).then(task => ({ questions: [task.question] }))
          : await fetchAllQuestions(activeExam, selectedSkill);

        const all = data.questions ?? [];
        const list = typeParam && !mistakeId
          ? all.filter(question => {
              const matched =
                matchesTypeKey(question.typeName, typeParam) ||
                matchesTypeKey(question.typeId, typeParam);
              if (!matched) return false;

              const paramNorm = typeParam.toLowerCase();
              const isSingleParam = paramNorm.includes('single') || paramNorm.includes('mcsa');
              const isMultiParam = !isSingleParam && (paramNorm.includes('multiple') || paramNorm.includes('mcma'));

              if (isSingleParam && allowsMultipleChoices(question)) {
                return false;
              }
              if (isMultiParam && !allowsMultipleChoices(question)) {
                return false;
              }

              return true;
            })
          : all;

        if (list.length === 0) {
          startFailedFor.current = listKey;
          toast.error('No questions available', `No ${selectedSkill} questions found for this task.`);
          return;
        }

        const done = loadCompleted(activeExam, selectedSkill, typeParam);
        const known = done.filter(id => list.some(question => question.id === id));
        setCompletedIds(known);
        setQuestions(list);
        qList = list;

        // A task always opens on its first question; the list picks any other.
        targetQuestion = list[0] ?? null;
        setCurrentQuestion(targetQuestion);
      }

      if (!targetQuestion) {
        startFailedFor.current = listKey;
        toast.error('No questions available', `No ${selectedSkill} questions found.`);
        return;
      }

      const startingKey = `${activeExam}:${selectedSkill}:${targetQuestion.id}`;
      // Opening is free: the first submitted answer spends the sub-test, so no toast here.
      await api.post('/practice/start', {
        exam: activeExam,
        skill: selectedSkill,
        questionId: targetQuestion.id,
      });

      setStartedTask(startingKey);
      setStartedAt(Date.now());
      await refreshUser();
    } catch (err) {
      startFailedFor.current = targetQuestion?.id ?? listKey;
      if (err instanceof ApiError && err.isLimitReached) {
        toast.warning('Daily limit reached', 'You have reached your daily sub-test allowance.');
      } else {
        toast.error('Could not start practice', errorMessage(err));
      }
    } finally {
      startPending.current = false;
      setIsStarting(false);
    }
  };

  const grading = GRADING[selectedSkill];
  // Speaking tasks with something to listen to (Repeat Sentence, Re-tell
  // Lecture, Answer Short Question...) record only after the audio has played
  // through, as the exam does; recording over the prompt would capture it.
  const promptHasAudio = Boolean(currentQuestion && !isReadAloudTask(currentQuestion) && (currentQuestion.audioUrl || currentQuestion.audioTranscript?.trim()));
  const waitingForPrompt =
    grading === 'speech' && promptHasAudio && result === null && heardPromptFor !== currentQuestion?.id;

  // Each new attempt gets a new round: the question's audio and recorder start afresh.
  const [answerRound, setAnswerRound] = useState(0);
  const resetAnswer = useCallback(() => {
    setStartedTask(null);
    setAnswerRound(n => n + 1);
    setHeardPromptFor(null);
    setResult(null);
    setTextAnswer('');
    setBlankResponses({});
    setSelectedOptions([]);
    setRecording(null);
    setSpokenTranscript('');
    setDelivery(undefined);
    setStartedAt(Date.now());
  }, []);

  // Redo before submitting: a clean answer to the same question, with no new credit spent.
  const clearAnswer = () => {
    setTextAnswer('');
    setBlankResponses({});
    setSelectedOptions([]);
    setRecording(null);
    setSpokenTranscript('');
    setDelivery(undefined);
    setAnswerRound(n => n + 1);
    // The recording plays again, and the recorder waits for it as before.
    setHeardPromptFor(null);
  };

  // A marked answer shows up in My Score at once.
  useEffect(() => {
    if (result) void queryClient.invalidateQueries({ queryKey: ['practice-history'] });
  }, [result, queryClient]);

  // Passage-based reading (IELTS, PTE). EPS-TOPIK reading items stand alone,
  // so they are practised and authored like any other single question.
  const isReading = selectedSkill === 'reading' && activeExam !== 'EPS_TOPIK' && activeExam !== 'JLPT';
  const isAdminUser = isAdmin(user);
  const listPage = drawerShown && isDrawerOpen;

  // Next in the bar: the item after this one in the list (recordings, passages), from the top again after the last.
  const openNext = (ids: string[], currentId: string | undefined, param: 'recording' | 'passage') => {
    if (ids.length < 2) return;
    const next = ids[(ids.indexOf(currentId ?? '') + 1) % ids.length];
    const params = new URLSearchParams(searchParams);
    params.set(param, next);
    params.delete('drawer');
    setSearchParams(params);
  };

  // An IELTS Listening part's list: its whole recordings, by their short names.
  const listeningDrawer = listeningPart ? (
    <QuestionDrawer
      exam={activeExam}
      frenchLevel={user?.frenchLevel}
      skill={selectedSkill}
      typeKey={typeParam}
      isMock={false}
      questions={listeningParts.map(recording => ({
        id: recording.id,
        title: recording.title || listeningPartName(recording.setting),
        prompt: `${recording.testTitle}, Part ${recording.partNo}`,
        difficulty: recording.difficulty,
        // The Type filter matches a recording holding that task type among its questions.
        typeNames: [...new Set((recording.typeIds ?? []).map(id => LISTENING_GROUP_TYPE_NAMES[id] ?? id))],
      }))}
      currentQuestionId={recordingParam}
      completedIds={listeningParts.filter(recording => recording.practisedAt).map(recording => recording.id)}
      isLoading={listeningPartsQuery.isPending || (listeningPartsQuery.isFetching && listeningParts.length === 0)}
      onRetry={listeningPartsQuery.isError ? () => void listeningPartsQuery.refetch() : undefined}
      onClose={recordingParam ? hideList : undefined}
      onSelectQuestion={recording => {
        const next = new URLSearchParams(searchParams);
        next.set('recording', recording.id);
        next.delete('drawer');
        setSearchParams(next);
      }}
    />
  ) : null;
  // A question on screen gets the room: the left menu shuts when it opens (its button still reopens it).
  useExclusivePanel('right', !isAdminUser && !isMockMode && !listPage, () => {});

  // List and question share one window scroll: a question opens at its top,
  // and going back to the list returns to where the learner was in it.
  const listScrollY = useRef(0);
  const shownListPage = useRef(listPage);
  useEffect(() => {
    // The ref, not listPage: it turns false before the page shrinks and scrolls on its own.
    const remember = () => { if (shownListPage.current) listScrollY.current = window.scrollY; };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);
  useLayoutEffect(() => {
    if (shownListPage.current === listPage) return;
    shownListPage.current = listPage;
    window.scrollTo(0, listPage ? listScrollY.current : 0);
  }, [listPage]);

  // When switching exam, skill, subtask, or mistake, reset state cleanly without querying backend/database.
  useEffect(() => {
    resetAnswer();
    setQuestions([]);
    setCurrentQuestion(null);
    setLoading(false);
    setLoadFailed(false);
  }, [activeExam, selectedSkill, typeParam, mistakeId, resetAnswer]);

  // Keep global activeTestSession in sync while question or subtest is in progress
  useEffect(() => {
    if (hasStarted && !result && currentQuestion) {
      setActiveTestSession?.({
        isActive: true,
        title: `${selectedSkill.toUpperCase()}: ${currentQuestion.typeName || currentQuestion.title || 'Practice'}`,
        skill: selectedSkill,
        // Clicking elsewhere keeps the answer: a reset would start (and charge) the task again on its own.
        // Another task resets it anyway, and leaving the page unmounts it.
        onStop: () => {},
      });
    } else {
      setActiveTestSession?.(null);
    }
    return () => {
      setActiveTestSession?.(null);
    };
  }, [hasStarted, result, currentQuestion, selectedSkill, setActiveTestSession, resetAnswer]);

  const wordCount = writingWordCount(textAnswer);
  const minWords = currentQuestion ? minimumWritingWords(currentQuestion) : 20;
  const wordTarget = currentQuestion ? writingWordTarget(currentQuestion) : null;

  const markComplete = (questionId: string) => {
    if (completedIds.includes(questionId)) return;
    const next = [...completedIds, questionId];
    setCompletedIds(next);
    saveCompleted(activeExam, selectedSkill, typeParam, next);
  };

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || !hasStarted || submitting || !canSubmit) return;
    setSubmitting(true);

    const timeSpentSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    try {
      if (grading === 'speech' && scoreFromTranscript) {
        const data = await api.post<EvaluationResponse>(
          '/evaluations/speaking/transcript',
          {
            questionId: currentQuestion.id,
            transcript: spokenTranscript,
            durationSeconds: delivery?.durationSeconds || timeSpentSeconds,
            delivery,
          },
        );
        showEvaluation(data);
        const scoreVal = data.evaluation.estimatedScore ?? (data.evaluation as any)?.overallScore ?? (data.evaluation as any)?.score ?? (activeExam === 'PTE' ? 79 : 7);
        recordQuestionAttempt(activeExam, currentQuestion.id, scoreVal, EXAM_MAX_SCORE[activeExam]);
      } else if (grading === 'speech') {
        if (!recording) return;

        let encoded;
        try {
          encoded = await encodeForUpload(recording);
        } catch {
          toast.error(
            'No sound recorded, please record again',
            'Nothing was captured from your microphone. Please record your answer again.',
          );
          return;
        }

        const data = await api.post<EvaluationResponse>('/evaluations/speaking', {
          questionId: currentQuestion.id,
          audio: encoded.base64,
          format: encoded.format,
          durationSeconds: encoded.durationSeconds,
          delivery,
          // One word is easily misheard, so the browser's own hearing of it counts too.
          heard: currentQuestion.typeId?.includes('answer-short-question') ? spokenTranscript : undefined,
        });
        showEvaluation(data);
        const scoreVal = data.evaluation.estimatedScore ?? (data.evaluation as any)?.overallScore ?? (data.evaluation as any)?.score ?? (activeExam === 'PTE' ? 79 : 7);
        recordQuestionAttempt(activeExam, currentQuestion.id, scoreVal, EXAM_MAX_SCORE[activeExam]);
      } else if (grading === 'ai' || isAiRatedListening(currentQuestion)) {
        const data = await api.post<EvaluationResponse>('/evaluations/writing', {
          questionId: currentQuestion.id,
          text: textAnswer,
        });
        showEvaluation(data);
        const scoreVal = data.evaluation.estimatedScore ?? (data.evaluation as any)?.overallScore ?? (data.evaluation as any)?.score ?? (activeExam === 'PTE' ? 79 : 7);
        recordQuestionAttempt(activeExam, currentQuestion.id, scoreVal, EXAM_MAX_SCORE[activeExam]);
      } else {
        const data = await api.post<{ attempt: PracticeAttempt; review: Question; xpAwarded: number }>(
          '/practice/attempts',
          {
            questionId: currentQuestion.id,
            exam: activeExam,
            textResponse: textAnswer || undefined,
            selectedOptions: selectedOptions.length ? selectedOptions : undefined,
            blankResponses: Object.keys(blankResponses).length ? blankResponses : undefined,
            timeSpentSeconds,
          },
        );
        setResult({ attempt: data.attempt, review: data.review, xpAwarded: data.xpAwarded });
        recordQuestionAttempt(
          activeExam,
          currentQuestion.id,
          data.attempt.isCorrect ? EXAM_MAX_SCORE[activeExam] : 0,
          EXAM_MAX_SCORE[activeExam],
          data.attempt.isCorrect,
        );
        await resolution.finish(data.attempt.isCorrect);
      }
      // A targeted retry must not overwrite the normal subtask's saved progression.
      if (!mistakeId) markComplete(currentQuestion.id);
      await refreshUser();
    } catch (err) {
      if (currentQuestion && !mistakeId) {
        recordQuestionAttempt(
          activeExam,
          currentQuestion.id,
          0,
          EXAM_MAX_SCORE[activeExam],
          false,
        );
      }
      if (err instanceof ApiError && err.isAIUnavailable) {
        toast.error(
          'Scoring unavailable, try again shortly',
          'Our scoring service is having a problem, not your internet. Your question is saved in your Mistake Bank so you can retry in a few minutes.',
        );
      } else if (err instanceof ApiError && (err.code === 'network_error' || err.status === 0)) {
        toast.error(
          'Check your internet connection',
          'Your internet connection is not stable right now. You can check your Mistake Bank to retry once your connection is resolved.',
        );
      } else if (err instanceof ApiError && err.isLimitReached) {
        toast.warning('Daily sub-test limit reached', errorMessage(err));
      } else {
        toast.error(
          'Could not score your answer',
          'Something went wrong while scoring. Your question is saved in your Mistake Bank so you can retry.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // The coach is told about a question only while it is on screen.
  useEffect(() => () => setTutorContextPrompt(''), [currentQuestion?.id, setTutorContextPrompt]);

  const handleAskAITutor = () => {
    if (!currentQuestion) return;
    // Once marked, the coach may see the key the result card already shows.
    setTutorContextPrompt(
      result?.attempt && result.review
        ? answeredContext(result.attempt, result.review, 'I have just answered this practice question. It has been marked, so we can discuss the correct answer.')
        : questionContext(currentQuestion, textAnswer),
    );
    setIsTutorOpen(true);
  };

  // A finished recording can always be submitted, even when the device heard
  // few or no words: the server scores it at the bottom of the scale and says
  // why, rather than leaving the learner with an answer they cannot send.
  const canSubmit =
    grading === 'speech'
      ? recording !== null
      : grading === 'ai'
        ? wordCount >= minWords
        : textAnswer.trim().length > 0 ||
        selectedOptions.length > 0 ||
        Object.values(blankResponses).some(Boolean);

  // Marking runs about half a minute on these models. Each stage names work
  // that is genuinely happening, in order, so a long wait reads as progress
  // rather than as a stuck page.
  const submitStage = useProgressStage(
    submitting,
    grading === 'speech'
      ? [{ afterSeconds: 0, label: 'Scoring…' }] // the steps show in ScoringProgress below
      : grading === 'ai' || isAiRatedListening(currentQuestion)
        ? [
          { afterSeconds: 0, label: 'Sending your response…' },
          { afterSeconds: 3, label: 'Marking against the rubric…' },
          { afterSeconds: 18, label: 'Writing your feedback…' },
        ]
        : [{ afterSeconds: 0, label: 'Checking…' }],
  );

  const isPteListening = activeExam === 'PTE' && selectedSkill === 'listening';
  // An IELTS speaking prompt is the question itself, so it reads larger.
  const promptIsQuestion = currentQuestion?.exam === 'IELTS' && currentQuestion?.skill === 'speaking';
  // A task's instruction sits in the header band; it goes in the question card, under the bar, when it is the
  // question itself (a writing topic, an IELTS speaking question) and outside reading on other exams.
  const promptInCard = !!currentQuestion && currentQuestion.skill !== 'reading' &&
    (!(currentQuestion.exam === 'PTE' || currentQuestion.exam === 'IELTS') || currentQuestion.skill === 'writing' || promptIsQuestion);
  const cueCard = currentQuestion?.typeId === 'ielts-speaking-part2' && currentQuestion.prompt ? parseCueCard(currentQuestion.prompt) : null;

  const currentIndex = currentQuestion ? questions.findIndex(q => q.id === currentQuestion.id) : -1;
  const isLast = currentIndex === questions.length - 1;
  // PTE listening titles are "Question N"; drop that, it repeats the number.
  const titleText = (currentQuestion?.title ?? '').replace(isPteListening ? /^question\s*\d+[:\s-]*/i : /^$/, '').trim();
  // A title that only repeats the task name ("Read Aloud") is already in the page header.
  const questionHeading = titleText.toLowerCase() === (currentQuestion?.typeName ?? '').trim().toLowerCase() ? '' : titleText;
  // Short code in the heading badge: the exam's own (RA, FIB-D), else the type's initials.
  const taskCode = (activeExam === 'PTE' && findPteTaskConfig(currentQuestion?.typeName ?? '')?.code)
    || (currentQuestion?.typeName ?? '').split(/[\s:&-]+/).filter(Boolean).slice(0, 3).map(w => w[0]).join('').toUpperCase();

  const goToIndex = (index: number) => {
    const question = questions[index];
    if (!question) return;
    setCurrentQuestion(question);
    resetAnswer();
  };

  // Next question starts the next one straight away, as reading does, instead
  // of going back through the start screen. It still spends its credit; if
  // that is refused (limit reached), the start screen is shown so the learner
  // sees why. Redo passes the current question to start it again the same way.
  const goToNextQuestion = async (next: Question | undefined = questions[currentIndex + 1]) => {
    if (!next || startPending.current) return;
    closeTutorialVideo?.();
    startPending.current = true;
    setIsStarting(true);
    setCurrentQuestion(next);
    resetAnswer();
    // Shown in place straight away, as before submitting; a refused start falls back to the start screen.
    const nextKey = `${activeExam}:${selectedSkill}:${next.id}`;
    setStartedTask(nextKey);
    // A new question starts at the top; Redo keeps the learner where they are.
    if (next.id !== currentQuestion?.id) document.querySelector('[data-practice-workspace]')?.scrollIntoView?.({ block: 'start' });
    try {
      await api.post('/practice/start', {
        exam: activeExam,
        skill: selectedSkill,
        questionId: next.id,
      });
      setStartedAt(Date.now());
      await refreshUser();
    } catch (err) {
      setStartedTask(prev => (prev === nextKey ? null : prev));
      startFailedFor.current = next.id;
      if (err instanceof ApiError && err.isLimitReached) {
        toast.warning('Daily limit reached', 'You have reached your daily sub-test allowance.');
      } else {
        toast.error('Could not start the question', errorMessage(err));
      }
    } finally {
      startPending.current = false;
      setIsStarting(false);
    }
  };

  // Arrows and the number list open the question straight away.
  const openQuestion = (question: Question | undefined) => {
    if (!question || question.id === currentQuestion?.id) return;
    if (result) void goToNextQuestion(question);
    else void handleSelectQuestionFromDrawer(question);
  };

  // Try again on the same question: a clean answer, started again on its own.
  const retryQuestion = () => {
    startFailedFor.current = null;
    resetAnswer();
  };

  const restartSet = () => {
    setCompletedIds([]);
    saveCompleted(activeExam, selectedSkill, typeParam, []);
    goToIndex(0);
  };

  const writingSideBySide = (grading === 'ai' && selectedSkill === 'writing') || activeExam === 'JLPT' || currentQuestion?.exam === 'JLPT';

  return (
    <div
      data-practice-workspace
      className={`w-full ${isReading && !isAdminUser && !listPage && !searchParams.get('mock')
          ? 'min-h-[calc(100dvh-var(--app-header-h,4rem))] lg:h-[calc(100dvh-var(--app-header-h,4rem))] lg:max-h-[calc(100dvh-var(--app-header-h,4rem))] lg:overflow-hidden'
          : 'min-h-[calc(100vh-4rem)]'
        } p-0 m-0 ${isMockMode ? '' : 'max-sm:pb-20'} flex flex-col bg-card`}
    >
      {/* An admin has no reason to sit the paper. They add questions/passages instead. */}
      {user?.subscription?.aiBlocked && (selectedSkill === 'speaking' || selectedSkill === 'writing') ? (
        <FreePlanNotice />
      ) : isReading && isAdmin(user) ? (
        <Suspense fallback={<AdminPageSkeleton />}>
          <AdminReadingAuthoring
            key={`admin-reading-${activeExam}-${typeParam || 'all'}`}
            initialTypeKey={typeParam ?? undefined}
            exam={activeExam}
          />
        </Suspense>
      ) : searchParams.get('mock') && activeExam === 'PTE' && !isAdmin(user) ? (
        // Every PTE sectional test runs on the PTE test player.
        <Navigate to={pteMockHref(selectedSkill)} replace />
      ) : isReading && searchParams.get('mock') && !isPremiumUser(user) ? (
        <Suspense fallback={<PracticePageSkeleton />}>
          <PracticeMockPaywall skill={selectedSkill} exam={activeExam} institution={isInstitutionStudent(user)} />
        </Suspense>
      ) : isReading && searchParams.get('mock') ? (
        <Suspense fallback={<ReadingPracticeSkeleton />}>
          <ReadingMockPanel key={`${activeExam}-${searchParams.get('paper') || 'default'}`} />
        </Suspense>
      ) : searchParams.get('mock') && selectedSkill === 'speaking' && activeExam === 'IELTS' && !isAdmin(user) ? (
        <Suspense fallback={<PracticePageSkeleton />}>
          <SpeakingMockPanel key={`speaking-mock-${searchParams.get('paper') || 'default'}`} />
        </Suspense>
      ) : searchParams.get('mock') && selectedSkill === 'listening' && activeExam === 'IELTS' && !isAdmin(user) ? (
        <Suspense fallback={<PracticePageSkeleton />}>
          <ListeningMockPanel key={`listening-mock-${searchParams.get('paper') || 'default'}`} />
        </Suspense>
      ) : searchParams.get('mock') && selectedSkill === 'writing' && activeExam === 'IELTS' && !isAdmin(user) ? (
        <Suspense fallback={<PracticePageSkeleton />}>
          <WritingMockPanel key={`writing-mock-${ieltsModuleOf(user)}-${searchParams.get('paper') || 'default'}`} />
        </Suspense>
      ) : searchParams.get('mock') ? (
        <Suspense fallback={<PracticePageSkeleton />}>
          <SkillMockPanel key={`${activeExam}-${selectedSkill}`} skill={selectedSkill} exam={activeExam} />
        </Suspense>
      ) : listeningPart ? (
        <>
          {listPage && listeningDrawer}
          {/* Stays mounted behind the list, so a part in progress keeps its answers. */}
          <div className={listPage ? 'hidden' : 'contents'}>
            <Suspense fallback={<PracticePageSkeleton />}>
              <ListeningPartPanel
                key={`listening-part-${listeningPart}`}
                partNo={listeningPart}
                partId={recordingParam ?? undefined}
                listOpen={isDrawerOpen}
                onBackToList={showList}
                onNext={listeningParts.length > 1 ? currentId => openNext(listeningParts.map(p => p.id), currentId, 'recording') : undefined}
              />
            </Suspense>
          </div>
        </>
      ) : readingList ? (
        <>
          {listPage && (
            <QuestionDrawer
              exam={activeExam}
              frenchLevel={user?.frenchLevel}
              skill={selectedSkill}
              typeKey={typeParam}
              isMock={false}
              questions={readingPassages.map(passage => ({
                id: passage.id,
                title: passage.title,
                prompt: passage.topic,
                difficulty: passage.difficulty,
                typeNames: readingTypeNames(SYLLABUS[activeExam]?.reading ?? [], passage.typeIds),
              }))}
              currentQuestionId={passageParam}
              completedIds={readingPassages.filter(passage => passage.practisedAt).map(passage => passage.id)}
              isLoading={
                readingPassagesQuery.isLoading ||
                readingPassagesQuery.isPending ||
                (readingPassagesQuery.isFetching && readingPassages.length === 0) ||
                (readingFamily.length === 0 && Boolean(typeParam))
              }
              onClose={passageParam ? hideList : undefined}
              onSelectQuestion={passage => {
                const next = new URLSearchParams(searchParams);
                next.set('passage', passage.id);
                next.delete('drawer');
                // The URL change shuts the list, so the panel gets the passage before it may start.
                setSearchParams(next);
              }}
            />
          )}
          {/* Stays mounted behind the list, so a passage in progress keeps its answers. */}
          <div className={listPage ? 'hidden' : 'contents'}>
            <Suspense fallback={<ReadingPracticeSkeleton />}>
              <ReadingPracticePanel
                key={`${activeExam}-${selectedSkill}-${typeParam || 'default'}`}
                initialTypeKey={typeParam ?? undefined}
                mistakeId={mistakeId}
                exam={activeExam}
                passageId={passageParam ?? undefined}
                listOpen={isDrawerOpen}
                onBackToList={showList}
                onNext={mistakeId || readingPassages.length < 2 ? undefined : currentId => openNext(readingPassages.map(p => p.id), currentId, 'passage')}
              />
            </Suspense>
          </div>
        </>
      ) : isReading ? (
        <Suspense fallback={<ReadingPracticeSkeleton />}>
          <ReadingPracticePanel
            key={`${activeExam}-${selectedSkill}-${typeParam || 'default'}`}
            initialTypeKey={typeParam ?? undefined}
            mistakeId={mistakeId}
            exam={activeExam}
            passageId={passageParam ?? undefined}
            listOpen={isDrawerOpen}
          />
        </Suspense>
      ) : listPage ? (
        <QuestionDrawer
          exam={activeExam}
          frenchLevel={user?.frenchLevel}
          skill={selectedSkill}
          typeKey={typeParam}
          isMock={false}
          questions={questions}
          currentQuestionId={hasStarted ? currentQuestion?.id : undefined}
          completedIds={completedIds}
          isLoading={loading || (questions.length === 0 && Boolean(typeParam) && !mistakeId && !loadFailed)}
          onRetry={loadFailed ? () => void loadQuestionsForSubtask() : undefined}
          onClose={hasStarted ? hideList : undefined}
          onSelectQuestion={question => void handleSelectQuestionFromDrawer(question)}
          onResetCompleted={() => {
            setCompletedIds([]);
            saveCompleted(activeExam, selectedSkill, typeParam, []);
          }}
        />
      ) : isAdminUser ? (
        <Suspense fallback={<AdminPageSkeleton />}>
          <AdminQuestionAuthoring
            key={`admin-${selectedSkill}-${activeExam}-${typeParam || 'all'}`}
            skill={selectedSkill}
            initialTypeKey={typeParam ?? undefined}
            exam={activeExam}
          />
        </Suspense>
      ) : isStarting && !hasStarted ? (
        <PracticePageSkeleton />
      ) : loadFailed && !currentQuestion && !hasStarted ? (
        <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center gap-4 p-8 text-center">
          <WifiOff className="w-8 h-8 text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-display text-lg font-semibold text-foreground">Couldn't load the questions</p>
            <p className="text-sm text-muted-foreground">Check your internet connection and try again.</p>
          </div>
          <Button onClick={() => void loadQuestionsForSubtask()} className="rounded-xl gap-2">
            <RefreshCw className="w-4 h-4" /> Try again
          </Button>
        </div>
      ) : !hasStarted && subTestsRemaining > 0 && startFailedFor.current !== (currentQuestion?.id ?? listKey) ? (
        <AutoStart ready={!isDrawerOpen || Boolean(currentQuestion)} onStart={() => void handleStart()} />
      ) : !hasStarted ? (
        <PracticeUnavailable
          onRetry={subTestsRemaining > 0 ? () => void handleStart() : undefined}
          isStarting={isStarting}
          institution={isInstitutionStudent(user)}
        />
      ) : !currentQuestion ? (
        loading ? (
          <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-8 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-teal-500 animate-spin mx-auto" />
            <p className="text-sm text-muted-foreground font-medium">Loading questions…</p>
          </div>
        ) : questions.length > 0 ? (
          <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <Card className="max-w-xl w-full p-6 sm:p-8 text-center space-y-6 bg-card dark:bg-[#0f141f] border-border/80 shadow-lg rounded-2xl">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
                <LayoutList className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  <span>{activeExam}</span>
                  <span>•</span>
                  <span>{selectedSkill}</span>
                  <span>•</span>
                  <span>{getSubtaskTitle(activeExam, selectedSkill, typeParam, mistakeId)}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                  Choose Any Question to Start
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button
                  type="button"
                  onClick={showList}
                  className="w-full sm:w-auto px-6 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PanelRight className="w-4 h-4" />
                  <span>Choose Question ({questions.length} available)</span>
                </Button>

                {questions[0] && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleSelectQuestionFromDrawer(questions[0])}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                  >
                    <span>Start First Question</span>
                  </Button>
                )}
              </div>
            </Card>
          </div>
        ) : (
          <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-8 text-center space-y-3 bg-card/20">
            <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
            <h3 className="text-sm font-bold text-foreground">No {selectedSkill} questions for {activeExam} yet</h3>
            <p className="text-xs text-muted-foreground">Try another skill or switch exam.</p>
          </div>
        )
      ) : (
        <div className="w-full flex flex-col flex-1">
          {/* Unified Full-Width Workspace matching Reading layout */}
          <div className="w-full px-4 sm:px-6 lg:px-8 py-5 space-y-4 flex-1 flex flex-col">
            {/* Warning banner when practicing a task locked in current PTE variant */}
            {activeExam === 'PTE' && typeParam && !isPteTaskAvailable(pteVariant, typeParam) && (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/90 dark:bg-amber-950/40 p-4 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold">
                      This task is unavailable in {pteVariant === 'core' ? 'PTE Core' : 'PTE Academic'}
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-300/85 mt-0.5">
                      {getPteTaskLockedReason(pteVariant, typeParam)}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold shrink-0 self-start sm:self-auto hover:bg-amber-100 dark:hover:bg-amber-900/40"
                  onClick={() => setPteVariant(pteVariant === 'core' ? 'academic' : 'core')}
                >
                  Switch to {pteVariant === 'core' ? 'PTE Academic' : 'PTE Core'}
                </Button>
              </div>
            )}
            <div className="space-y-3.5 first:-mt-5">
              {/* Task type, its instructions, and the time allowed */}
              <QuestionHeader
                code={taskCode}
                title={currentQuestion.typeName}
                actions={
                  <>
                    {!speakingUnscored && gradingUnits(selectedSkill, currentQuestion.typeId) != null && (
                      <CostChip
                        cost={gradingUnits(selectedSkill, currentQuestion.typeId)!}
                        costDoublesWhenLong={selectedSkill === 'speaking' && gradingUnits(selectedSkill, currentQuestion.typeId) === 5}
                        side="bottom"
                      />
                    )}
                    {hasCoach(currentQuestion.exam) && <Button variant="outline" onClick={handleAskAITutor} className={`${PILL} gap-2`}>
                      <Bot className="w-4 h-4 text-primary" />
                      <span><span className="hidden sm:inline">Ask </span>AI Coach</span>
                    </Button>}
                    {currentQuestion.timeLimitSeconds > 0 && (
                      <div className="hidden shrink-0 items-center gap-3 rounded-2xl bg-card px-4 py-2.5 sm:flex">
                        <Clock className="h-6 w-6 text-primary" aria-hidden />
                        <div className="leading-tight">
                          <p className="text-xs text-muted-foreground">Time per question</p>
                          <p className="text-sm font-bold text-primary">{timeAllowed(currentQuestion.timeLimitSeconds)}</p>
                        </div>
                      </div>
                    )}
                    {drawerShown && <BookmarkButton id={currentQuestion.id} label />}
                    {drawerShown && (
                      <Button variant="outline" onClick={showList} aria-label="Back to questions" className={`${PILL} gap-2 max-sm:order-first`}>
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back<span className="hidden sm:inline"> to questions</span></span>
                      </Button>
                    )}
                  </>
                }
              >
                    {currentQuestion.timeLimitSeconds > 0 && (
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-primary sm:hidden">
                        <Clock className="h-3.5 w-3.5" aria-hidden /> {timeAllowed(currentQuestion.timeLimitSeconds)} per question
                      </p>
                    )}
                    {/* Plain sentences flow across the full width; prompts with lists keep their lines. */}
                    {!promptInCard && currentQuestion.prompt && (
                      // Keyed by question: the next one opens folded again.
                      <ClampedPrompt key={currentQuestion.id} text={currentQuestion.prompt.trim()}>
                        {/\S\r?\n\S/.test(currentQuestion.prompt.trim())
                          ? currentQuestion.prompt.split(/\n\s*\n/).map((paragraph, i) => (
                            <p key={i} className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                              {paragraph.trim()}
                            </p>
                          ))
                          : <p className="text-sm text-muted-foreground leading-relaxed">{currentQuestion.prompt.trim().split(/\s*\n\s*\n\s*/).join(' ')}</p>}
                      </ClampedPrompt>
                    )}
              </QuestionHeader>

              {/* The question straight on the page's white, with no card of its own: its number and title, then its content */}
              {/* Only the heading, prompt and passage open the dictionary: not the audio player or help boxes. */}
              {/* Writing: the task on the left, the response beside it on a wide screen, as on the computer-delivered test. */}
              <div className={writingSideBySide ? 'space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0' : 'space-y-4'}>
              <div className={writingSideBySide ? 'lg:rounded-2xl lg:border lg:border-border/70 lg:bg-slate-50/70 lg:px-5 lg:pb-2 lg:pt-3 dark:lg:bg-white/[0.03]' : undefined}>
              {(questionHeading || (!isPteListening && currentIndex >= 0)) && (
                <div className="flex items-center gap-3 pt-2">
                  {!isPteListening && currentIndex >= 0 && <span className="shrink-0 whitespace-nowrap rounded-md bg-primary px-2.5 py-1 text-sm font-bold tabular-nums text-primary-foreground">#{currentIndex + 1}</span>}
                  {questionHeading && <h3 data-dictionary className="text-lg sm:text-xl font-bold leading-snug text-foreground">{questionHeading}</h3>}
                </div>
              )}

              <div className="py-4 space-y-4 empty:hidden">

                {/* IELTS Speaking Part 2 shows its task card as the test does; other prompts as text. */}
                {promptInCard && currentQuestion.prompt && (cueCard ? <CueCard card={cueCard} /> : (
                  // Blank lines between paragraphs become a small gap, not a whole empty line.
                  // A task's instruction is small and muted so it does not mix with the question; a writing topic is the question, so it stays full size.
                  <div data-dictionary className={`space-y-2 leading-relaxed ${promptIsQuestion ? 'text-lg font-medium text-foreground' : currentQuestion.skill === 'writing' ? 'text-base text-foreground/80' : 'text-sm text-muted-foreground'}`}>
                    {currentQuestion.prompt.trim().split(/\n\s*\n/).map((paragraph, i) => (
                      <p key={i} className="whitespace-pre-line">{paragraph.trim()}</p>
                    ))}
                  </div>
                ))}

                {currentQuestion.imageUrl && (
                  // On a phone the figure runs edge to edge across the card, for a larger table.
                  <QuestionFigure src={currentQuestion.imageUrl} alt={currentQuestion.title} className="-mx-4 w-auto rounded-none sm:mx-auto sm:w-full sm:rounded-xl" />
                )}

                {!isReadAloudTask(currentQuestion) && <PromptAudio
                  key={`${currentQuestion.id}-${answerRound}`}
                  questionId={currentQuestion.id}
                  lang={currentQuestion.exam === 'FRENCH' ? 'fr' : undefined}
                  audioUrl={currentQuestion.audioUrl}
                  audioTranscript={result?.review?.audioTranscript ?? currentQuestion.audioTranscript}
                  scriptOnRequest={currentQuestion.scriptOnRequest}
                  singlePlay={
                    (currentQuestion.exam === 'IELTS' && currentQuestion.skill === 'listening') ||
                    (currentQuestion.exam === 'PTE' && (currentQuestion.skill === 'listening' || currentQuestion.skill === 'speaking')) ||
                    ((currentQuestion.exam === 'EPS_TOPIK' || currentQuestion.exam === 'JLPT') && currentQuestion.skill === 'listening')
                  }
                  repeat={listeningPlays(currentQuestion)}
                  // The recording plays on its own after the test's lead-in; speaking recording follows it.
                  autoPlayAfter={result === null ? audioDelayFor(currentQuestion) : undefined}
                  title={currentQuestion.title}
                  // Every practice recording (listening, and speaking answered from what is heard): one bar with time, speed and volume.
                  layout="bar"
                  // IELTS speaking shows its question on screen; the recording only reads it aloud.
                  allowTranscript={!(currentQuestion.exam === 'IELTS' && currentQuestion.skill === 'speaking')}
                  highlights={result?.review?.blanks?.map(blank => blank.correctAnswer ?? '')}
                  onFinished={() => setHeardPromptFor(currentQuestion.id)}
                />}

                {(currentQuestion.exam === 'EPS_TOPIK' || currentQuestion.exam === 'JLPT' || currentQuestion.exam === 'FRENCH') && (currentQuestion.hasTranslation || result?.review?.audioTranslation) && (
                  <KoreanHelp
                    key={`help-${currentQuestion.id}-${result?.review?.audioTranslation ? 'review' : 'question'}`}
                    questionId={currentQuestion.id}
                    language={currentQuestion.exam === 'JLPT' ? 'Japanese' : currentQuestion.exam === 'FRENCH' ? 'French' : 'Korean'}
                    premium={isPremiumUser(user)}
                    institution={isInstitutionStudent(user)}
                    passage={passageText(currentQuestion)}
                    answer={answerGloss(result?.review)}
                    initial={
                      result?.review?.audioTranslation
                        ? { text: result.review.audioTranslation, audioUrl: result.review.translationAudioUrl }
                        : undefined
                    }
                  />
                )}

                {currentQuestion.exam === 'FRENCH' && !isMockMode && (
                  <Suspense fallback={null}>
                    <FrenchCheatSheet key={`sheet-${currentQuestion.typeId}`} typeId={currentQuestion.typeId} />
                  </Suspense>
                )}

                <div data-dictionary className="empty:hidden">
                {currentQuestion.contextPassage && !isWordHighlightTask(currentQuestion) && !isRepeatSentenceTask(currentQuestion) && (
                  passageHasGaps(currentQuestion.contextPassage) ? (
                    <InlineBlankPassage
                      passage={currentQuestion.contextPassage}
                      blanks={currentQuestion.blanks}
                      responses={blankResponses}
                      disabled={submitting || result !== null}
                      reviewBlanks={result?.review?.blanks}
                      onChange={setBlankResponses}
                    />
                  ) : (
                    <div
                      lang={currentQuestion.exam === 'JLPT' ? 'ja' : undefined}
                      className={`px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-primary/[0.04] text-[15px] sm:text-[16px] text-foreground leading-relaxed whitespace-pre-line ${writingSideBySide ? '' : 'sm:max-h-72 sm:overflow-y-auto'}`}
                    >
                      {(() => {
                        const text = passageText(currentQuestion);
                        const turns = conversationTurns(text);
                        if (turns) return <ConversationPassage turns={turns} className="whitespace-normal" />;
                        // JLPT underlines the word a vocabulary question asks about, as the test paper does.
                        return currentQuestion.exam === 'JLPT' ? <MarkedText text={text} /> : text;
                      })()}
                    </div>
                  )
                )}
                </div>

                {/* Read Aloud: the passage first, then hear it. Stored audio when there is some, the browser's voice for now otherwise. */}
                {isReadAloudTask(currentQuestion) && currentQuestion.contextPassage && (
                  <PromptAudio
                    key={`read-aloud-${currentQuestion.id}`}
                    audioUrl={currentQuestion.audioUrl}
                    audioTranscript={passageText(currentQuestion)}
                    title={currentQuestion.title}
                    layout="button"
                  />
                )}

              </div>
              </div>

              <div className={writingSideBySide ? 'space-y-3 lg:sticky lg:top-20 lg:rounded-2xl lg:border lg:border-border/70 lg:bg-card lg:p-5 lg:shadow-sm' : 'space-y-3'}>
                {/* Question Inputs */}
                {grading === 'speech' && (
                  <div className="space-y-3 pt-2">
                    {scoreFromTranscript && (
                      <p className="text-[11px] text-muted-foreground">
                        Your words are written down as you speak and marked for content, vocabulary
                        and grammar. Pronunciation is not scored here.
                      </p>
                    )}
                    {scoreFromTranscript && recording !== null && spokenTranscript.trim() === '' && (
                      <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        We could not make out any words. You can still submit, but it will get the
                        lowest score. If you did speak, try recording again - on Safari or Firefox,
                        speech recognition is not available, so use Chrome or Edge.
                      </p>
                    )}
                    {/* While the prompt plays, the recorder's own note says to listen first or click to answer now. */}
                    <AudioRecorder
                      key={`${currentQuestion.id}-${answerRound}`}
                      prepSeconds={prepSecondsFor(currentQuestion.typeId, currentQuestion.prepTimeSeconds)}
                      // Prep counts down in the recorder as soon as the task (or its audio) is done, then recording starts.
                      autoStart={!waitingForPrompt}
                      // While the audio plays, a click answers at once and stops it.
                      answerNow={waitingForPrompt}
                      maxSeconds={currentQuestion.timeLimitSeconds}
                      // PTE's microphone closes after 3 seconds of silence; an IELTS examiner waits.
                      stopAfterSilence={currentQuestion.exam === 'PTE'}
                      waitForVoice={currentQuestion.typeId?.includes('answer-short-question')}
                      disabled={submitting || result !== null}
                      onRecorded={(blob, transcript, measured) => {
                        setRecording(blob);
                        setSpokenTranscript(transcript ?? '');
                        setDelivery(measured);
                      }}
                    />
                  </div>
                )}

                {grading === 'ai' && (
                  <div className={writingSideBySide ? 'space-y-3' : 'space-y-3 pt-2'}>
                    {/* The word count sits by the title, where the eye checks it while writing. */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold text-foreground">Your response</span>
                      <Badge variant={wordCount >= (wordTarget ?? minWords) ? 'success' : 'warning'} className="shrink-0 tabular-nums">
                        {wordTarget ? `${wordCount} / ${wordTarget} words` : `${wordCount} words`}
                      </Badge>
                    </div>
                    <Textarea
                      rows={8}
                      value={textAnswer}
                      onChange={e => setTextAnswer(e.target.value)}
                      placeholder="Write your response here…"
                      // Beside the task it fills the screen's height, leaving room for the Submit bar under it.
                      className={`rounded-xl border border-border bg-background px-4 py-3 text-[0.9375rem] leading-7 text-foreground shadow-inner placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 ${writingSideBySide ? 'lg:min-h-[calc(100dvh-26rem)] lg:resize-none' : ''}`}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {currentQuestion ? writingLengthNote(currentQuestion) : ''}
                    </p>
                  </div>
                )}

                <ListeningAnswerInput
                  question={currentQuestion}
                  textAnswer={textAnswer}
                  onTextChange={setTextAnswer}
                  selectedOptions={selectedOptions}
                  onSelectionChange={setSelectedOptions}
                  disabled={submitting || result !== null}
                  correctAnswers={result?.review?.correctAnswers ?? null}
                />

                {!isWordHighlightTask(currentQuestion) && currentQuestion.options && currentQuestion.options.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-xs font-bold text-foreground">Choose your answer:</h4>
                    <div className={hasPictureOptions(currentQuestion.options) ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'}>
                    {currentQuestion.options.map((opt, optIndex) => {
                      const checked = selectedOptions.includes(opt.id);
                      // Once marked, the right answer is green and a wrong pick red.
                      const key = result?.review?.correctAnswers ?? null;
                      const mark = answerMark(opt.id, checked, key);
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-start gap-2.5 p-3.5 rounded-xl border cursor-pointer text-xs sm:text-sm transition-colors ${key ? OPTION_MARK_CLASS[mark] : checked ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'
                            }`}
                        >
                          <input
                            type={allowsMultipleChoices(currentQuestion) ? 'checkbox' : 'radio'}
                            name={`answer-${currentQuestion.id}`}
                            checked={checked}
                            disabled={submitting || result !== null}
                            onChange={e =>
                              setSelectedOptions(prev => allowsMultipleChoices(currentQuestion)
                                ? (e.target.checked ? [...prev, opt.id] : prev.filter(id => id !== opt.id))
                                : [opt.id],
                              )
                            }
                            className="mt-0.5 rounded border-input text-primary focus:ring-primary h-4 w-4"
                          />
                          <OptionContent option={opt} index={optIndex} />
                          {OPTION_MARK_LABEL[mark] && (
                            <span className={`ml-auto shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${mark === 'wrong' ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}`}>
                              {OPTION_MARK_LABEL[mark]}
                            </span>
                          )}
                        </label>
                      );
                    })}
                    </div>
                  </div>
                )}

                {!passageHasGaps(currentQuestion.contextPassage) && currentQuestion.blanks && currentQuestion.blanks.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold text-foreground">Fill each blank:</h4>
                    {currentQuestion.blanks.map((b, idx) => {
                      const reviewed = result?.review?.blanks?.find(r => r.id === b.id);
                      const given = (blankResponses[b.id] ?? '').trim().toLowerCase();
                      const right = !!reviewed && [reviewed.correctAnswer]
                        .some(a => (a ?? '').trim().toLowerCase() === given && given !== '');
                      return (
                      <div key={b.id} className={`flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border text-xs sm:text-sm ${!reviewed ? 'bg-card border-border' : right ? 'border-emerald-500 bg-emerald-500/10' : 'border-rose-500 bg-rose-500/10'}`}>
                        <span className="font-bold text-primary shrink-0">Blank {idx + 1}:</span>
                        {b.options && b.options.length > 0 ? (
                          <AnswerSelect
                            value={blankResponses[b.id] || ''}
                            options={b.options}
                            onChange={value => setBlankResponses({ ...blankResponses, [b.id]: value })}
                            aria-label={`Blank ${idx + 1}`}
                            className="bg-background text-xs sm:text-sm"
                          />
                        ) : (
                          <input
                            value={blankResponses[b.id] || ''}
                            onChange={e => setBlankResponses({ ...blankResponses, [b.id]: e.target.value })}
                            className="bg-background border border-border text-xs sm:text-sm font-medium text-foreground px-3 py-1.5 rounded-lg focus:outline-none focus:border-primary"
                            placeholder="Type your answer"
                          />
                        )}
                        {reviewed && !right && (
                          <span className="w-full text-xs font-semibold text-emerald-700 dark:text-emerald-300">Correct answer: {reviewed.correctAnswer}</span>
                        )}
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
              </div>

            </div>

            {result && (
              <PracticeResultDialog
                result={result}
                answerText={textAnswer}
                blankAnswers={blankResponses}
                recording={recording}
                open={showResult}
                onOpenChange={setShowResult}
                busy={isStarting}
                taskType={activeExam === 'PTE' ? currentQuestion?.typeId : undefined}
                redoLabel={mistakeId ? 'Try again' : 'Redo'}
                onRedo={() => (mistakeId ? retryQuestion() : void goToNextQuestion(currentQuestion ?? undefined))}
                onNext={mistakeId || isLast ? undefined : () => void goToNextQuestion()}
              />
            )}

            <PracticeActionBar
              onNext={mistakeId || isLast ? undefined : () => void goToNextQuestion()}
              onShuffle={mistakeId || questions.length < 2 ? undefined : () => {
                const others = questions.filter(q => q.id !== currentQuestion.id);
                openQuestion(others[Math.floor(Math.random() * others.length)]);
              }}
              disabled={isStarting || submitting}
              actions={
                <>
                  {result && mistakeId ? (
                    <>
                      {resolution.resolved && <span role="status" className="text-xs font-bold text-emerald-300">Mistake resolved</span>}
                      {seeResultButton}
                      {result.attempt?.isCorrect && !resolution.resolved ? (
                        <Button disabled={resolution.saving} onClick={() => void resolution.finish(true)} className={PILL}>Retry saving resolution</Button>
                      ) : (
                        <Button variant="outline" onClick={retryQuestion} className={PILL}>Try again</Button>
                      )}
                    </>
                  ) : result ? (
                    <>
                      {seeResultButton}
                      <Button variant="outline" onClick={() => void goToNextQuestion(currentQuestion ?? undefined)} disabled={isStarting} className={PILL}>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Redo</span>
                      </Button>
                      {isLast && (
                        <>
                          <Button variant="outline" onClick={restartSet} className={PILL}>
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Start over</span>
                          </Button>
                          <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                            <CheckCircle2 className="w-4 h-4" />
                            You have finished every question here
                          </span>
                        </>
                      )}
                    </>
                  ) : speakingUnscored ? (
                    <span className="text-xs font-semibold text-white/85">
                      Scoring for speaking answers is being set up. Record and listen back as
                      often as you like - this costs no sub-test credit.
                    </span>
                  ) : (
                    <>
                      <Button
                        variant="outline"
                        onClick={handleSubmitAnswer}
                        disabled={submitting || !canSubmit}
                        aria-label={submitting ? undefined : grading === 'speech' ? 'Submit recording' : 'Submit Answer'}
                        className={`${PILL} border-primary text-primary hover:bg-primary hover:text-primary-foreground disabled:border-white/25 disabled:bg-white/10 disabled:text-white/60 disabled:opacity-100`}
                      >
                        {submitting ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>{submitStage}</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Submit</span>
                          </>
                        )}
                      </Button>
                      <Button variant="outline" onClick={clearAnswer} disabled={submitting} className={PILL}>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Redo</span>
                      </Button>
                    </>
                  )}
                </>
              }
            />

            {submitting && grading === 'speech' && <ScoringProgress />}

            <MyScore questionIds={[currentQuestion.id]} taskType={activeExam === 'PTE' ? currentQuestion.typeId : undefined} />
          </div>
        </div>
      )}


    </div>
  );
}

/** Starts the task as soon as the question list is out of the way; a skeleton until then. */
// "40 seconds", "2 minutes", "1 min 30 s".
function timeAllowed(seconds: number): string {
  if (seconds < 60) return `${seconds} seconds`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} s` : `${m} ${m === 1 ? 'minute' : 'minutes'}`;
}

function AutoStart({ ready, onStart }: { ready: boolean; onStart: () => void }) {
  const hasFired = useRef(false);
  const start = useRef(onStart);
  start.current = onStart;
  useEffect(() => {
    if (ready && !hasFired.current) {
      hasFired.current = true;
      start.current();
    }
  }, [ready]);
  // Blank while the question list is open; the question itself shows once it starts.
  return <div className="w-full min-h-[calc(100vh-4rem)]" />;
}
