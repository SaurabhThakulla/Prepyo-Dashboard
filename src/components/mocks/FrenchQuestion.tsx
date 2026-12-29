import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import OptionContent, { hasPictureOptions } from '@/components/practice/OptionContent';
import { usePromptPlayback } from '@/components/pteMock/items/usePromptPlayback';
import FrenchReadingText from '@/components/mocks/FrenchReadingText';
import RecordingStatus from '@/components/mocks/RecordingStatus';
import SpokenAnswer from '@/components/mocks/SpokenAnswer';
import type { AnswerSubmission, Question } from '@/lib/types';

/** The words each writing task asks for (TCF_TEF_PLAN.md §6); TEF sets only a minimum. */
const WORDS: Record<string, { min: number; max: number }> = {
  'tcf-ee-tache1': { min: 60, max: 120 },
  'tcf-ee-tache2': { min: 120, max: 150 },
  'tcf-ee-tache3': { min: 120, max: 180 },
  'tef-ee-section-a': { min: 80, max: Infinity },
  'tef-ee-section-b': { min: 200, max: Infinity },
};

/** French puts a space before ? ! : ; which must not send the mark to a line of its own. */
const keepMarks = (text: string) => text.replace(/ (?=[?!:;])/g, '\u00a0');

/** Time to read the question and the choices before the recording, the same as in the PTE mock. */
const READ_SECONDS = 7;

/** A listening item's recording: it starts by itself and plays once, as in the test and the PTE mock. */
function Recording({ question, onRetry }: { question: Question; onRetry: () => void }) {
  const { phase, countdown } = usePromptPlayback(question, READ_SECONDS);
  if (phase === 'none') return null;
  return (
    // One height for every state, so the page does not jump when the sound starts.
    <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl bg-primary/[0.04] px-4 [&>[role=status]]:py-5">
      <RecordingStatus state={phase} countdown={countdown} />
      {phase === 'waiting' && <p className="-mt-2 pb-5 text-center text-sm text-muted-foreground">Read the question and the choices. It plays once.</p>}
      {phase === 'failed' && (
        <Button variant="outline" onClick={onRetry} className="mb-6 h-10 gap-2 rounded-full px-5 font-bold">
          <RotateCcw className="h-4 w-4" /> Try again
        </Button>
      )}
    </div>
  );
}

interface FrenchQuestionProps {
  question: Question;
  /** The question's number in its section. */
  number: number;
  answer?: AnswerSubmission;
  onChange: (patch: Partial<AnswerSubmission>) => void;
  /** The section's time is nearly up: a spoken answer still running is kept. */
  timeUp?: boolean;
  onSpeaking?: (speaking: boolean) => void;
  onSpoken?: () => void;
}

/** Whether the item is laid out in two columns: the text, recording or task on the left, the answer on the right. */
export const isTwoColumn = (question: Question) => question.skill !== 'reading' || Boolean(question.contextPassage);

