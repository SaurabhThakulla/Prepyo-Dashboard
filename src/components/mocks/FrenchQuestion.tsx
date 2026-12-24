import React from 'react';
import { BookOpen, Flag, Headphones, Mic, PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import OptionContent, { hasPictureOptions } from '@/components/practice/OptionContent';
import PromptAudio from '@/components/practice/PromptAudio';
import SpokenAnswer from '@/components/mocks/SpokenAnswer';
import type { AnswerSubmission, Question, SkillType } from '@/lib/types';

const SKILL: Record<SkillType, { en: string; icon: typeof BookOpen }> = {
  reading: { en: 'Reading', icon: BookOpen },
  listening: { en: 'Listening', icon: Headphones },
  writing: { en: 'Writing', icon: PenLine },
  speaking: { en: 'Speaking', icon: Mic },
};

/** The words each writing task asks for (TCF_TEF_PLAN.md §6); TEF sets only a minimum. */
const WORDS: Record<string, { min: number; max: number }> = {
  'tcf-ee-tache1': { min: 60, max: 120 },
  'tcf-ee-tache2': { min: 120, max: 150 },
  'tcf-ee-tache3': { min: 120, max: 180 },
  'tef-ee-section-a': { min: 80, max: Infinity },
  'tef-ee-section-b': { min: 200, max: Infinity },
};

interface FrenchQuestionProps {
  question: Question;
  /** The question's number on the paper: reading 1-10, listening 11-16. */
  number: number;
  answer?: AnswerSubmission;
  onChange: (patch: Partial<AnswerSubmission>) => void;
  flagged: boolean;
  onToggleFlag: () => void;
  /** The section's time is nearly up: a spoken answer still running is kept. */
  timeUp?: boolean;
  onSpeaking?: (speaking: boolean) => void;
  onSpoken?: () => void;
}

/** One TCF Canada item, laid out as the paper prints it. */
export default function FrenchQuestion({ question, number, answer, onChange, flagged, onToggleFlag, timeUp, onSpeaking, onSpoken }: FrenchQuestionProps) {
  const skill = SKILL[question.skill];
  const Icon = skill.icon;
  const isTask = question.skill === 'writing' || question.skill === 'speaking';
  const [task, note] = question.prompt.split('\n\n');
  const words = (answer?.textResponse ?? '').trim().split(/\s+/).filter(Boolean).length;
  const range = WORDS[question.typeId] ?? WORDS['tcf-ee-tache2'];
  const wordTone = words === 0 ? 'text-muted-foreground' : words < range.min || words > range.max ? 'text-amber-600' : 'text-emerald-600';

  const passage = question.contextPassage && (
    <article lang="fr" className="rounded-xl border border-border bg-[#fbfaf7] px-5 py-4 font-serif text-[15px] leading-7 text-slate-800 shadow-inner dark:bg-slate-900 dark:text-slate-200 whitespace-pre-line">
      {question.contextPassage}
    </article>
  );

  return (
    // On a phone the examiner comes first, so the timer and Finish answer are on screen.
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">{skill.en}</p>
            <p className="text-xs text-muted-foreground">{isTask ? question.typeName.replace(/^Expression (écrite|orale) · tâche/, 'Task') : `Question ${number}`}</p>
          </div>
        </div>
        <Button size="sm" variant={flagged ? 'warning' : 'outline'} onClick={onToggleFlag} className="h-8 gap-1.5 rounded-full text-xs font-bold">
          <Flag className="h-3.5 w-3.5" /> {flagged ? 'Flagged' : 'Flag'}
        </Button>
      </div>

      {question.skill === 'reading' && passage}

      {question.imageUrl && <img src={question.imageUrl} alt={question.title} className="mx-auto w-full max-w-sm rounded-xl" />}

      {question.skill === 'listening' && (
        <div className="space-y-2">
          <PromptAudio
            key={question.id}
            questionId={question.id}
            lang="fr"
            audioUrl={question.audioUrl}
            audioTranscript={question.audioTranscript}
            title={`Recording ${number}`}
            singlePlay
            fixedSpeed
            allowTranscript={false}
          />
          <p className="text-xs text-muted-foreground">
            As in the test, the recording plays <span className="font-semibold text-foreground">once</span>. Read the question and the choices first.
          </p>
        </div>
      )}

      {isTask ? (
        <div className="rounded-xl border-l-4 border-primary bg-primary/[0.04] px-5 py-4">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">Instructions</p>
          <p lang="fr" className="text-[15px] leading-7 text-foreground">{task}</p>
          {note && <p lang="fr" className="mt-2 text-sm text-muted-foreground">{note}</p>}
        </div>
      ) : (
        <p lang="fr" className="text-base font-semibold leading-relaxed text-foreground">
          <span className="mr-2 text-primary">{number}.</span>{question.prompt}
        </p>
      )}

      {/* The task's own material: the examiner's questions, the topic, the advert or the opinions. */}
      {isTask && passage}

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
                className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors ${option.imageUrl ? 'max-sm:flex-col max-sm:gap-2 max-sm:px-2' : ''} ${
                  checked
                    ? 'border-primary bg-primary/[0.07] ring-1 ring-primary'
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
                  option.text !== option.id && <span lang="fr" className="text-[15px] leading-snug text-foreground">{option.text}</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {question.skill === 'writing' && (
        <div className="space-y-2">
          <Textarea
            rows={12}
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
            <span className="text-muted-foreground">Aim for {range.max === Infinity ? `at least ${range.min}` : `${range.min}–${range.max}`} words · rated by AI when you submit</span>
          </div>
        </div>
      )}

      {question.skill === 'speaking' && (
        <div className="max-sm:order-first">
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
