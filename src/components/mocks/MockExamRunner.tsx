import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ConfirmSubmit from '@/components/mocks/ConfirmSubmit';
import MockHeader from '@/components/mocks/MockHeader';
import { Badge } from '@/components/ui/badge';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import MockAnswerInput from '@/components/mocks/MockAnswerInput';
import FrenchProgress from '@/components/mocks/FrenchProgress';
import FrenchQuestion, { isTwoColumn } from '@/components/mocks/FrenchQuestion';
import { MarkedText } from '@/components/practice/OptionContent';
import PromptAudio from '@/components/practice/PromptAudio';
import QuestionFigure from '@/components/practice/QuestionFigure';
import InlineBlankPassage, { passageHasGaps } from '@/components/practice/InlineBlankPassage';
import { AnswerSubmission, Mock, Question, isCdsSchemaExam } from '@/lib/types';
import { choicesAreSpoken, isReadAloudTask, isRepeatSentenceTask, isWordHighlightTask, passageText } from '@/lib/listening';
import { TimedSection } from '@/lib/mockSections';

interface MockExamRunnerProps {
  mock: Mock;
  questions: Question[];
  currentIndex: number;
  currentQuestion: Question | null;
  secondsLeft: number;
  /** The section on the clock, when each has its own. Only its questions are shown. */
  section?: TimedSection | null;
  answers: Record<string, AnswerSubmission>;
  flaggedIds: string[];
  isSubmitting: boolean;
  onAnswer: (question: Question, patch: Partial<AnswerSubmission>) => void;
  onToggleFlag: (questionId: string) => void;
  onGoToIndex: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
  onExit: () => void;
  /** The learner is being asked whether to end the test. */
  leaving?: boolean;
  /** What ending it does to the answers. */
  leaveNote?: string;
  onLeaving?: (leaving: boolean) => void;
  /** A spoken answer is being recorded or saved: the section's end waits for it. */
  onSpeaking?: (speaking: boolean) => void;
}

