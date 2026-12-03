import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, dialogBand } from '@/components/ui/dialog';
import QuestionFigure from '@/components/practice/QuestionFigure';
import { GAP } from '@/lib/listeningTypes';
import { marksOf, partsOf } from '@/lib/hooks/useReading';
import { READING_TYPES } from '@/lib/readingTypes';
import { AnswerSubmission, PracticeAttempt, Question } from '@/lib/types';
import { onExamScale } from '@/components/practice/ResultParts';

export interface MarkedAnswer {
  attempt: PracticeAttempt;
  review: Question;
}

/** An answer as printed: TRUE as "True", NOT_GIVEN as "Not given"; letters and words as they are. */
const pretty = (value: string) =>
  /^[A-Z_]{2,}$/.test(value) ? value.replace(/_/g, ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase()) : value;

const given = (answer?: AnswerSubmission) =>
  answer?.selectedOptions?.length ? answer.selectedOptions.map(pretty).join(', ') : (answer?.textResponse ?? '').trim();

/**
 * Multiple choice (A, B, C with worded options) is shown as its list of options; every other
 * task (True/False/Not Given, matching, maps, diagrams, gaps) as one line: yours, then the key.
 */
const isChoiceList = (question: Question, typeId: string) =>
  /mcq/.test(typeId) && (question.options ?? []).some(option => option.text.trim() && option.text.trim() !== option.id);

/**
 * A part's marks, as the server scores them: a mark a gap, a box pair or a letter
 * asked for; a question with no answer counts as wrong. Live and history both use it.
 */
export function partMarks(questions: Question[], marked: Record<string, { attempt: PracticeAttempt; review?: Question }>) {
  const total = questions.reduce((sum, q) => sum + partsOf(q, marked[q.id]?.review), 0);
  const correct = questions.reduce((sum, q) => sum + (marked[q.id] ? marksOf(q, marked[q.id].attempt, marked[q.id].review) : 0), 0);
  // PTE and IELTS show the exam's own scale (/90, /9), as a single item's result does. The attempt
  // records the exam it was sat under: a shared passage's question may be set by both.
  const exam = questions.map(q => marked[q.id]?.attempt.exam).find(Boolean) ?? questions[0]?.exam;
  const scaled = onExamScale(exam, total ? correct / total : 0);
  return { correct, total, scaled };
}

/** A set of questions in the result: a listening group, or a reading set (its first number is where it starts). */
export interface ResultGroup {
  id: string;
  heading?: string;
  imageUrl?: string;
  typeId: string;
  firstNumber: number;
  questions: Question[];
}

/**
 * The marked part or passage, in a pop-up: the score on a gauge, every question's
 * number coloured right or wrong (a set ringed while its answers are shown), and the
 * learner's answers to that set beside the key, as the test's review shows them.
 * Used by Listening part practice and Reading passage practice.
 */
