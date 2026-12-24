import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, CircleSlash, Lightbulb, Loader2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import ConversationPassage, { conversationTurns } from '@/components/practice/ConversationPassage';
import KoreanHelp from '@/components/practice/KoreanHelp';
import OptionContent, { hasPictureOptions, MarkedText } from '@/components/practice/OptionContent';
import PromptAudio from '@/components/practice/PromptAudio';
import QuestionFigure from '@/components/practice/QuestionFigure';
import { useApp } from '@/context/AppContext';
import { answerMark, OPTION_MARK_CLASS, OPTION_MARK_LABEL } from '@/lib/answerMarks';
import { api, errorMessage } from '@/lib/api';
import { answerGloss } from '@/lib/choices';
import { passageText } from '@/lib/listening';
import { isInstitutionStudent, isPremiumUser, Question } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ReviewItem {
  question: Question & { correctAnswers?: string[]; explanation?: string };
  section: string;
  answer: { selectedOptions?: string[] };
  answered: boolean;
  isCorrect: boolean;
}

type Status = 'right' | 'wrong' | 'blank';
const statusOf = (item: ReviewItem): Status => (item.isCorrect ? 'right' : item.answered ? 'wrong' : 'blank');

const STATUS = {
  right: { label: 'Correct', icon: CheckCircle2, badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', card: 'border-emerald-500/35', band: 'border-emerald-500/25 bg-emerald-500/[0.07]' },
  wrong: { label: 'Wrong', icon: XCircle, badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300', card: 'border-rose-500/35', band: 'border-rose-500/25 bg-rose-500/[0.07]' },
  blank: { label: 'Not answered', icon: CircleSlash, badge: 'bg-muted text-muted-foreground', card: 'border-border', band: 'border-border bg-muted/50' },
} as const;

/** Every question of a JLPT or EPS-TOPIK mock: the learner's answer, the right one and why, a section at a time. */
export default function MockAnswerReview({ attemptId }: { attemptId: string }) {
  const { user } = useApp();
  const { data, isPending, error } = useQuery({
    queryKey: ['mock-review', attemptId],
    queryFn: () => api.get<{ items: ReviewItem[] }>(`/mocks/attempts/${attemptId}/review`),
    retry: false,
  });
  const [section, setSection] = useState(0);
  const [filter, setFilter] = useState<Status | 'all'>('all');

  if (isPending) {
    return (
      <p className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading your answers…
      </p>
    );
  }
  if (error || !data || data.items.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{error ? errorMessage(error) : 'This test has no answers to review.'}</p>;
  }

  const items = data.items.map((item, i) => ({ ...item, number: i + 1 }));
  const sections = [...new Set(items.map(item => item.section))];
  const inSection = items.filter(item => item.section === sections[section]);
  const shown = inSection.filter(item => filter === 'all' || statusOf(item) === filter);
  const count = (status: Status) => inSection.filter(item => statusOf(item) === status).length;

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Section" className="flex flex-wrap gap-2">
        {sections.map((name, i) => (
          <Button key={name} size="sm" variant={i === section ? 'default' : 'outline'} aria-pressed={i === section} onClick={() => setSection(i)} className="h-auto min-h-9 whitespace-normal rounded-full py-1.5 text-xs font-bold">
            {name.replace('Language Knowledge ', '').replace(/[()]/g, '')}
          </Button>
        ))}
      </div>
      <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
        {([['all', 'All', inSection.length], ['wrong', 'Wrong', count('wrong')], ['blank', 'Skipped', count('blank')], ['right', 'Correct', count('right')]] as const).map(([id, label, n]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={cn(
              'rounded-full border px-2.5 py-1 text-xs font-semibold tabular-nums sm:px-3 transition-colors',
              filter === id ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40',
            )}
          >
            {label} {n}
          </button>
        ))}
      </div>

      {shown.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No questions here.</p>}
      {shown.map(({ question, answer, number, ...item }) => {
        const status = statusOf({ question, answer, ...item });
        const { label, icon: Icon, badge, card, band } = STATUS[status];
        const japanese = question.exam === 'JLPT';
        const lang = japanese ? 'ja' : 'ko';
        const selected = answer.selectedOptions ?? [];
        const turns = question.contextPassage ? conversationTurns(passageText(question)) : null;
        const hasAudio = question.skill === 'listening' && Boolean(question.audioUrl || question.audioTranscript?.trim());
        const help = (question.audioTranslation || !isPremiumUser(user)) && (
          <KoreanHelp
            questionId={question.id}
            language={japanese ? 'Japanese' : 'Korean'}
            premium={isPremiumUser(user)}
            institution={isInstitutionStudent(user)}
            passage={passageText(question)}
            answer={answerGloss(question)}
            prefetched={question.audioTranslation ? { text: question.audioTranslation, audioUrl: question.translationAudioUrl } : undefined}
          />
        );
        return (
          <Card key={question.id} className={cn('overflow-hidden p-0 shadow-sm', card)}>
            <div className={cn('flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-5', band)}>
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 rounded-md bg-primary px-2.5 py-1 text-xs font-bold tabular-nums text-primary-foreground">#{number}</span>
                <h3 className="truncate text-sm font-bold text-foreground">{question.typeName}</h3>
              </div>
              <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', badge)}>
                <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
              </span>
            </div>
            <div className="space-y-4 p-4 sm:p-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
              <div className="space-y-3.5">
                {question.prompt?.trim() && (
                  <p lang={lang} className="whitespace-pre-line text-[15px] font-semibold leading-relaxed text-foreground">
                    <MarkedText text={question.prompt} />
                  </p>
                )}
                {question.imageUrl && <QuestionFigure src={question.imageUrl} alt={question.title} className="w-full rounded-xl" />}
                {hasAudio && (
                  <PromptAudio questionId={question.id} audioUrl={question.audioUrl} audioTranscript={question.audioTranscript} title={question.title} layout="bar" allowTranscript beside={help} />
                )}
                {question.contextPassage && (
                  <div lang={lang} className="whitespace-pre-line rounded-xl border border-primary/15 bg-primary/[0.035] px-4 py-3.5 text-base leading-relaxed text-foreground">
                    {turns ? <ConversationPassage turns={turns} className="whitespace-normal" /> : <MarkedText text={passageText(question)} />}
                  </div>
                )}
                {!hasAudio && help}
              </div>
              <div className="space-y-3">
                <ul className={hasPictureOptions(question.options ?? []) ? 'grid grid-cols-2 gap-2.5' : 'space-y-2'}>
                  {(question.options ?? []).map((option, i) => {
                    const mark = answerMark(option.id, selected.includes(option.id), question.correctAnswers ?? []);
                    return (
                      <li key={option.id} lang={lang} className={cn('flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[15px]', OPTION_MARK_CLASS[mark])}>
                        <OptionContent option={option} index={i} />
                        {OPTION_MARK_LABEL[mark] && (
                          <span
                            lang="en"
                            className={cn(
                              'ml-auto shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold',
                              mark === 'wrong' ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                            )}
                          >
                            {OPTION_MARK_LABEL[mark]}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {question.explanation && (
                  <p className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <span><b>Explanation: </b>{question.explanation}</span>
                  </p>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
