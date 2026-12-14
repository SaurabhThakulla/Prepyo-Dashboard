import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, RefreshCw, RotateCcw, Send } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { api, ApiError, errorMessage } from '@/lib/api';
import { useRefreshMockPapers } from '@/lib/hooks/useMockPapers';
import { useTestLock } from '@/lib/hooks/useTestLock';
import { useToast } from '@/components/ui/toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Evaluation, IELTS_MODULE_LABEL, IELTSModule, MockAttempt, Question, isInstitutionStudent, isPremiumUser } from '@/lib/types';
import { subTestsLeft } from '@/lib/subscriptions';
import { writingWordCount, writingWordTarget } from '@/lib/writing';
import { FullMockSection } from '@/lib/fullMock';
import PracticeMockPaywall from '@/components/practice/PracticeMockPaywall';
import SectionMockIntro from '@/components/mocks/SectionMockIntro';
import QuestionSource from '@/components/mocks/QuestionSource';
import TestFeedback from '@/components/mocks/TestFeedback';
import IeltsTestReport from '@/components/mocks/ielts/IeltsTestReport';
import MockHeader from '@/components/mocks/MockHeader';
import TestFooter from '@/components/mocks/TestFooter';
import ConfirmSubmit from '@/components/mocks/ConfirmSubmit';

/** Mirrors billing.SectionMockSubTests on the server, which is what enforces it. */
const SECTION_MOCK_SUB_TESTS = 5;

export interface WritingMockSession {
  id: string;
  status: string;
  module: IELTSModule;
  durationMinutes: number;
  secondsRemaining: number;
  task1: Question;
  task2: Question;
  task1Draft: string;
  task2Draft: string;
}

export interface WritingMockOutcome {
  attempt: MockAttempt | null;
  writingBand: number | null;
  task1Evaluation: Evaluation;
  task2Evaluation: Evaluation;
  xpAwarded: number;
}

type TaskKey = 'task1' | 'task2';

/**
 * The IELTS Writing mock: both tasks in one 60-minute sitting.
 *
 * The server keeps the time and the drafts, so a paper that is closed and
 * reopened comes back as it was left, and one that runs out of time is graded
 * from what was written in time. The result is a Writing band in which Task 2
 * counts twice as much as Task 1, as it does in IELTS.
 */