export default function ListeningPartResult({ open, onOpenChange, title, groups, answers, marked }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  groups: ResultGroup[];
  answers: Record<string, AnswerSubmission>;
  marked: Record<string, MarkedAnswer>;
}) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (open) setShown(0);
  }, [open]);

  const questions = groups.flatMap(group => group.questions);
  const right = (question: Question) => Boolean(marked[question.id]?.attempt.isCorrect);
  const partly = (question: Question) => !right(question) && (marked[question.id]?.attempt.score ?? 0) > 0;
  // Marks, not questions: a gap-fill is a mark per gap, as the server scores it.
  const { correct, total, scaled } = partMarks(questions, marked);
  const group = groups[Math.min(shown, groups.length - 1)];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent band className="max-h-[90vh] max-w-5xl gap-4 overflow-y-auto">
        <div className={dialogBand}>
          <DialogTitle className="text-base font-semibold">{title}</DialogTitle>
          <DialogDescription className="text-xs">Unanswered questions count as wrong. Anything you got wrong stays in your Mistake Bank.</DialogDescription>
        </div>

        <div className="grid gap-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
          <section className="rounded-2xl border border-border text-center">
            <h3 className="border-b border-border py-2 text-xs font-semibold text-muted-foreground">Score</h3>
            <Gauge correct={correct} total={total} scaled={scaled} />
          </section>
          <section className="rounded-2xl border border-border">
            <h3 className="border-b border-border py-2 text-center text-xs font-semibold text-muted-foreground">Your score</h3>
            <div className="flex flex-wrap items-center justify-center gap-2 p-4">
              {groups.map((g, index) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setShown(index)}
                  aria-label={`Show answers to questions ${g.firstNumber}–${g.firstNumber + g.questions.length - 1}`}
                  aria-pressed={index === shown}
                  className={`flex items-center gap-1.5 rounded-full p-1 transition-shadow ${index === shown ? 'ring-2 ring-primary' : 'hover:ring-1 hover:ring-border'}`}
                >
                  {g.questions.map((question, i) => (
                    <span
                      key={question.id}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold tabular-nums ${
                        right(question)
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200'
                          : partly(question)
                          ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200'
                          : 'border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200'
                      }`}
                    >
                      {g.firstNumber + i}
                    </span>
                  ))}
                </button>
              ))}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-border">
          <h3 className="border-b border-border py-2 text-center text-xs font-semibold text-muted-foreground">Your answers</h3>
          <div className="space-y-4 p-4">
            {group.heading && <h4 className="text-base font-bold text-foreground">{group.heading}</h4>}
            {group.imageUrl && <QuestionFigure src={group.imageUrl} alt={group.heading || 'Map'} />}
            {group.questions.map((question, i) => (
              <AnswerReview
                key={question.id}
                number={group.firstNumber + i}
                question={question}
                typeId={group.typeId}
                answer={answers[question.id]}
                result={marked[question.id]}
              />
            ))}
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}

/** A half-circle filled to the share of right answers. */
function Gauge({ correct, total, scaled }: { correct: number; total: number; scaled: { score: number; max: number } | null }) {
  const share = total ? Math.round((correct / total) * 100) : 0;
  const tone = share >= 70 ? 'stroke-emerald-500' : share >= 40 ? 'stroke-amber-500' : 'stroke-rose-500';
  return (
    <div className="px-4 pb-3 pt-2">
      <svg viewBox="0 0 100 56" className="mx-auto w-28" aria-hidden>
        <path d="M10 50 A40 40 0 0 1 90 50" fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-muted" />
        {correct > 0 && (
          <path d="M10 50 A40 40 0 0 1 90 50" fill="none" strokeWidth="10" strokeLinecap="round" pathLength={100} strokeDasharray={`${share} 100`} className={tone} />
        )}
      </svg>
      <p className="-mt-5 text-2xl font-bold tabular-nums text-foreground">{scaled ? scaled.score : correct}</p>
      <p className="text-sm text-muted-foreground">out of {scaled ? scaled.max : total}</p>
      {scaled && <p className="mt-1 text-xs text-muted-foreground">{correct} of {total} marks</p>}
    </div>
  );
}

function AnswerReview({ number, question, typeId, answer, result }: {
  number: number;
  question: Question;
  typeId: string;
  answer?: AnswerSubmission;
  result?: MarkedAnswer;
}) {
  const key = result?.review.correctAnswers ?? [];
  const yours = given(answer);
  const prompt = question.prompt.replace(GAP, '______');

  if (question.blanks?.length) {
    return <BlanksReview number={number} question={question} answer={answer} result={result} />;
  }

  if (typeId === READING_TYPES.reorderParagraphs) {
    return <ReorderReview number={number} options={question.options ?? []} yours={answer?.selectedOptions ?? []} correct={key} />;
  }

  if (isChoiceList(question, typeId)) {
    const chosen = answer?.selectedOptions ?? [];
    return (
      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-foreground sm:text-base">
          <span className="tabular-nums">{number}.</span> {prompt}
          {!yours && <span className="ml-2 text-xs font-medium text-rose-600">Not answered</span>}
        </p>
        <ul className="space-y-1">
          {(question.options ?? []).map(option => {
            const isKey = key.includes(option.id);
            const isChosen = chosen.includes(option.id);
            return (
              <li
                key={option.id}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                  isKey ? 'bg-emerald-50 dark:bg-emerald-500/15' : isChosen ? 'bg-rose-50 dark:bg-rose-500/15' : ''
                }`}
              >
                <span
                  aria-hidden
                  className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 ${
                    isChosen ? (isKey ? 'border-emerald-600 bg-emerald-600' : 'border-rose-600 bg-rose-600') : 'border-muted-foreground/50'
                  }`}
                />
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isKey ? 'border border-emerald-600 text-emerald-700 dark:text-emerald-300' : isChosen ? 'border border-rose-600 text-rose-700 dark:text-rose-300' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {option.id}
                </span>
                <span className="text-foreground">{option.text}</span>
                {isChosen && <span className="sr-only">{isKey ? '(your answer, correct)' : '(your answer, wrong)'}</span>}
                {isKey && !isChosen && <span className="sr-only">(correct answer)</span>}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  // A map's letter, a matching letter or a typed gap: the learner's answer and, when wrong, the key.
  const isRight = Boolean(result?.attempt.isCorrect);
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-foreground sm:text-base">
      <span>
        <span className="font-semibold tabular-nums">{number}.</span> {prompt}
      </span>
      {yours ? (
        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-semibold ${isRight ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200'}`}>
          {isRight ? <CheckCircle2 className="h-4 w-4" aria-label="Correct" /> : <XCircle className="h-4 w-4" aria-label="Wrong" />}
          {yours}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-sm font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-200">
          <XCircle className="h-4 w-4" aria-hidden /> Not answered
        </span>
      )}
      {!isRight && key.length > 0 && (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-sm font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4" aria-label="Correct answer" />
          {key.map(pretty).join(' / ')}
        </span>
      )}
    </p>
  );
}

