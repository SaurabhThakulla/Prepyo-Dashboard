import React, { useEffect, useRef, useState } from 'react';
import { Check, Mic, MicOff, RotateCcw, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExaminerWave, SpeakingDots, TimerRing, VoiceMeter } from '@/components/practice/SpeakingMockStage';
import { AnswerRecorder } from '@/lib/answerRecorder';
import { beep, encodeForUpload, formatDuration } from '@/lib/audio';
import { Playback, playClips } from '@/lib/scriptPlayer';
import type { AnswerSubmission } from '@/lib/types';

interface SpokenAnswerProps {
  /** The examiner's recorded questions, where the task has them. */
  audioUrl?: string;
  /** Preparation before speaking, as TCF Canada tâche 2 gives (2 minutes). */
  prepSeconds?: number;
  /** The task's whole time. The examiner's questions are part of it, as in the test. */
  maxSeconds: number;
  /** The section's time is nearly up: keep what has been said. */
  timeUp?: boolean;
  recorded?: AnswerSubmission['audio'];
  onRecorded: (audio: NonNullable<AnswerSubmission['audio']>) => void;
  /** An answer is being recorded or saved, so the paper must not be handed in yet. */
  onBusy?: (busy: boolean) => void;
  /** The answer is saved: on to the examiner's next task. */
  onDone?: () => void;
}

type Phase = 'opening' | 'blocked' | 'soon' | 'examiner' | 'prep' | 'ready' | 'recording' | 'saving' | 'done';
const BARS = 28;
/** The notice before the examiner speaks, the same as in practice and PTE. */
const LEAD_SECONDS = 3;

const STATUS: Record<Phase, string> = {
  opening: 'Press Allow if your browser asks.',
  blocked: '',
  soon: 'Listen first. Recording starts after the beep.',
  examiner: 'Recording starts after the beep.',
  prep: 'Recording starts by itself when the time is up.',
  ready: 'Read the task, then start. Recording begins after the beep.',
  recording: 'Recording. Answer in French.',
  saving: 'One moment.',
  done: '',
};
const TITLE: Record<Phase, string> = {
  opening: 'Opening your microphone',
  blocked: '',
  soon: 'The examiner is about to speak',
  examiner: 'The examiner is speaking',
  prep: 'Prepare what you will say',
  ready: 'Ready when you are',
  recording: 'Speak now',
  saving: 'Saving your answer…',
  done: '',
};
const ALLOW_STEPS = ['Click the icon beside the web address at the top.', 'Set Microphone to Allow.', 'Come back here and press Try again.'];
/** One frame for every state, so the page does not jump between them. */
const PANEL = 'rounded-2xl border p-4 sm:p-6 lg:min-h-[21rem]';

/**
 * One spoken task in a French mock, run as an interview like the IELTS one: the
 * examiner speaks, a beep, and the microphone opens by itself until the task's
 * time is up. The answer is kept in the browser until the paper is submitted.
 */