export default function WritingMockPanel({ section }: { section?: FullMockSection<WritingMockSession> } = {}) {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, activeExam, refreshUser } = useApp();

  const [session, setSession] = useState<WritingMockSession | null>(null);
  const [drafts, setDrafts] = useState<Record<TaskKey, string>>({ task1: '', task2: '' });
  const [active, setActive] = useState<TaskKey>('task1');
  const [outcome, setOutcome] = useState<WritingMockOutcome | null>(null);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const saved = useRef('');

  const open = useCallback((paper: WritingMockSession) => {
    setSession(paper);
    const restored = { task1: paper.task1Draft ?? '', task2: paper.task2Draft ?? '' };
    setDrafts(restored);
    saved.current = JSON.stringify(restored);
    setOutcome(null);
  }, []);

  // Inside a full mock the paper has already been dealt.
  const dealt = section?.session;
  useEffect(() => {
    if (dealt) open(dealt);
  }, [dealt, open]);

  const [searchParams] = useSearchParams();
  const refreshPapers = useRefreshMockPapers();

  const start = useCallback(async (chosen?: string) => {
    setStarting(true);
    try {
      const paperId = chosen ?? searchParams.get('paper');
      const body = paperId ? { paperId } : {};
      const data = await api.post<{ session: WritingMockSession }>('/writing/mocks', body);
      open(data.session);
      void refreshUser();
      refreshPapers();
    } catch (err) {
      if (err instanceof ApiError && err.isLimitReached) {
        toast.warning('Not enough sub-tests left today', errorMessage(err));
      } else {
        toast.error('Could not start the writing mock', errorMessage(err));
      }
    } finally {
      setStarting(false);
    }
  }, [open, refreshPapers, refreshUser, searchParams, toast]);

  // Drafts are saved a few seconds after the learner stops typing.
  const saveDrafts = useCallback(async (paper: WritingMockSession, current: Record<TaskKey, string>) => {
    const body = JSON.stringify(current);
    if (body === saved.current) return;
    try {
      await api.put(`/writing/mocks/${paper.id}/drafts`, current);
      saved.current = body;
    } catch {
      // Retried with the next change or on submission; the text is still here.
    }
  }, []);

  useEffect(() => {
    if (!session || outcome) return;
    const timer = setTimeout(() => void saveDrafts(session, drafts), 3000);
    return () => clearTimeout(timer);
  }, [drafts, session, outcome, saveDrafts]);

  const submit = useCallback(async () => {
    if (!session || submitting) return;
    setSubmitting(true);
    try {
      const data = await api.post<WritingMockOutcome>(`/writing/mocks/${session.id}/submit`, drafts);
      setSession(null);
      void refreshUser();
      refreshPapers();
      // In a full mock the results come at the end, as in the test.
      if (section) section.onSubmitted(data);
      else setOutcome(data);
    } catch (err) {
      if (section && err instanceof ApiError && err.status === 409) {
        // Submitted or closed already; the full mock reads which.
        section.onSubmitted();
        return;
      }
      toast.error('Could not submit the writing mock', errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [drafts, refreshPapers, refreshUser, section, session, submitting, toast]);

  const leave = () => {
    if (session) void saveDrafts(session, drafts);
    if (section) section.onLeave();
    else navigate('/mocks');
  };

  if (!section && !isPremiumUser(user)) {
    return <PracticeMockPaywall skill="writing" exam={activeExam} institution={isInstitutionStudent(user)} />;
  }

  if (outcome) {
    return <WritingMockResult outcome={outcome} onBack={() => navigate('/mocks')} onRedo={() => { setOutcome(null); void start(); }} />;
  }

  if (session) {
    return (
      <WritingMockRunner
        key={session.id}
        session={session}
        drafts={drafts}
        active={active}
        submitting={submitting}
        onSelect={setActive}
        onChange={(key, text) => setDrafts(previous => ({ ...previous, [key]: text }))}
        onSubmit={() => void submit()}
        onLeave={leave}
      />
    );
  }

  if (section) return null;

  return (
    <SectionMockIntro
      institution={isInstitutionStudent(user)}
      exam="IELTS"
      skill="writing"
      title="Writing Sectional Test"
      description="Task 1 and Task 2 in 60 minutes, as in the test."
      duration="60 min"
      items="2 tasks"
      parts={[
        { label: 'Task 1', timing: 'About 20 minutes · at least 150 words' },
        { label: 'Task 2', timing: 'About 40 minutes · at least 250 words' },
      ]}
      credits={SECTION_MOCK_SUB_TESTS}
      subTestsRemaining={subTestsLeft(user?.subscription)}
      isStarting={starting}
      onStart={paperId => void start(paperId)}
    />
  );
}

interface RunnerProps {
  session: WritingMockSession;
  drafts: Record<TaskKey, string>;
  active: TaskKey;
  submitting: boolean;
  onSelect: (key: TaskKey) => void;
  onChange: (key: TaskKey, text: string) => void;
  onSubmit: () => void;
  onLeave: () => void;
}

function WritingMockRunner({ session, drafts, active, submitting, onSelect, onChange, onSubmit, onLeave }: RunnerProps) {
  useTestLock('Writing test', onLeave);
  // Counting down to the server's deadline, not a fresh hour, so a reopened
  // paper resumes with the time it has left.
  const [deadline] = useState(() => Date.now() + session.secondsRemaining * 1000);
  const [secondsLeft, setSecondsLeft] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, deadline]);

  // Time is up: submit once. A failure is left to the Submit button rather
  // than retried in a loop, which would ask for a rating again and again.
  const autoSubmitted = useRef(false);
  useEffect(() => {
    if (secondsLeft === 0 && !submitting && !autoSubmitted.current) {
      autoSubmitted.current = true;
      onSubmit();
    }
  }, [secondsLeft, submitting, onSubmit]);

  const task = active === 'task1' ? session.task1 : session.task2;
  const text = drafts[active];
  const words = writingWordCount(text);
  const target = writingWordTarget(task) ?? 0;

  const tabs: { key: TaskKey; label: string; hint: string }[] = [
    { key: 'task1', label: 'Task 1', hint: 'about 20 minutes · 150+ words' },
    { key: 'task2', label: 'Task 2', hint: 'about 40 minutes · 250+ words' },
  ];

  return (
    <div className="flex w-full min-h-dvh flex-col px-4 sm:px-6 lg:px-8 py-5 space-y-3.5 bg-background">
      <MockHeader
        className="-mx-4 -mt-5 sm:-mx-6 lg:-mx-8"
        code={active === 'task1' ? 'T1' : 'T2'}
        title={`IELTS ${IELTS_MODULE_LABEL[session.module]} Writing Mock`}
        subtitle="2 tasks • 60 minutes • Task 2 counts twice as much as Task 1"
        secondsLeft={secondsLeft}
      />

      <div className="flex gap-2" role="tablist">
        {tabs.map(tab => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active === tab.key}
            onClick={() => onSelect(tab.key)}
            className={`flex-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              active === tab.key
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-card text-muted-foreground shadow-sm hover:bg-primary/10 hover:text-primary'
            }`}
          >
            {tab.label}
            <span className="block font-medium text-xs opacity-70">
              {/* Phones: the task itself says the time, so only the words show here. */}
              <span className="hidden sm:inline">{tab.hint} · </span>
              {writingWordCount(drafts[tab.key])}<span className="sm:hidden"> / {tab.hint.split(' · ')[1]}</span><span className="hidden sm:inline"> written</span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Card className="border-0 p-4 space-y-3">
          <h2 className="font-display font-bold text-base text-foreground">{task.title}</h2>
          <QuestionSource questions={[task]} />
          <p className="text-sm sm:text-[13px] text-foreground leading-relaxed whitespace-pre-line">{task.prompt}</p>
          {task.imageUrl && (
            <div className="mx-auto w-full overflow-x-auto overscroll-x-contain rounded-xl bg-white p-3">
              {/* Squeezed to a phone's width the labels are too small to read,
                  so there the figure keeps a readable width and scrolls sideways. */}
              <img src={task.imageUrl} alt={task.title} className="h-auto w-[520px] max-w-none object-contain sm:w-full sm:max-w-full" />
            </div>
          )}
        </Card>

        <Card className="border-0 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-sm font-bold text-foreground">Your {active === 'task1' ? 'Task 1' : 'Task 2'} response</span>
            <Badge variant={words >= target ? 'success' : 'warning'}>{`${words} / ${target} words`}</Badge>
          </div>
          <Textarea
            rows={16}
            value={text}
            disabled={submitting}
            onChange={event => onChange(active, event.target.value)}
            placeholder="Write your response here…"
            className="border-0 bg-muted/40 px-4 py-3 text-[15px] leading-7 text-foreground placeholder:text-muted-foreground/80 focus-visible:ring-2 focus-visible:ring-primary/30"
            aria-label={`${active === 'task1' ? 'Task 1' : 'Task 2'} response`}
          />
          <p className="text-xs leading-relaxed text-foreground/75">
            Your writing is saved as you go. When time runs out, the paper is submitted with what you have written.
          </p>
        </Card>
      </div>

      <TestFooter className="-mx-4 !-mb-5 sm:-mx-6 lg:-mx-8" onLeave={onLeave} note="Your writing is saved as you go.">
        {/* Task 1 moves on to Task 2; Task 2 submits the paper, after a yes. */}
        {active === 'task1' ? (
          <Button
            onClick={() => onSelect('task2')}
            disabled={submitting}
            className="test-next h-11 gap-3 rounded-full pl-6 pr-1.5 font-bold tracking-wide"
          >
            Next
            <span className="test-next-chip"><ArrowRight className="h-4 w-4" /></span>
          </Button>
        ) : (
          <Button
            onClick={() => setConfirmSubmit(true)}
            disabled={submitting}
            className="test-next h-11 gap-3 rounded-full pl-6 pr-1.5 font-bold tracking-wide"
          >
            {submitting ? 'Rating both tasks…' : 'Finish and submit'}
            <span className="test-next-chip">
              {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </span>
          </Button>
        )}
      </TestFooter>

      <ConfirmSubmit
        open={confirmSubmit}
        onCancel={() => setConfirmSubmit(false)}
        onConfirm={onSubmit}
        description={`Task 1 has ${writingWordCount(drafts.task1)} words and Task 2 has ${writingWordCount(drafts.task2)}. You cannot change your writing after this.`}
      />
    </div>
  );
}

function WritingMockResult({ outcome, onBack, onRedo }: { outcome: WritingMockOutcome; onBack: () => void; onRedo?: () => void }) {
  if (outcome.attempt?.id) {
    return (
      <IeltsTestReport
        attemptId={outcome.attempt.id}
        xpAwarded={outcome.xpAwarded}
        backLabel="Back to mock tests"
        onBack={onBack}
        onRedo={onRedo}
      />
    );
  }
  const t1 = outcome.task1Evaluation.estimatedScore;
  const t2 = outcome.task2Evaluation.estimatedScore;
  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 space-y-4">
      <Card className="border-0 p-5 text-center space-y-1.5">
        <span className="text-xs font-bold text-muted-foreground uppercase">Estimated Writing band</span>
        <div className="font-display text-4xl font-black text-foreground">
          {outcome.writingBand != null ? outcome.writingBand.toFixed(1) : '—'}
        </div>
        <p className="text-xs text-muted-foreground">
          {outcome.writingBand != null
            ? `Task 1 ${t1?.toFixed(1)} and Task 2 ${t2?.toFixed(1)}, with Task 2 counting twice as much. A practice estimate, not an official result.`
            : 'One of the tasks could not be rated, so there is no Writing band for this paper. The feedback below says why.'}
        </p>
        {outcome.xpAwarded > 0 && <Badge variant="default">+{outcome.xpAwarded} XP</Badge>}
      </Card>

      <div className="space-y-2">
        <h2 className="text-lg font-bold text-primary">Task 1</h2>
        <TestFeedback evaluation={outcome.task1Evaluation} />
      </div>
      <div className="space-y-2">
        <h2 className="text-lg font-bold text-primary">Task 2</h2>
        <TestFeedback evaluation={outcome.task2Evaluation} />
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={onBack}>Back to mock tests</Button>
        {onRedo && (
          <Button onClick={onRedo} className="gap-1.5">
            <RotateCcw className="h-4 w-4" />
            Redo
          </Button>
        )}
      </div>
    </div>
  );
}