/** The exam itself: timer bar, the current question, and the palette. */
export default function MockExamRunner({
  mock,
  questions,
  currentIndex,
  currentQuestion,
  secondsLeft,
  section,
  answers,
  flaggedIds,
  isSubmitting,
  onAnswer,
  onToggleFlag,
  onGoToIndex,
  onPrevious,
  onNext,
  onFinish,
  onExit,
  leaving = false,
  leaveNote = 'Your answers will not be saved and you will not get a score.',
  onLeaving,
  onSpeaking,
}: MockExamRunnerProps) {
  const first = section?.start ?? 0;
  const shown = section ? questions.slice(section.start, section.end) : questions;
  const isLastQuestion = currentIndex >= first + shown.length - 1;
  // Ending a section is asked about first: it cannot be opened again.
  const [confirming, setConfirming] = useState(false);
  // Handing in the paper in the middle of a spoken answer would lose it.
  const [speaking, setSpeaking] = useState(false);
  // The TCF and TEF go one way: no going back, no jumping ahead (the user's decision of 2026-12-29).
  const oneWay = mock.exam === 'FRENCH';
  const [leavingBlank, setLeavingBlank] = useState(false);
  const given = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isBlank = !given?.selectedOptions?.length && !given?.textResponse?.trim() && !given?.audio;
  const endsSection = Boolean(section && !section.isLast);
  const end = section ? () => setConfirming(true) : onFinish;
  const endLabel = endsSection ? 'End Section' : 'Finish & Submit';
  const currentSection = currentQuestion
    ? mock.sections.find(s => s.questionIds.includes(currentQuestion.id))
    : undefined;
  const isJapanese = currentQuestion?.exam === 'JLPT';

  // The test and each question start at the top, wherever the last one was scrolled to.
  useEffect(() => { window.scrollTo({ top: 0 }); }, [currentIndex]);

  return (
    <div data-practice-workspace className={`w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-10 ${oneWay ? 'lg:flex lg:min-h-[calc(100dvh-var(--app-header-h))] lg:flex-col' : ''}`}>
      {section && (
        <ConfirmSubmit
          open={confirming}
          onCancel={() => setConfirming(false)}
          onConfirm={onFinish}
          title={endsSection ? `End ${section.name}?` : undefined}
          description={endsSection ? 'You cannot come back to this section. The next one starts right away.' : undefined}
          confirmLabel={endsSection ? 'Yes, end it' : undefined}
        />
      )}
      <ConfirmSubmit
        open={leavingBlank}
        onCancel={() => setLeavingBlank(false)}
        onConfirm={onNext}
        title="Leave this question blank?"
        description="You cannot come back to it."
        confirmLabel="Yes, next"
      />
      <ConfirmSubmit
        open={leaving}
        onCancel={() => onLeaving?.(false)}
        onConfirm={onExit}
        title="End this test?"
        description={leaveNote}
        confirmLabel="Yes, end test"
      />
      {/* The test bar, kept in view at the top. */}
      <MockHeader
        className="-mx-4 -mt-6 sm:-mx-6 lg:top-[var(--app-header-h)] lg:-mx-8"
        code={`${currentIndex - first + 1}`}
        title={mock.title}
        subtitle={`Question ${currentIndex - first + 1} of ${shown.length}${currentSection ? ` • ${mock.exam === 'FRENCH' ? currentSection.skill.replace(/^./, c => c.toUpperCase()) : currentSection.name}` : ''} • ${mock.exam === 'FRENCH' ? (mock.examVersionId.startsWith('tef') ? 'TEF Canada' : 'TCF Canada') : mock.exam.replace('_', '-')}`}
        secondsLeft={secondsLeft}
        answered={{ done: shown.filter(question => answers[question.id]).length, total: shown.length }}
        actions={<>
          <Button variant={oneWay ? 'default' : 'outline'} onClick={() => onLeaving?.(true)} disabled={isSubmitting} aria-label="End test" className="h-9 rounded-full px-4 text-xs font-bold">
            End<span className="hidden sm:inline">&nbsp;test</span>
          </Button>
          {/* On a phone this one is under the question palette. */}
          {!oneWay && (
          <Button onClick={end} disabled={isSubmitting || speaking} className="hidden h-9 rounded-full px-4 text-xs font-bold sm:inline-flex">
            {isSubmitting ? 'Scoring…' : endLabel}
          </Button>
          )}
        </>}
      />

      {!currentQuestion ? (
        <Card className="p-12 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <CardTitle className="text-base">This mock has no questions attached</CardTitle>
          <CardDescription>Nothing to sit yet. Try another exam from the catalog.</CardDescription>
          <Button variant="outline" size="sm" onClick={onExit} className="font-bold text-xs">Back</Button>
        </Card>
      ) : (
        <>
        {oneWay && (
          <FrenchProgress
            mock={mock}
            sectionIndex={mock.sections.findIndex(s => s.id === currentSection?.id)}
            answered={shown.map(question => Boolean(answers[question.id]))}
            current={currentIndex - first}
            tasks={shown.length > 1 && (currentQuestion.skill === 'writing' || currentQuestion.skill === 'speaking') ? shown.map(question => question.typeName.split(' · ').pop()!) : undefined}
          />
        )}
        <div className={oneWay ? `mx-auto w-full lg:flex lg:flex-1 lg:flex-col lg:justify-center ${isTwoColumn(currentQuestion) ? 'max-w-6xl' : 'max-w-3xl'}` : 'grid grid-cols-1 lg:grid-cols-12 gap-6'}>
          <Card className={`p-4 space-y-6 sm:p-6 ${oneWay ? 'overflow-visible' : 'lg:col-span-8'}`}>
            {currentQuestion.exam === 'FRENCH' ? (
              <FrenchQuestion
                question={currentQuestion}
                number={currentIndex - first + 1}
                answer={answers[currentQuestion.id]}
                onChange={patch => onAnswer(currentQuestion, patch)}
                timeUp={secondsLeft <= 5}
                onSpeaking={busy => { setSpeaking(busy); onSpeaking?.(busy); }}
                onSpoken={!isLastQuestion && questions[currentIndex + 1]?.skill === 'speaking' ? onNext : undefined}
              />
            ) : (<>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Badge variant="default">{currentQuestion.typeName}</Badge>
                <span className="text-xs text-muted-foreground capitalize">{currentQuestion.skill}</span>
              </div>
              <Button
                size="sm"
                variant={flaggedIds.includes(currentQuestion.id) ? 'warning' : 'outline'}
                onClick={() => onToggleFlag(currentQuestion.id)}
                className="font-bold text-xs gap-1.5"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{flaggedIds.includes(currentQuestion.id) ? 'Flagged' : 'Flag'}</span>
              </Button>
            </div>

            <div className="space-y-4">
              <h4 className="font-display font-bold text-base text-foreground">{currentQuestion.title}</h4>
              <div
                lang={isJapanese ? 'ja' : undefined}
                className="p-4 rounded-xl bg-background border border-border text-sm text-foreground leading-relaxed whitespace-pre-line"
              >
                {/* CDS and JLPT underline the asked-about word, as the test paper does. */}
                {isCdsSchemaExam(currentQuestion.exam) || isJapanese ? <MarkedText text={choicesAreSpoken(currentQuestion) ? currentQuestion.prompt.split('\n\n')[0] : currentQuestion.prompt} /> : currentQuestion.prompt}
              </div>

              {currentQuestion.contextPassage && !isWordHighlightTask(currentQuestion) && !isRepeatSentenceTask(currentQuestion) && (
                passageHasGaps(currentQuestion.contextPassage) ? (
                  <InlineBlankPassage
                    passage={currentQuestion.contextPassage}
                    blanks={currentQuestion.blanks}
                    responses={answers[currentQuestion.id]?.blankResponses ?? {}}
                    onChange={blankResponses => onAnswer(currentQuestion, { blankResponses })}
                  />
                ) : (
                  <div
                    lang={isJapanese ? 'ja' : undefined}
                    className="p-4 rounded-xl bg-background border border-border text-sm text-foreground leading-relaxed max-h-56 overflow-y-auto"
                  >
                    {isCdsSchemaExam(currentQuestion.exam) || isJapanese
                      ? <span className="whitespace-pre-line"><MarkedText text={passageText(currentQuestion)} /></span>
                      : passageText(currentQuestion)}
                  </div>
                )
              )}

              {currentQuestion.imageUrl && (
                <QuestionFigure src={currentQuestion.imageUrl} alt={currentQuestion.title} />
              )}

              {!isReadAloudTask(currentQuestion) && <PromptAudio
                key={currentQuestion.id}
                questionId={currentQuestion.id}
                audioUrl={currentQuestion.audioUrl}
                audioTranscript={currentQuestion.audioTranscript}
                scriptOnRequest={currentQuestion.scriptOnRequest}
                singlePlay={
                  currentQuestion.exam === 'IELTS' ||
                  ((currentQuestion.exam === 'EPS_TOPIK' || currentQuestion.exam === 'JLPT') && currentQuestion.skill === 'listening')
                }
                // The EPS-TOPIK test plays every item twice.
                repeat={currentQuestion.exam === 'EPS_TOPIK' && currentQuestion.skill === 'listening' ? 2 : 1}
                title={currentQuestion.title}
                allowTranscript={false}
              />}

              <MockAnswerInput
                question={currentQuestion}
                answer={answers[currentQuestion.id]}
                onChange={patch => onAnswer(currentQuestion, patch)}
              />
            </div>
            </>)}

            {/* On a phone the TCF / TEF button stays in reach under a long text. */}
            <div className={`flex justify-between items-center gap-3 border-t border-border pt-4 ${oneWay ? 'max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:-mx-4 max-sm:-mb-4 max-sm:rounded-b-xl max-sm:bg-card max-sm:p-4' : ''}`}>
              {oneWay && <p className="text-xs text-muted-foreground">You cannot come back to a question.</p>}
              {!oneWay && <Button
                variant="outline"
                size="sm"
                disabled={currentIndex === first}
                onClick={onPrevious}
                className="font-bold text-xs"
              >
                Previous
              </Button>}
              <Button
                size="sm"
                disabled={((oneWay || isLastQuestion) && speaking) || (oneWay && isSubmitting)}
                onClick={isLastQuestion ? end : oneWay && isBlank ? () => setLeavingBlank(true) : onNext}
                className={oneWay ? 'ml-auto h-11 shrink-0 gap-2 rounded-full px-6 text-sm font-bold' : 'ml-auto font-bold text-xs'}
              >
                {isLastQuestion ? (oneWay && isSubmitting ? 'Scoring…' : endLabel) : oneWay ? <>Next Question <ArrowRight className="h-4 w-4" /></> : 'Next Question ➔'}
              </Button>
            </div>
          </Card>

          {!oneWay && <Card className="lg:col-span-4 p-5 space-y-4">
            <CardTitle className="text-xs uppercase">Question palette</CardTitle>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-10 lg:grid-cols-4">
              {shown.map((question, position) => {
                const index = first + position;
                const isCurrent = currentIndex === index;
                const isFlagged = flaggedIds.includes(question.id);
                const isAnswered = Boolean(answers[question.id]);

                // Current beats flagged beats answered, so the learner can
                // always see where they are.
                const style = isCurrent
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm scale-105'
                  : isFlagged
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40'
                    : isAnswered
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                      : 'bg-background text-muted-foreground border-border hover:border-primary/40';

                return (
                  <button
                    key={question.id}
                    onClick={() => onGoToIndex(index)}
                    className={`h-9 rounded-xl font-bold text-xs flex items-center justify-center border transition-all ${style}`}
                  >
                    {position + 1}
                  </button>
                );
              })}
            </div>
            <Button onClick={end} disabled={isSubmitting || speaking} className="w-full font-bold text-xs sm:hidden">
              {isSubmitting ? 'Scoring…' : endLabel}
            </Button>
          </Card>}
        </div>
        </>
      )}
    </div>
  );
}