export default function SpokenAnswer({
  audioUrl, prepSeconds = 0, maxSeconds, timeUp = false, recorded, onRecorded, onBusy, onDone,
}: SpokenAnswerProps) {
  const recorder = useRef<AnswerRecorder | null>(null);
  const examiner = useRef<Playback | null>(null);
  // Goes up when the task closes, so nothing still on its way carries on.
  const run = useRef(0);
  const handlers = useRef({ onRecorded, onBusy, onDone });
  handlers.current = { onRecorded, onBusy, onDone };
  const [phase, setPhase] = useState<Phase>(recorded ? 'done' : 'opening');
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0));
  const [error, setError] = useState('');
  // The learner can put this right in the browser; a missing microphone needs something else.
  const [denied, setDenied] = useState(false);

  const open = async () => {
    const current = run.current;
    setError('');
    setDenied(false);
    setPhase('opening');
    if (!AnswerRecorder.supported()) {
      setError('This browser cannot record audio. Open Prepyo in Chrome, Edge or Safari.');
      setPhase('blocked');
      return;
    }
    const next = new AnswerRecorder();
    try {
      await next.open();
    } catch (cause) {
      if (current !== run.current) return;
      const refused = cause instanceof DOMException && cause.name === 'NotAllowedError';
      setDenied(refused);
      setError(refused ? 'Your browser is blocking it, so your answer cannot be recorded.' : 'No working microphone was found. Connect one, or close other apps that use it, then try again.');
      setPhase('blocked');
      return;
    }
    if (current !== run.current) {
      next.close();
      return;
    }
    recorder.current = next;
    setSeconds(0);
    setPhase(audioUrl ? 'soon' : prepSeconds > 0 ? 'prep' : 'ready');
  };

  const record = async (freshClock = true) => {
    const current = run.current;
    await beep().catch(() => {});
    if (current !== run.current || recorder.current?.recording) return;
    try {
      recorder.current!.start(false);
      if (freshClock) setSeconds(0);
      setPhase('recording');
    } catch {
      setError('Recording could not start. Check that your microphone is still connected.');
      setPhase('blocked');
    }
  };

  const ask = async () => {
    const current = run.current;
    setSeconds(0);
    setPhase('examiner');
    try {
      examiner.current = playClips([{ url: audioUrl! }]);
      await examiner.current.done;
    } catch {
      if (current === run.current) setError("The examiner's voice couldn't play. Read the task on the screen and answer it.");
    }
    if (current === run.current) await record(false);
  };

  const start = () => {
    setError('');
    void record();
  };

  const stop = async () => {
    const mic = recorder.current;
    if (!mic?.recording) return;
    const current = run.current;
    setPhase('saving');
    try {
      const answer = await mic.stop();
      handlers.current.onRecorded(await encodeForUpload(answer.blob));
      if (current !== run.current) return;
      mic.close();
      setPhase('done');
      handlers.current.onDone?.();
    } catch {
      if (current !== run.current) return;
      setError('Nothing was recorded. Check that your microphone is on, then record again.');
      setPhase('ready');
    }
  };

  useEffect(() => {
    if (!recorded) void open();
    return () => {
      run.current += 1;
      examiner.current?.stop();
      const mic = recorder.current;
      recorder.current = null;
      if (!mic?.recording) {
        mic?.close();
        return;
      }
      // Leaving in the middle of an answer keeps what was said.
      const save = handlers.current.onRecorded;
      void mic.stop().then(answer => encodeForUpload(answer.blob)).then(save, () => {}).finally(() => mic.close());
    };
    // Once for each task: the parent keys this by question.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== 'soon' && phase !== 'examiner' && phase !== 'prep' && phase !== 'recording') return;
    if (phase === 'soon' && seconds >= LEAD_SECONDS) {
      void ask();
      return;
    }
    if (phase === 'prep' && seconds >= prepSeconds) {
      start();
      return;
    }
    if (phase === 'recording' && (timeUp || seconds >= maxSeconds)) {
      void stop();
      return;
    }
    const timer = setTimeout(() => setSeconds(s => s + 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, seconds, timeUp]);

  const busy = phase === 'recording' || phase === 'saving';
  useEffect(() => {
    handlers.current.onBusy?.(busy);
    return () => handlers.current.onBusy?.(false);
  }, [busy]);

  // The meter shows the microphone is really picking up the voice.
  useEffect(() => {
    if (phase !== 'recording') return;
    const timer = setInterval(() => {
      const level = recorder.current?.level() ?? 0;
      setLevels(previous => [...previous.slice(1), level]);
    }, 120);
    return () => clearInterval(timer);
  }, [phase]);

  const total = phase === 'soon' ? LEAD_SECONDS : phase === 'prep' ? prepSeconds : maxSeconds;
  const left = Math.max(0, total - (phase === 'ready' || phase === 'opening' ? 0 : seconds));
  const playback = recorded && `data:audio/${recorded.format === 'mp3' ? 'mpeg' : 'wav'};base64,${recorded.base64}`;

  if (phase === 'done') {
    return (
      <div className={`${PANEL} flex flex-col items-center justify-center gap-4 border-emerald-500/30 bg-emerald-500/[0.06] text-center`}>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
          <Check className="h-8 w-8" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-bold text-foreground">Answer recorded{recorded && ` · ${formatDuration(recorded.durationSeconds)}`}</p>
          <p className="text-sm text-muted-foreground">It is rated when you submit.</p>
        </div>
        {playback && <audio controls src={playback} className="w-full max-w-sm" />}
      </div>
    );
  }

  if (phase === 'blocked') {
    return (
      <div className={`${PANEL} flex flex-col justify-center gap-5 border-amber-500/40 bg-amber-500/[0.06]`}>
        <div className="flex items-center gap-4" role="alert">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
            <MicOff className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="text-base font-bold text-foreground">{denied ? 'Turn on your microphone' : 'Microphone problem'}</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
        {denied && (
          <ol className="space-y-2.5">
            {ALLOW_STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm text-foreground">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-card text-xs font-bold text-foreground shadow-xs" aria-hidden>{i + 1}</span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="space-y-2">
          <Button onClick={() => void open()} className="h-11 w-full gap-2 rounded-full font-bold">
            <RotateCcw className="h-4 w-4" /> Try again
          </Button>
          <p className="text-center text-xs text-muted-foreground">The test clock keeps running.</p>
        </div>
      </div>
    );
  }

  return (
    // Beside the timer on a phone, so the task stays in view; one centred column on a computer.
    <div className={`${PANEL} flex items-center gap-4 sm:gap-8 lg:flex-col lg:justify-center lg:gap-5 lg:text-center ${busy ? 'border-rose-500/40 bg-rose-500/[0.05]' : 'border-primary/20 bg-primary/[0.04]'}`}>
      <TimerRing
        seconds={left}
        total={total}
        tone={phase === 'recording' ? 'recording' : phase === 'soon' || phase === 'prep' || phase === 'ready' ? 'primary' : 'idle'}
        label={phase === 'recording' || phase === 'ready' ? 'Speak' : phase === 'prep' ? 'Prepare' : phase === 'soon' ? 'Starts in' : phase === 'examiner' ? 'Listen' : 'Wait'}
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 lg:w-full lg:flex-none lg:items-center lg:gap-4">
        <div className="min-w-0 space-y-0.5" aria-live="polite">
          <p className="flex items-center gap-2 text-base font-bold text-foreground lg:justify-center">
            {phase === 'recording' && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" aria-hidden />}
            {TITLE[phase]} {phase === 'examiner' && <SpeakingDots />}
          </p>
          <p className="text-sm text-muted-foreground lg:max-w-xs">{STATUS[phase]}</p>
        </div>
        {error && <p role="alert" className="text-sm text-amber-700 dark:text-amber-400">{error}</p>}
        {phase === 'examiner' && <ExaminerWave />}
        {phase === 'recording' && <VoiceMeter levels={levels} active />}
        {(phase === 'prep' || phase === 'ready') && (
          <Button variant={phase === 'ready' ? 'default' : 'outline'} onClick={start} className="h-11 gap-2 rounded-full px-6 font-bold">
            <Mic className="h-4 w-4" /> {phase === 'ready' ? 'Start speaking' : 'Start speaking now'}
          </Button>
        )}
        {busy && (
          <Button onClick={() => void stop()} disabled={phase === 'saving'} className="h-11 gap-2 rounded-full px-6 font-bold">
            <Square className="h-3.5 w-3.5 fill-current" /> Finish answer
          </Button>
        )}
      </div>
    </div>
  );
}