/** One TCF or TEF Canada item. */
export default function FrenchQuestion({ question, number, answer, onChange, timeUp, onSpeaking, onSpoken }: FrenchQuestionProps) {
  const [tries, setTries] = useState(0);
  const isTask = question.skill === 'writing' || question.skill === 'speaking';
  const [task, note] = question.prompt.split('\n\n');
  const words = (answer?.textResponse ?? '').trim().split(/\s+/).filter(Boolean).length;
  const range = WORDS[question.typeId] ?? WORDS['tcf-ee-tache2'];
  const wordTone = words === 0 ? 'text-muted-foreground' : words < range.min || words > range.max ? 'text-amber-600' : 'text-emerald-600';

  // TCF speaking task 1 lists the examiner's questions, one to a line.
  const lines = question.contextPassage?.split('\n') ?? [];
  const asked = question.skill === 'speaking' && lines.every(line => line.startsWith('- ')) ? lines : [];

  const passage = asked.length > 0 ? (
    <ol lang="fr" className="list-decimal space-y-3 border-t border-border pl-6 pt-5 text-lg leading-relaxed text-foreground marker:font-semibold marker:text-muted-foreground">
      {asked.map(line => <li key={line} className="pl-1.5">{keepMarks(line.slice(2))}</li>)}
    </ol>
  ) : question.contextPassage && (
    <article lang="fr" className="rounded-xl border border-border bg-[#fbfaf7] px-5 py-4 font-serif text-[15px] leading-7 text-slate-800 shadow-inner dark:bg-slate-900 dark:text-slate-200 whitespace-pre-line">
      {question.contextPassage}
    </article>
  );

  return (
    // Below a computer's width the examiner comes first, so the timer and Finish answer are on screen.
    <div className={isTwoColumn(question) ? 'grid items-start gap-6 lg:grid-cols-2 lg:gap-8' : 'flex flex-col gap-6'}>
      {question.skill === 'reading' && question.contextPassage && (
        <div className="min-w-0 lg:self-center"><FrenchReadingText typeId={question.typeId} text={keepMarks(question.contextPassage)} /></div>
      )}

      {question.imageUrl && <img src={question.imageUrl} alt={question.title} className="mx-auto w-full max-w-sm rounded-xl" />}

      {/* On a computer it runs under the picture and the choices, or takes the picture's place where there is none. */}
      {question.skill === 'listening' && (
        <div className={question.imageUrl ? 'min-w-0 lg:order-last lg:col-span-2' : 'min-w-0 lg:self-center'}>
          <Recording key={`${question.id}-${tries}`} question={question} onRetry={() => setTries(n => n + 1)} />
        </div>
      )}

      <div className={'min-w-0 space-y-5'}>
      {isTask ? (
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">{question.typeName.replace(/^Expression (écrite|orale) · tâche/, 'Task').replace(' · ', ': ')}</h2>
          <p lang="fr" className="mt-2 text-base leading-7 text-foreground">{keepMarks(task)}</p>
          {note && <p lang="fr" className="mt-2 text-sm leading-6 text-muted-foreground">{note}</p>}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {question.skill === 'listening' ? 'Listen to the recording, then choose the correct answer.' : 'Read the text, then choose the correct answer.'}
          </p>
          <p lang="fr" className="text-lg font-semibold leading-relaxed text-foreground">
            <span className="mr-2 text-primary">{number}.</span>{keepMarks(question.prompt)}
          </p>
        </div>
      )}

      {/* The task's own material: the examiner's questions, the topic, the advert or the opinions. */}
      {isTask && passage}
      {isTask && <p className="text-xs text-muted-foreground">Rated by AI when you submit.</p>}

      {question.options && question.options.length > 0 && (
        <div role="radiogroup" aria-label={`Question ${number}`} className={hasPictureOptions(question.options) ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'}>
          {question.options.map((option, i) => {
            const checked = answer?.selectedOptions?.[0] === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => onChange({ selectedOptions: [option.id] })}
                className={`flex w-full items-center gap-4 rounded-2xl border-2 px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${option.imageUrl ? 'max-sm:flex-col max-sm:gap-2 max-sm:px-2' : ''} ${
                  checked
                    ? 'border-primary bg-primary/[0.07]'
                    : 'border-border bg-card hover:border-primary/40 hover:bg-primary/[0.03]'
                }`}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                  checked ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'
                }`}>
                  {String.fromCharCode(65 + i)}
                </span>
                {option.imageUrl ? (
                  <OptionContent option={option} index={i} label={`Dessin ${option.id}`} />
                ) : (
                  // A statement that is only heard (TCF pictures) has just its letter, shown in the circle.
                  option.text !== option.id && <span lang="fr" className="text-[15px] leading-snug text-foreground">{keepMarks(option.text)}</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      </div>

      {question.skill === 'writing' && (
        <div className="min-w-0 space-y-2">
          <Textarea
            rows={16}
            value={answer?.textResponse ?? ''}
            onChange={event => onChange({ textResponse: event.target.value })}
            placeholder="Write your answer in French…"
            lang="fr"
            spellCheck={false}
            aria-label="Your answer"
            className="rounded-xl text-[15px] leading-7"
          />
          <div className="flex items-center justify-between text-xs">
            <span className={`font-bold tabular-nums ${wordTone}`}>{words} words</span>
            <span className="text-muted-foreground">Aim for {range.max === Infinity ? `at least ${range.min}` : `${range.min}–${range.max}`} words</span>
          </div>
        </div>
      )}

      {question.skill === 'speaking' && (
        <div className="min-w-0 max-lg:order-first lg:sticky lg:top-36">
        <SpokenAnswer
          key={question.id}
          audioUrl={question.audioUrl}
          prepSeconds={question.prepTimeSeconds ?? 0}
          maxSeconds={question.timeLimitSeconds || 210}
          recorded={answer?.audio}
          onRecorded={audio => onChange({ audio })}
          timeUp={timeUp}
          onBusy={onSpeaking}
          onDone={onSpoken}
        />
        </div>
      )}
    </div>
  );
}
