import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, ApiError, errorMessage } from '@/lib/api';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/toast';
import { AnswerSubmission, FRENCH_LEVEL_CHECK_ID, Mock, MockAttempt, MockSubmitOutcome, Question, isCdsSchemaExam } from '@/lib/types';
import { PaperState, timedSection, timedSections } from '@/lib/mockSections';
import { cdsApi } from '@/cds/cdsApi';
import { cdsKeys, cdsMockAttempt, cdsQuestion } from '@/cds/cdsShared';

/**
 * Everything involved in actually sitting a mock exam: the questions, the
 * countdown, the learner's answers, and submitting for a score.
 *
 * This lives in a hook rather than in the page because the page was carrying
 * thirteen pieces of state at once, and only three of them were about showing
 * the catalog. Now the page decides *which screen to show* and this decides
 * *what happens during an exam*.
 *
 * The exam is "not running" whenever `activeMock` is null.
 *
 * `institute` sits an Institute Mock's paper instead (see startPaper): its
 * answers are saved as they are given, and the result waits for the teacher.
 */
export function useMockExam(onAttemptFinished: (attempt: MockAttempt) => void, institute?: { id: string; onSubmitted: () => void }) {
  const { refreshUser, setActiveTestSession } = useApp();
  const toast = useToast();
  const queryClient = useQueryClient();
  // A CDS paper is sat through the CDS backend: its attempt is opened on start.
  const cdsAttemptId = useRef<string | null>(null);

  const [activeMock, setActiveMock] = useState<Mock | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  // JLPT: each section has its own time and is not returned to.
  const [sectionIndex, setSectionIndex] = useState(0);
  const earlierSeconds = useRef(0);
  const expiredSection = useRef<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerSubmission>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startingMockId, setStartingMockId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<MockSubmitOutcome | null>(null);
  // The learner asked to leave the mock, and is being asked whether to end it.
  const [leaving, setLeaving] = useState(false);

  const exit = useCallback(() => {
    setLeaving(false);
    setActiveMock(null);
    setQuestions([]);
    setOutcome(null);
    setAnswers({});
    setFlaggedIds([]);
  }, []);

  useEffect(() => {
    if (activeMock && !outcome) {
      setActiveTestSession?.({
        isActive: true,
        title: activeMock.title || `${activeMock.exam} Mock Exam`,
        skill: activeMock.sections?.[0]?.skill,
        locked: true,
        onLeaveAttempt: () => setLeaving(true),
        onStop: () => {
          exit();
        },
      });
    } else {
      setActiveTestSession?.(null);
    }
    return () => {
      setActiveTestSession?.(null);
    };
  }, [activeMock, outcome, setActiveTestSession, exit]);

  const currentQuestion = questions[currentIndex] ?? null;
  const section = activeMock ? timedSection(activeMock, sectionIndex) : null;
  const paperMinutes = section?.durationMinutes ?? activeMock?.totalDurationMinutes ?? 0;
  const firstIndex = section?.start ?? 0;
  const lastIndex = (section?.end ?? questions.length) - 1;

  const finish = useCallback(async () => {
    if (!activeMock || isSubmitting) return;
    setIsSubmitting(true);

    try {
      if (institute) {
        await api.post(`/institute-mocks/${institute.id}/paper/submit`, { answers: Object.values(answers), section: sectionIndex, secondsLeft });
        institute.onSubmitted();
        return;
      }
      const elapsed = earlierSeconds.current + paperMinutes * 60 - secondsLeft;
      if (isCdsSchemaExam(activeMock.exam) && cdsAttemptId.current) {
        const chosen = Object.values(answers).filter(answer => answer.selectedOptions?.[0]);
        const { attempt, score } = await cdsApi.submitAttempt(cdsAttemptId.current, {
          answers: Object.fromEntries(chosen.map(answer => [answer.questionId, answer.selectedOptions![0]])),
          timeSpentSeconds: Math.max(0, elapsed),
        });
        const finished = { ...cdsMockAttempt(attempt), totalQuestions: score.totalQuestions };
        setOutcome({ attempt: finished, xpAwarded: 0, scoredQuestions: score.totalQuestions, ungradedQuestions: 0, scoreConfidence: '' });
        onAttemptFinished(finished);
        void queryClient.invalidateQueries({ queryKey: ['cds'] });
        return;
      }
      // The French level check rates its spoken answer from the recording, sent apart from the answers.
      const spoken = Object.values(answers).find(answer => answer.audio);
      const result = activeMock.id === FRENCH_LEVEL_CHECK_ID
        ? await api.post<MockSubmitOutcome>('/french/level-check/submit', {
          answers: Object.values(answers).map(({ audio: _audio, ...answer }) => answer),
          durationSeconds: Math.max(0, elapsed),
          speaking: spoken?.audio && { questionId: spoken.questionId, audio: spoken.audio.base64, format: spoken.audio.format, durationSeconds: spoken.audio.durationSeconds },
        })
        : activeMock.exam === 'FRENCH'
          // TCF / TEF mocks: every speaking task's recording, rated with the writing on submit.
          ? await api.post<MockSubmitOutcome>(`/french/mocks/${activeMock.id}/submit`, {
            answers: Object.values(answers).map(({ audio: _audio, ...answer }) => answer),
            durationSeconds: Math.max(0, elapsed),
            speaking: Object.values(answers).filter(answer => answer.audio).map(({ questionId, audio }) => (
              { questionId, audio: audio!.base64, format: audio!.format, durationSeconds: audio!.durationSeconds })),
          })
          : await api.post<MockSubmitOutcome>(`/mocks/${activeMock.id}/submit`, {
          answers: Object.values(answers),
          durationSeconds: Math.max(0, elapsed),
        });
      setOutcome(result);
      onAttemptFinished(result.attempt);
      await refreshUser();
    } catch (err) {
      if (err instanceof ApiError && err.isLimitReached) {
        toast.warning('Mock limit reached', errorMessage(err));
      } else {
        toast.error('Could not submit your mock', errorMessage(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [activeMock, isSubmitting, secondsLeft, sectionIndex, paperMinutes, answers, refreshUser, toast, onAttemptFinished, queryClient, institute]);

  /** Ends the section: on to the next one, or submits after the last. */
  const endSection = useCallback(() => {
    const next = activeMock ? timedSection(activeMock, sectionIndex + 1) : null;
    if (!next) {
      void finish();
      return;
    }
    earlierSeconds.current += paperMinutes * 60 - secondsLeft;
    setSectionIndex(sectionIndex + 1);
    setCurrentIndex(next.start);
    setSecondsLeft(next.durationMinutes * 60);
  }, [activeMock, sectionIndex, paperMinutes, secondsLeft, finish]);

  // Exam countdown. Submitting on zero mirrors a real timed test.
  useEffect(() => {
    if (!activeMock || outcome || secondsLeft <= 0) return;

    const interval = setInterval(() => setSecondsLeft(prev => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(interval);
  }, [activeMock, outcome, secondsLeft]);

  // A spoken answer still being saved is waited for: ending the section would lose it.
  // Once for each section: a submit that fails is retried by the learner.
  useEffect(() => {
    if (!activeMock || outcome || secondsLeft > 0 || speaking || expiredSection.current === sectionIndex) return;
    expiredSection.current = sectionIndex;
    endSection();
  }, [activeMock, outcome, secondsLeft, speaking, sectionIndex, endSection]);

  const start = useCallback(
    async (mock: Mock) => {
      setStartingMockId(mock.id);
      try {
        if (isCdsSchemaExam(mock.exam)) {
          // A fresh attempt on the CDS backend each time.
          const { attempt, questions: paper } = await cdsApi.startAttempt(mock.id);
          cdsAttemptId.current = attempt.id;
          const type = mock.sections[0]?.name === 'Elementary Mathematics' ? 'maths' : undefined;
          setActiveMock(mock);
          setQuestions(paper.map(question => cdsQuestion(question, type)));
        } else {
          // Fetch the mock's real questions rather than improvising a prompt.
          const data = await api.get<{ mock: Mock; questions: Question[] }>(`/mocks/${mock.id}`);
          setActiveMock(data.mock);
          setQuestions(data.questions ?? []);
        }
        setLeaving(false);
        setCurrentIndex(0);
        setSectionIndex(0);
        earlierSeconds.current = 0;
        expiredSection.current = null;
        setSecondsLeft((timedSections(mock)[0]?.durationMinutes ?? mock.totalDurationMinutes) * 60);
        setAnswers({});
        setFlaggedIds([]);
        setOutcome(null);
      } catch (err) {
        if (err instanceof ApiError && err.isLimitReached) toast.warning('Mock limit reached', errorMessage(err));
        else toast.error('Could not start that mock', errorMessage(err));
      } finally {
        setStartingMockId(null);
      }
    },
    [toast],
  );

  /** Opens an Institute Mock's paper at the section and time given. */
  const startPaper = useCallback((mock: Mock, paper: Question[], state: Omit<PaperState, 'savedAt'>) => {
    setActiveMock(mock);
    setQuestions(paper);
    setSectionIndex(state.section);
    setCurrentIndex(timedSection(mock, state.section)?.start ?? 0);
    earlierSeconds.current = 0;
    expiredSection.current = null;
    setSecondsLeft(state.secondsLeft);
    setAnswers(Object.fromEntries(state.answers.map(answer => [answer.questionId, answer])));
    setFlaggedIds([]);
    setOutcome(null);
  }, []);

  // Saved a moment after each answer, and at once when a section begins.
  const latest = useRef({ answers, sectionIndex, secondsLeft });
  latest.current = { answers, sectionIndex, secondsLeft };
  const savedSection = useRef<number | null>(null);
  const instituteId = institute?.id;
  useEffect(() => {
    if (!instituteId || !activeMock) return;
    const wait = savedSection.current === sectionIndex ? 1500 : 0;
    savedSection.current = sectionIndex;
    const timer = setTimeout(() => {
      const now = latest.current;
      // A save that fails is made up by the next one, or by the submit.
      api
        .put(`/institute-mocks/${instituteId}/paper`, { answers: Object.values(now.answers), section: now.sectionIndex, secondsLeft: now.secondsLeft })
        .catch(() => {});
    }, wait);
    return () => clearTimeout(timer);
  }, [instituteId, activeMock, answers, sectionIndex]);

  /** Merge a partial answer into whatever the learner has already given. */
  const answerQuestion = useCallback((question: Question, patch: Partial<AnswerSubmission>) => {
    setAnswers(prev => ({
      ...prev,
      [question.id]: { ...prev[question.id], questionId: question.id, ...patch },
    }));
  }, []);

  const toggleFlag = useCallback((questionId: string) => {
    setFlaggedIds(prev =>
      prev.includes(questionId) ? prev.filter(id => id !== questionId) : [...prev, questionId],
    );
  }, []);

  const goToNext = useCallback(() => {
    setCurrentIndex(prev => (prev < lastIndex ? prev + 1 : prev));
  }, [lastIndex]);

  const goToPrevious = useCallback(() => {
    setCurrentIndex(prev => Math.max(firstIndex, prev - 1));
  }, [firstIndex]);

  return {
    // State
    activeMock,
    questions,
    currentIndex,
    currentQuestion,
    secondsLeft,
    section,
    answers,
    flaggedIds,
    isSubmitting,
    startingMockId,
    outcome,
    leaving,
    // Actions
    setLeaving,
    start,
    startPaper,
    endSection,
    exit,
    answerQuestion,
    toggleFlag,
    goToNext,
    goToPrevious,
    goToIndex: setCurrentIndex,
    setSpeaking,
  };
}
