import React, { useEffect, useRef, useState } from 'react';
import { Hourglass, Mic, MicOff, RotateCcw, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnswerRecorder } from '@/lib/answerRecorder';
import { encodeForUpload, formatDuration } from '@/lib/audio';
import type { AnswerSubmission } from '@/lib/types';

interface SpokenAnswerProps {
  /** Preparation before speaking, as TCF Canada tâche 2 gives (2 minutes). */
  prepSeconds?: number;
  maxSeconds: number;
  recorded?: AnswerSubmission['audio'];
  onRecorded: (audio: NonNullable<AnswerSubmission['audio']>) => void;
}

type Phase = 'prep' | 'recording' | 'saving' | 'done';
const BARS = 24;

/**
 * One spoken answer in a mock: preparation time, then a recording that stops
 * itself at the task's time. It is kept in the browser until the paper is
 * submitted (the French level check).
 */
export default function SpokenAnswer({ prepSeconds = 0, maxSeconds, recorded, onRecorded }: SpokenAnswerProps) {
  const recorder = useRef<AnswerRecorder | null>(null);
  const [phase, setPhase] = useState<Phase>(recorded ? 'done' : 'prep');
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0));
  const [error, setError] = useState('');

  const stop = async () => {
    const current = recorder.current;
    if (!current?.recording) return;
    setPhase('saving');
    try {
      const answer = await current.stop();
      onRecorded(await encodeForUpload(answer.blob));
      setPhase('done');
    } catch {
      setError('Nothing was recorded. Check that your microphone is on, then record again.');
      setPhase('prep');
    } finally {
      current.close();
      recorder.current = null;
    }
  };

  const start = async () => {
    setError('');
    if (!AnswerRecorder.supported()) {
      setError('This browser cannot record audio. Open Prepyo in Chrome, Edge or Safari.');
      setPhase('prep');
      return;
    }
    try {
      const next = new AnswerRecorder();
      await next.open();
      next.start();
      recorder.current = next;
      setSeconds(0);
      setPhase('recording');
    } catch {
      setError('Your browser blocked the microphone. Allow it from the icon in the address bar, then press Try again.');
      setPhase('prep');
    }
  };

  // One clock for both phases: preparation counts down, then the answer counts up.
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'recording') return;
    if (phase === 'prep' && (error || seconds >= prepSeconds)) return;
    if (phase === 'recording' && seconds >= maxSeconds) {
      void stop();
      return;
    }
    const timer = setTimeout(() => setSeconds(s => s + 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, seconds, prepSeconds, maxSeconds, error]);

  // The meter shows the microphone is really picking up the voice.
  useEffect(() => {
    if (phase !== 'recording') return;
    const timer = setInterval(() => {
      const level = recorder.current?.level() ?? 0;
      setLevels(previous => [...previous.slice(1), level]);
    }, 90);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => () => recorder.current?.close(), []);

  const prepLeft = Math.max(0, prepSeconds - seconds);
  const playback = recorded && `data:audio/${recorded.format === 'mp3' ? 'mpeg' : 'wav'};base64,${recorded.base64}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-col items-center gap-4 px-5 py-7 text-center">
        {phase === 'prep' && !error && (
          <>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
              <Hourglass className="h-7 w-7" />
            </span>
            <div className="space-y-1">
              <p className="font-display text-3xl font-black tabular-nums text-foreground">{formatDuration(prepLeft)}</p>
              <p className="text-sm text-muted-foreground">
                {prepLeft > 0 ? 'Preparation: note the questions you want to ask.' : 'Preparation is over. Start speaking when ready.'}
              </p>
            </div>
            <Button onClick={() => void start()} className="h-11 gap-2 rounded-full px-6 font-bold">
              <Mic className="h-4 w-4" /> {prepLeft > 0 ? 'Start speaking now' : 'Start speaking'}
            </Button>
            <p className="text-[11px] text-muted-foreground">You then have {formatDuration(maxSeconds)} to speak. Recording stops on its own.</p>
          </>
        )}

        {phase === 'prep' && error && (
          <>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-red-600">
              <MicOff className="h-7 w-7" />
            </span>
            <div className="max-w-sm space-y-1" role="alert">
              <p className="text-sm font-bold text-foreground">Microphone not available</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button variant="outline" onClick={() => void start()} className="h-10 gap-2 rounded-full px-5 font-bold text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Try again
            </Button>
          </>
        )}

        {(phase === 'recording' || phase === 'saving') && (
          <>
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-white shadow-lg shadow-red-500/30">
              {phase === 'recording' && <span className="absolute inset-0 animate-ping rounded-full bg-red-500/40" aria-hidden />}
              <Mic className="relative h-7 w-7" />
            </span>
            <div className="space-y-1">
              <p className="font-display text-3xl font-black tabular-nums text-foreground">
                {formatDuration(seconds)} <span className="text-base font-bold text-muted-foreground">/ {formatDuration(maxSeconds)}</span>
              </p>
              <p className="text-sm text-muted-foreground">{phase === 'saving' ? 'Saving your answer…' : 'Recording. Ask your questions out loud.'}</p>
            </div>
            <div className="flex h-10 items-center gap-[3px]" aria-hidden>
              {levels.map((level, i) => (
                <span key={i} className="w-1.5 rounded-full bg-red-500/70 transition-[height]" style={{ height: `${Math.max(8, Math.min(100, level * 100))}%` }} />
              ))}
            </div>
            <div className="h-1 w-full max-w-sm overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-red-500 transition-[width] duration-1000 ease-linear" style={{ width: `${(seconds / maxSeconds) * 100}%` }} />
            </div>
            <Button variant="outline" onClick={() => void stop()} disabled={phase === 'saving'} className="h-10 gap-2 rounded-full px-5 font-bold text-xs">
              <Square className="h-3.5 w-3.5 fill-current" /> Stop recording
            </Button>
          </>
        )}

        {phase === 'done' && recorded && (
          <>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
              <Mic className="h-7 w-7" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-bold text-foreground">Answer recorded · {formatDuration(recorded.durationSeconds)}</p>
              <p className="text-sm text-muted-foreground">It is rated when you submit. Listen back, or record again.</p>
            </div>
            {playback && <audio controls src={playback} className="w-full max-w-sm" />}
            <Button variant="outline" onClick={() => void start()} className="h-10 gap-2 rounded-full px-5 font-bold text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Record again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