/** A gap-fill (PTE's fill in the blanks): each gap's answer, right or wrong, and the key where it is wrong. */
function BlanksReview({ number, question, answer, result }: {
  number: number;
  question: Question;
  answer?: AnswerSubmission;
  result?: MarkedAnswer;
}) {
  const keys = result?.review.blanks ?? question.blanks ?? [];
  const filled = answer?.blankResponses ?? {};
  const right = keys.filter(blank => accepts(blank, filled[blank.id])).length;
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-foreground sm:text-base">
        <span className="tabular-nums">{number}.</span> {right} of {keys.length} blanks right
      </p>
      <ol className="flex flex-wrap gap-2">
        {keys.map((blank, i) => {
          const yours = (filled[blank.id] ?? '').trim();
          const ok = accepts(blank, yours);
          return (
            <li key={blank.id} className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-border px-2 py-1 text-sm">
              <span className="text-xs font-bold tabular-nums text-muted-foreground">{i + 1}</span>
              <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold ${ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200'}`}>
                {ok ? <CheckCircle2 className="h-3.5 w-3.5" aria-label="Correct" /> : <XCircle className="h-3.5 w-3.5" aria-label="Wrong" />}
                {yours || 'Not answered'}
              </span>
              {!ok && blank.correctAnswer && (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-label="Correct answer" />
                  {blank.correctAnswer}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Mirrors scoring.blankAccepts: words compared without case or surrounding punctuation. */
const words = (s?: string) => (s ?? '').toLowerCase().replace(/[^\p{L}\p{N}\s']+/gu, ' ').trim().split(/\s+/).join(' ');
const accepts = (blank: NonNullable<Question['blanks']>[number], given?: string) =>
  Boolean(words(given)) && [blank.correctAnswer, ...(blank.acceptedAnswers ?? [])].some(key => key && words(key) === words(given));

const BOX = 40; // px, one lettered box
const GAP_PX = 10; // px between boxes

/**
 * Re-order Paragraphs: the correct sequence beside the learner's, in the box
 * letters the practice screen used (where each box was dealt, never the ids,
 * which follow the answer). A line spans each adjacent pair of the learner's,
 * green where the pair is right, red where it is not; lines alternate above and
 * below so neighbouring pairs never overlap.
 */
export function ReorderReview({ number, options, yours, correct }: {
  /** The question number, when it is one of several. */
  number?: number;
  options: NonNullable<Question['options']>;
  yours: string[];
  correct: string[];
}) {
  const dealt = options.map(option => option.id);
  const letter = (id: string) => (dealt.includes(id) ? String.fromCharCode(65 + dealt.indexOf(id)) : id);
  const pairRight = (i: number) => {
    const at = correct.indexOf(yours[i]);
    return at !== -1 && correct[at + 1] === yours[i + 1];
  };
  const row = (ids: string[], boxClass: string, pairs: boolean) => (
    <div className="relative flex py-3" style={{ gap: GAP_PX }}>
      {ids.map(id => (
        <span key={id} className={`inline-flex shrink-0 items-center justify-center rounded-md text-sm font-semibold ${boxClass}`} style={{ width: BOX, height: BOX }}>
          {letter(id)}
        </span>
      ))}
      {pairs && ids.slice(1).map((_, i) => (
        <span
          key={i}
          aria-hidden
          className={`absolute h-0.5 rounded-full ${pairRight(i) ? 'bg-emerald-500' : 'bg-rose-500'}`}
          style={{ left: i * (BOX + GAP_PX), width: 2 * BOX + GAP_PX, ...(i % 2 === 0 ? { top: 4 } : { bottom: 4 }) }}
        />
      ))}
    </div>
  );
  const rightPairs = yours.slice(1).filter((_, i) => pairRight(i)).length;

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-foreground sm:text-base">
        {number !== undefined && <><span className="tabular-nums">{number}.</span>{' '}</>}
        {yours.length > 0
          ? `${rightPairs} of ${Math.max(correct.length - 1, 1)} pairs in the right order`
          : 'Not answered'}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {([['Correct answer', correct, true], ['Your response', yours, false]] as const).map(([title, ids, isKey]) => (
          <section key={title} className="overflow-hidden rounded-xl border border-border">
            <h5 className="bg-primary py-2 text-center text-xs font-semibold text-primary-foreground">{title}</h5>
            <div className="flex justify-center overflow-x-auto px-3 py-4">
              {ids.length > 0
                ? row([...ids], isKey ? 'bg-emerald-600 text-white' : 'border border-primary/60 text-primary', !isKey)
                : <p className="py-3 text-sm text-muted-foreground">No boxes placed.</p>}
            </div>
            {!isKey && <p className="sr-only">{yours.map(letter).join(', ')}</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
