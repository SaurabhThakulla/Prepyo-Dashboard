import { useEffect, useMemo, useRef } from 'react';
import MockExamRunner from '@/components/mocks/MockExamRunner';
import { useMockExam } from '@/lib/hooks/useMockExam';
import { PaperState, resumeAt, timedSections } from '@/lib/mockSections';
import { Mock, Question } from '@/lib/types';

/** A JLPT or EPS-TOPIK Institute Mock's paper, as the server opens it. */
export interface StudentPaper {
  mock: Mock;
  questions: Question[];
  state: PaperState | null;
  now: string;
  deadline: string;
}

const none = () => {};

/** Sits the paper in the shared mock runner; it is saved as it goes and marked on the server. */
export default function SetPaperRunner({ id, paper, onDone, onLeave }: { id: string; paper: StudentPaper; onDone: () => void; onLeave: () => void }) {
  const exam = useMockExam(none, useMemo(() => ({ id, onSubmitted: onDone }), [id, onDone]));
  const { startPaper } = exam;
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    const first = timedSections(paper.mock)[0];
    const state: PaperState = paper.state ?? { answers: [], section: 0, secondsLeft: first.durationMinutes * 60, savedAt: paper.now };
    const away = (Date.parse(paper.now) - Date.parse(state.savedAt ?? paper.now)) / 1000;
    startPaper(paper.mock, paper.questions, { answers: state.answers ?? [], ...resumeAt(paper.mock, state, away) });
  }, [paper, startPaper]);

  // Ending the test in the runner leaves this page.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (exam.activeMock) wasOpen.current = true;
    else if (wasOpen.current) onLeave();
  }, [exam.activeMock, onLeave]);

  if (!exam.activeMock) return null;
  return (
    <MockExamRunner
      mock={exam.activeMock}
      questions={exam.questions}
      currentIndex={exam.currentIndex}
      currentQuestion={exam.currentQuestion}
      secondsLeft={exam.secondsLeft}
      section={exam.section}
      answers={exam.answers}
      flaggedIds={exam.flaggedIds}
      isSubmitting={exam.isSubmitting}
      onAnswer={exam.answerQuestion}
      onToggleFlag={exam.toggleFlag}
      onGoToIndex={exam.goToIndex}
      onPrevious={exam.goToPrevious}
      onNext={exam.goToNext}
      onFinish={exam.endSection}
      onExit={exam.exit}
      leaving={exam.leaving}
      onLeaving={exam.setLeaving}
      leaveNote="Your answers are saved and you can come back, but the clock keeps running."
    />
  );
}
