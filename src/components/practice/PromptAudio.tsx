import React, { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { announcePromptPlaying, onRecordingStarted } from '@/lib/audioFocus';
import { Volume2, Play, Square, Pause, ChevronDown, FileText } from 'lucide-react';
import { api } from '@/lib/api';
import { hasBrowserVoice } from '@/lib/learn/speech';
import { assignVoices, FALLBACK_LANG, scriptLanguage, splitSentences, splitTurns, type ScriptLanguage } from '@/lib/listeningScript';
import { browserVoiceBroken, markBrowserVoiceBroken, Playback, playClips, StoppedError, unlockAudio, watchClipLevels } from '@/lib/scriptPlayer';
import { SignalBars } from '@/components/mocks/PreTestChecks';

interface PromptAudioProps {
  /** The script's language where its letters cannot tell: French looks like English. */
  lang?: ScriptLanguage;
  /** A real recording, when the question has one. Always preferred. */
  audioUrl?: string;
  /** The script. Used for synthesis and, on request, shown as text. */
  audioTranscript?: string;
  title: string;
  /** Reset playback even when consecutive questions share the same script. */
  questionId?: string;
  /**
   * Off unless asked for. In most listening tasks the script is the answer —
   * Write from Dictation is the script, and the gaps of Listening Fill in the
   * Blanks are words from it — so callers turn it on only after submission.
   */
  allowTranscript?: boolean;
  /**
   * Called each time the audio plays through to the end. Speaking tasks use it
   * to start recording only once the learner has heard the prompt, as the exam
   * does.
   */
  onFinished?: () => void;
  /**
   * The script is not in the question (IELTS listening sends it on request,
   * because it is the answer key). It is fetched when the learner presses play.
   */
  scriptOnRequest?: boolean;
  /**
   * Play once, as the test does: no stopping, pausing or replaying until the
   * answer has been submitted (allowTranscript), when replay returns.
   */
  singlePlay?: boolean;
  /** No speed control: a test recording plays at the speed it was recorded (TCF Canada). */
  fixedSpeed?: boolean;
  /**
   * How many times one play runs the recording, back to back with a short
   * pause between. EPS-TOPIK plays every listening item twice; with singlePlay
   * that is the learner's whole allowance, as in the test.
   */
  repeat?: number;
  /** Answers to mark in the transcript once it is shown after submitting. */
  highlights?: string[];
  /**
   * Where the script is fetched from when it is not carried inline. Defaults
   * to the question's playback endpoint.
   */
  scriptUrl?: string;
  /**
   * Where the server-spoken clips of the script are listed, for browsers that
   * cannot speak it themselves. Defaults to the question's playback audio.
   */
  serverAudioUrl?: string;
  /**
   * Start playing on its own after this many seconds, as PTE speaking items
   * do ("Beginning in 3 seconds"). Pressing play first starts it sooner.
   */
  autoPlayAfter?: number;
  /**
   * 'full': play, signal and speed (the mocks). 'button': a small play button at
   * the bottom right (Read Aloud, where the audio is optional). 'bar': play,
   * time, progress, speed and volume in one row (every practice recording).
   */
  layout?: PlayerLayout;
  /** Buttons for the transcript's row, such as Help in English. Shown alone when there is nothing to play. */
  beside?: React.ReactNode;
}

/**
 * A row of buttons that each open a panel: the buttons stay side by side and an
 * open panel takes the full width under them. Each child is one wrapper holding
 * its button first, then its panel.
 */
export const HELP_ROW = 'flex flex-wrap gap-2 empty:hidden [&>*]:contents [&>*>:not(button)]:order-1 [&>*>:not(button)]:w-full';

type PlayerLayout = 'full' | 'button' | 'bar';
// Read by VoicePanel, so the three ways of playing (recording, server voice, browser voice) all look alike.
const PlayerLayoutContext = React.createContext<PlayerLayout>('full');

export default function PromptAudio({ layout = 'full', ...props }: PromptAudioProps) {
  return (
    <PlayerLayoutContext.Provider value={layout}>
      <PromptAudioPlayer {...props} />
    </PlayerLayoutContext.Provider>
  );
}

/**
 * Counts down from `seconds`, then calls `start` once. Returns the seconds
 * left, or null when not counting. Skipped on a page the learner has not
 * clicked yet: the browser would refuse the sound, and a refused voice would
 * be taken for a broken one.
 */
function useAutoPlay(seconds: number | undefined, start: () => void, key?: string): number | null {
  const [left, setLeft] = useState<number | null>(null);
  const startRef = useRef(start);
  startRef.current = start;

  useEffect(() => {
    const activation = (navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (!seconds || activation?.hasBeenActive === false) {
      setLeft(null);
      return;
    }
    let remaining = seconds;
    setLeft(remaining);
    const tick = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setLeft(remaining);
        return;
      }
      clearInterval(tick);
      setLeft(null);
      startRef.current();
    }, 1000);
    // Answering before the audio began: it must not start over the recording.
    const cancel = onRecordingStarted(() => {
      clearInterval(tick);
      setLeft(null);
    });
    return () => {
      clearInterval(tick);
      cancel();
    };
  }, [seconds, key]);

  return left;
}

const beginningIn = (seconds: number) => `Beginning in ${seconds} second${seconds === 1 ? '' : 's'}…`;

/** What the panel says before and after a limited play, for one or two runs. */
function playNotes(repeat: number) {
  return repeat > 1
    ? { done: 'Played twice. In the test you hear each recording twice.', ready: 'Plays twice in the test.' }
    : { done: 'Played once. In the test you hear each recording only once.', ready: 'Plays once in the test.' };
}

/** The gap between two runs of a repeated recording, as between the test's two plays. */
const REPEAT_GAP_MS = 1500;
const PAUSE_SEGMENT = '[[pause]]';
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * The audio a learner listens to before answering.
 *
 * Most seeded questions carry a script but no recording, so the script is
 * spoken by the browser's own voice. That is said plainly rather than dressed
 * up as exam audio: a synthetic voice has none of the accent, pace or
 * background noise a real recording has, and a learner who mistakes one for the
 * other will misjudge how ready they are.
 */
function PromptAudioPlayer({
  audioUrl,
  audioTranscript,
  title,
  questionId,
  allowTranscript = false,
  onFinished,
  scriptOnRequest = false,
  singlePlay = false,
  fixedSpeed = false,
  repeat = 1,
  highlights,
  scriptUrl,
  serverAudioUrl,
  autoPlayAfter,
  lang,
  beside,
}: PromptAudioProps) {
  const notes = playNotes(repeat);
  const playbackUrl = scriptUrl ?? (questionId ? `/questions/${questionId}/playback` : undefined);
  // The server speaks French with English voices, so French never falls back to it.
  const spokenUrl = lang === 'fr' ? undefined : serverAudioUrl ?? (questionId ? `/questions/${questionId}/playback/audio` : undefined);
  const browserVoice = useBrowserVoice();
  // The browser listed voices but none would speak: use the server's voice.
  const [voiceFailed, setVoiceFailed] = useState(browserVoiceBroken);
  // Read through a ref so a new callback each render never restarts playback.
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;
  const [canSpeak, setCanSpeak] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window);
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const generation = useRef(0);
  const [error, setError] = useState<string | null>(null);
  // 0..1 through the script, from the voice's word boundaries.
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(1);
  speedRef.current = speed;
  // Applies from the next sentence: the browser cannot change a sentence already being spoken.
  const [volume, setVolume] = useState(1);
  const volumeRef = useRef(1);
  volumeRef.current = volume;
  // A script fetched at play time, for items that do not carry one.
  const [fetchedScript, setFetchedScript] = useState<string | null>(null);
  // Once is once: set when playback finishes, so stopping/pausing does not lock it out.
  const [played, setPlayed] = useState(false);
  const oncePlayed = singlePlay && !allowTranscript && finished;

  const script = audioTranscript?.trim() || fetchedScript || undefined;

  /**
   * Voices load asynchronously in Chrome: the first getVoices() returns an
   * empty list and the real one arrives with voiceschanged. Checking only once
   * would hide the player from every learner who loads the page cold.
   */
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const check = () => {
      if ('speechSynthesis' in window) {
        setCanSpeak(true);
      }
    };
    check();
    window.speechSynthesis.addEventListener('voiceschanged', check);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', check);
  }, []);

  const cancelPlayback = useCallback(() => {
    generation.current += 1;
    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
      utteranceRef.current = null;
      window.speechSynthesis?.cancel();
    }
    const context = contextRef.current;
    contextRef.current = null;
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }, []);

  useEffect(() => {
    cancelPlayback();
    setSpeaking(false);
    setError(null);
    setProgress(0);
    setFinished(false);
    return cancelPlayback;
  }, [questionId, audioTranscript, audioUrl, cancelPlayback]);

  // A stored recording that will not load (its file is missing) is read by
  // the server's voice instead, which sends sound only, never the script.
  const [recordingBroken, setRecordingBroken] = useState(false);

  useEffect(() => {
    setFetchedScript(null);
    setPlayed(false);
    setRecordingBroken(false);
  }, [questionId]);

  const stop = useCallback(() => {
    cancelPlayback();
    setSpeaking(false);
    setProgress(0);
  }, [cancelPlayback]);
  useEffect(() => onRecordingStarted(stop), [stop]);

  const speak = useCallback(async () => {
    if (!window.speechSynthesis || oncePlayed) return;
    let text = script;
    if (!text && scriptOnRequest && playbackUrl) {
      // Speech starts after the fetch, outside the tap, which iOS refuses
      // unless the tap has unlocked it.
      unlockAudio();
      try {
        const data = await api.get<{ script: string }>(playbackUrl);
        text = data.script?.trim();
        setFetchedScript(text || null);
      } catch {
        setError("The audio couldn't load. Please try again.");
        return;
      }
    }
    if (!text) return;
    cancelPlayback();
    window.speechSynthesis.cancel();
    announcePromptPlaying();
    const run = generation.current;
    setError(null);
    setSpeaking(true);
    setPlayed(true);
    setFinished(false);
    setProgress(0);
    // Speaker labels are not read aloud: each turn is spoken without its label,
    // in its speaker's own voice. Split markers rather than asking the voice to
    // pronounce "beep". All other text is preserved; changing the script would
    // change what the learner hears.
    const turns = splitTurns(text);
    const language = lang ?? scriptLanguage(text);
    const voiceFor = assignVoices(turns.map(turn => turn.speaker), window.speechSynthesis.getVoices(), language);
    const segments: string[] = [];
    const speakers: (string | null)[] = [];
    for (let round = 0; round < repeat; round++) {
      if (round > 0) {
        segments.push(PAUSE_SEGMENT);
        speakers.push(null);
      }
      for (const turn of turns) {
        for (const part of turn.text.split(/(\[beep\])/gi).filter(piece => piece.trim())) {
          // Chrome cuts long utterances off part-way, so speech goes sentence
          // by sentence; a beep marker stays a segment of its own.
          const pieces = /^\[beep\]$/i.test(part.trim()) ? [part] : splitSentences(part);
          for (const piece of pieces) {
            segments.push(piece);
            speakers.push(turn.speaker);
          }
        }
      }
    }
    // Where each segment starts, so a word boundary inside one maps onto the
    // whole script for the progress bar.
    const total = segments.reduce((sum, part) => sum + (part === PAUSE_SEGMENT ? 0 : part.length), 0) || 1;
    const starts: number[] = [];
    segments.reduce((sum, part, i) => ((starts[i] = sum), sum + (part === PAUSE_SEGMENT ? 0 : part.length)), 0);
    // Whether the voice has said anything yet. A voice that never starts does
    // not work in this browser (Brave's shields can do this), and Chrome's
    // online voices can drop out part-way; either way the server's voice takes
    // over, and as the recording was not heard through, the one play is not used up.
    let anyStarted = false;
    const fail = () => {
      if (run !== generation.current) return;
      cancelPlayback();
      setSpeaking(false);
      if (spokenUrl) {
        markBrowserVoiceBroken();
        setPlayed(false);
        setProgress(0);
        setVoiceFailed(true);
        return;
      }
      setError("The audio couldn't play. Check your sound is on and try again.");
    };
    let quiet = 0;
    const watchdog = setInterval(() => {
      if (run !== generation.current || anyStarted) {
        clearInterval(watchdog);
        return;
      }
      const synth = window.speechSynthesis;
      quiet = synth.speaking || synth.pending ? 0 : quiet + 1;
      if (quiet >= 4) {
        clearInterval(watchdog);
        fail();
      }
    }, 500);
    try {
      if (segments.some(part => /^\[beep\]$/i.test(part))) {
        // Create/resume on the Play gesture, not later inside a speech callback.
        const context = new AudioContext();
        contextRef.current = context;
        await context.resume();
        if (run !== generation.current) return;
      }
      const next = (index: number) => {
        if (run !== generation.current) return;
        const segment = segments[index];
        if (!segment) {
          cancelPlayback();
          setSpeaking(false);
          setProgress(1);
          setFinished(true);
          onFinishedRef.current?.();
          return;
        }
        setProgress(starts[index] / total);
        try {
          if (segment === PAUSE_SEGMENT) {
            setTimeout(() => next(index + 1), REPEAT_GAP_MS);
            return;
          }
          if (/^\[beep\]$/i.test(segment)) {
            const context = contextRef.current;
            if (!context || context.state !== 'running') { fail(); return; }
            const tone = context.createOscillator();
            const gain = context.createGain();
            tone.frequency.value = 1000;
            gain.gain.setValueAtTime(0, context.currentTime);
            gain.gain.linearRampToValueAtTime(0.12, context.currentTime + 0.01);
            gain.gain.setValueAtTime(0.12, context.currentTime + 0.3);
            gain.gain.linearRampToValueAtTime(0, context.currentTime + 0.35);
            tone.connect(gain);
            gain.connect(context.destination);
            tone.onended = () => {
              tone.disconnect();
              gain.disconnect();
              next(index + 1);
            };
            tone.start();
            tone.stop(context.currentTime + 0.35);
            return;
          }
          const utterance = new SpeechSynthesisUtterance(segment.trim());
          const voices = window.speechSynthesis.getVoices();
          const voice = voiceFor.get(speakers[index]) ??
            voices.find(candidate => candidate.lang.startsWith(FALLBACK_LANG[language])) ??
            voices.find(candidate => candidate.lang.startsWith(language));
          if (voice) utterance.voice = voice;
          utterance.lang = voice?.lang ?? FALLBACK_LANG[language];
          utterance.rate = 0.95 * speedRef.current;
          utterance.volume = volumeRef.current;
          utterance.onstart = () => {
            anyStarted = true;
          };
          utterance.onboundary = event => {
            if (run === generation.current) setProgress((starts[index] + event.charIndex) / total);
          };
          utterance.onend = () => next(index + 1);
          utterance.onerror = fail;
          utteranceRef.current = utterance;
          window.speechSynthesis.speak(utterance);
        } catch { fail(); }
      };
      next(0);
    } catch { fail(); }
  }, [script, scriptOnRequest, playbackUrl, spokenUrl, oncePlayed, cancelPlayback, repeat, lang]);

  const frenchVoice = lang === 'fr' && browserVoice === 'ready' && hasBrowserVoice('fr');
  const recorded = Boolean(audioUrl && !(recordingBroken && (spokenUrl || (frenchVoice && script))));

  // A device can have voices and still none in the script's language: many
  // Windows PCs have no Korean voice, and an English one reading Hangul says
  // nothing a learner can use. The server's voice speaks it instead.
  const language = lang ?? (script ? scriptLanguage(script) : 'en');
  const noVoiceForScript =
    browserVoice === 'ready' &&
    language !== 'en' &&
    !window.speechSynthesis.getVoices().some(voice => voice.lang.toLowerCase().startsWith(language));
  // A browser that cannot speak gets the same script spoken on the server.
  const serverSpoken = Boolean((recordingBroken || !canSpeak || browserVoice === 'none' || voiceFailed || noVoiceForScript) && spokenUrl);
  const browserSpoken = !recorded && !serverSpoken && canSpeak && Boolean(script || scriptOnRequest);

  const voiceStartsIn = useAutoPlay(browserSpoken ? autoPlayAfter : undefined, () => {
    if (!played) void speak();
  }, questionId);

  const transcriptFooter = (
    <TranscriptSection
      allowTranscript={allowTranscript}
      script={script}
      highlights={highlights}
      questionId={questionId}
      scriptUrl={playbackUrl}
      onScriptFetched={text => setFetchedScript(text)}
      beside={beside}
    />
  );

  if (audioUrl && recorded) {
    return (
      <RecordedAudio
        src={audioUrl}
        onLoadError={() => setRecordingBroken(true)}
        title={title}
        questionId={questionId}
        singlePlay={singlePlay && !allowTranscript}
        fixedSpeed={fixedSpeed}
        repeat={repeat}
        autoPlayAfter={autoPlayAfter}
        onFinished={() => onFinishedRef.current?.()}
        footer={transcriptFooter}
      />
    );
  }

  if (!script && !scriptOnRequest && !recordingBroken) return beside ? <div className={HELP_ROW}>{beside}</div> : null;

  if (serverSpoken && spokenUrl) {
    return (
      <ServerSpokenAudio
        listUrl={spokenUrl}
        title={title}
        questionId={questionId}
        singlePlay={singlePlay && !allowTranscript}
        repeat={repeat}
        autoPlayAfter={autoPlayAfter}
        onFinished={() => onFinishedRef.current?.()}
        footer={transcriptFooter}
      />
    );
  }

  // A missing speech API is different from voices still loading.
  if (!canSpeak || (lang === 'fr' && !frenchVoice && browserVoice !== 'checking')) {
    return (
      <div className="p-4 rounded-xl bg-primary/[0.05] space-y-1.5">
        <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Volume2 className="w-4 h-4 text-muted-foreground" /> Listen
        </span>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Audio can't play on this device. Try opening Prepyo in Chrome or Edge.
        </p>
        {transcriptFooter}
      </div>
    );
  }

  return (
    <VoicePanel
      playing={speaking}
      progress={progress}
      status={
        speaking
          ? 'Listen carefully…'
          : voiceStartsIn !== null && !played
            ? beginningIn(voiceStartsIn)
          : oncePlayed
            ? notes.done
            : finished
              ? 'Finished · play it again any time'
              : singlePlay
                ? notes.ready
                : ''
      }
      onToggle={speaking ? stop : speak}
      disabled={oncePlayed}
      toggleLabel={speaking ? `Stop reading ${title}` : `Play ${title}`}
      toggleIcon={speaking ? 'pause' : 'play'}
      speed={speed}
      onSpeedChange={setSpeed}
      volume={volume}
      onVolumeChange={setVolume}
      footer={
        <>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          {transcriptFooter}
        </>
      }
    />
  );
}

/**
 * Whether the browser has a voice to speak with: 'checking' while voices may
 * still be loading (Chrome delivers them late), 'ready' once one exists, and
 * 'none' when the API is missing or no voice has appeared after a short wait.
 */
function useBrowserVoice(): 'checking' | 'ready' | 'none' {
  const [state, setState] = useState<'checking' | 'ready' | 'none'>(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis || browserVoiceBroken()) return 'none';
    return window.speechSynthesis.getVoices?.().length ? 'ready' : 'checking';
  });
  useEffect(() => {
    if (state !== 'checking' || typeof window === 'undefined' || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const check = () => {
      if (synth.getVoices?.().length) setState('ready');
    };
    synth.addEventListener?.('voiceschanged', check);
    const timer = setTimeout(() => setState(current => (current === 'checking' ? 'none' : current)), 1500);
    return () => {
      synth.removeEventListener?.('voiceschanged', check);
      clearTimeout(timer);
    };
  }, [state]);
  return state;
}

interface SpokenSegment {
  id: string;
  url: string;
  speaker?: string;
}

/**
 * The script spoken on the server, played clip by clip. Each clip is one short
 * piece in its speaker's voice; the next is fetched while one plays, so the
 * recording runs on without gaps.
 */
function ServerSpokenAudio({
  listUrl,
  title,
  questionId,
  singlePlay,
  repeat = 1,
  autoPlayAfter,
  onFinished,
  footer,
}: {
  listUrl: string;
  title: string;
  questionId?: string;
  singlePlay: boolean;
  repeat?: number;
  autoPlayAfter?: number;
  onFinished: () => void;
  footer?: React.ReactNode;
}) {
  const notes = playNotes(repeat);
  const playbackRef = useRef<Playback | null>(null);
  const run = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(1);
  speedRef.current = speed;

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    speedRef.current = newSpeed;
    playbackRef.current?.setSpeed?.(newSpeed);
  };
  const [volume, setVolume] = useState(1);
  const volumeRef = useRef(1);
  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    volumeRef.current = newVolume;
    playbackRef.current?.setVolume?.(newVolume);
  };

  useEffect(() => {
    run.current += 1;
    playbackRef.current?.stop();
    setPlaying(false);
    setProgress(0);
    setFinished(false);
    setStarted(false);
    setError(null);
  }, [listUrl, questionId]);

  useEffect(() => () => {
    run.current += 1;
    playbackRef.current?.stop();
  }, []);

  const stop = () => {
    run.current += 1;
    playbackRef.current?.stop();
    setPlaying(false);
  };
  const stopRef = useRef(stop);
  stopRef.current = stop;
  useEffect(() => onRecordingStarted(() => stopRef.current()), []);

  const play = async () => {
    if (playing || loading || (singlePlay && finished)) return;
    // Before the fetch: iOS lets audio start only inside the tap.
    unlockAudio();
    const current = ++run.current;
    setError(null);
    setLoading(true);
    try {
      const data = await api.get<{ segments: SpokenSegment[] }>(listUrl);
      const segments = data.segments ?? [];
      if (current !== run.current) return;
      if (segments.length === 0) throw new Error('empty');
      announcePromptPlaying();
      setStarted(true);
      setPlaying(true);
      setFinished(false);
      for (let round = 0; round < repeat; round++) {
        if (round > 0) {
          await wait(REPEAT_GAP_MS);
          if (current !== run.current) return;
        }
        const playback = playClips(segments, fraction => {
          if (current === run.current) setProgress((round + fraction) / repeat);
        }, speedRef.current);
        playback.setVolume?.(volumeRef.current);
        playbackRef.current = playback;
        await playback.done;
        if (current !== run.current) return;
      }
      setProgress(1);
      setFinished(true);
      onFinished();
    } catch (err) {
      if (err instanceof StoppedError) return;
      if (current === run.current) {
        setError("The audio couldn't play. Check your connection and try again, or open Prepyo in Chrome or Edge.");
        if (!singlePlay) setStarted(false);
      }
    } finally {
      if (current === run.current) {
        setPlaying(false);
        setLoading(false);
      }
    }
  };

  const startsIn = useAutoPlay(autoPlayAfter, () => {
    if (!started) void play();
  }, `${listUrl}|${questionId}`);

  const locked = singlePlay && finished;
  return (
    <VoicePanel
      playing={playing}
      progress={progress}
      status={
        loading && !playing
          ? 'Preparing the recording…'
          : playing
            ? 'Listen carefully…'
          : startsIn !== null && !started
            ? beginningIn(startsIn)
            : locked
              ? notes.done
              : finished
                ? 'Finished · play it again any time'
                : singlePlay
                  ? notes.ready
                  : ''
      }
      onToggle={() => void (playing ? stop() : play())}
      disabled={locked || loading}
      toggleLabel={playing ? `Pause ${title}` : `Play ${title}`}
      toggleIcon={playing ? 'pause' : 'play'}
      speed={speed}
      onSpeedChange={handleSpeedChange}
      volume={volume}
      onVolumeChange={handleVolumeChange}
      footer={
        <>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          {footer}
        </>
      }
    />
  );
}

/** A real recording, in the same voice panel, with true position from the file. */
function RecordedAudio({
  src,
  title,
  questionId,
  singlePlay = false,
  fixedSpeed = false,
  repeat = 1,
  autoPlayAfter,
  onFinished,
  onLoadError,
  footer,
}: {
  src: string;
  title: string;
  questionId?: string;
  singlePlay?: boolean;
  fixedSpeed?: boolean;
  repeat?: number;
  autoPlayAfter?: number;
  onFinished: () => void;
  onLoadError?: () => void;
  /** Shown under the player, as the transcript is once the answer is in. */
  footer?: React.ReactNode;
}) {
  const notes = playNotes(repeat);
  const audioRef = useRef<HTMLAudioElement>(null);
  // Which run of a repeated recording is playing, from 0.
  const round = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    round.current = 0;
    setPlaying(false);
    setProgress(0);
    setElapsed(0);
    setFinished(false);
    setError(null);
  }, [src, questionId]);

  // The pause between two runs; a recording starting cancels the second run too.
  const gapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(gapTimer.current), []);
  useEffect(
    () =>
      onRecordingStarted(() => {
        clearTimeout(gapTimer.current);
        audioRef.current?.pause();
        setPlaying(false);
      }),
    [],
  );

  const started = progress > 0 || playing || finished;
  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      return;
    }
    // Finished single-play recording cannot be replayed before submission
    if (singlePlay && finished) return;
    setError(null);
    if (finished) round.current = 0;
    audio.play().catch(() => setError("The audio couldn't play. Check your sound is on and try again."));
  };

  const startsIn = useAutoPlay(autoPlayAfter, () => {
    if (!started) toggle();
  }, `${src}|${questionId}`);

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => {
          announcePromptPlaying();
          if (audioRef.current) audioRef.current.playbackRate = speed;
          setPlaying(true);
          setFinished(false);
        }}
        onPause={() => setPlaying(false)}
        onEnded={event => {
          if (round.current + 1 < repeat) {
            // Another run: stay "playing" through the gap so a single-play
            // recording cannot be restarted in between.
            round.current += 1;
            const el = event.currentTarget;
            setPlaying(true);
            gapTimer.current = setTimeout(() => {
              el.currentTime = 0;
              el.play().catch(() => setError("The audio couldn't play. Check your sound is on and try again."));
            }, REPEAT_GAP_MS);
            return;
          }
          setPlaying(false);
          setFinished(true);
          setProgress(1);
          onFinished();
        }}
        onLoadedMetadata={event => {
          const length = event.currentTarget.duration;
          if (Number.isFinite(length)) setDuration(length);
        }}
        onTimeUpdate={event => {
          const el = event.currentTarget;
          setElapsed(el.currentTime);
          if (el.duration) setProgress((round.current + el.currentTime / el.duration) / repeat);
        }}
        onError={() => {
          setError("The audio couldn't load. Please try again.");
          onLoadError?.();
        }}
        className="hidden"
      />
      <VoicePanel
        playing={playing}
        progress={progress}
        status={
          playing
            ? 'Listen carefully…'
            : startsIn !== null && !started
              ? beginningIn(startsIn)
            : singlePlay && finished
              ? notes.done
              : finished
                ? 'Finished · play it again any time'
                : progress > 0
                  ? 'Paused'
                  : singlePlay
                    ? notes.ready
                    : ''
        }
        onToggle={toggle}
        disabled={singlePlay && finished}
        toggleLabel={playing ? `Pause ${title}` : `Play ${title}`}
        toggleIcon={playing ? 'pause' : 'play'}
        speed={speed}
        onSpeedChange={fixedSpeed ? undefined : setSpeed}
        elapsed={elapsed}
        duration={duration}
        volume={volume}
        onVolumeChange={setVolume}
        footer={
          (error || footer) && (
            <>
              {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
              {footer}
            </>
          )
        }
      />
    </>
  );
}

// Slower speeds help a beginner catch every word.
export const SPEED_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

interface VoicePanelProps {
  /** The control can no longer be used, as after a recording's one play. */
  disabled?: boolean;
  playing: boolean;
  progress: number;
  status: string;
  onToggle: () => void;
  toggleLabel: string;
  toggleIcon: 'play' | 'stop' | 'pause';
  speed?: number;
  onSpeedChange?: (speed: number) => void;
  footer?: React.ReactNode;
  /** The heading beside the speaker icon. */
  label?: string;
  /** Seconds played and the recording's length, where the audio knows them (a stored recording). */
  elapsed?: number;
  duration?: number;
  /** 0 to 1; the bar player shows a slider when given. */
  volume?: number;
  onVolumeChange?: (volume: number) => void;
}

const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * The listening panel, laid out as the mocks show a recording: the play button
 * and a large status line, centred, over a radio-style signal that fills in as
 * the audio plays and follows the live sound where the browser can read it.
 * Practice keeps the button (the learner starts it), speed and transcript.
 */
export function VoicePanel({
  disabled = false,
  playing,
  progress,
  status,
  onToggle,
  toggleLabel,
  toggleIcon,
  speed = 1,
  onSpeedChange,
  footer,
  label = 'Listen',
  elapsed,
  duration,
  volume,
  onVolumeChange,
}: VoicePanelProps) {
  const Icon = toggleIcon === 'play' ? Play : toggleIcon === 'pause' ? Pause : Square;
  const layout = React.useContext(PlayerLayoutContext);
  const [levels, setLevels] = useState<number[] | null>(null);
  useEffect(() => {
    if (!playing || layout !== 'full') return;
    const stop = watchClipLevels(40, setLevels);
    return () => {
      stop();
      setLevels(null);
    };
  }, [playing, layout]);

  const speedSelect = onSpeedChange && (
    <div className="relative group ml-auto inline-flex shrink-0 items-center">
      <select
        value={speed}
        onChange={e => onSpeedChange(Number(e.target.value))}
        aria-label="Playback speed"
        title="Audio playback speed"
        className="appearance-none cursor-pointer rounded-full bg-muted/70 hover:bg-muted px-3 py-1 pr-6 text-xs font-semibold font-mono text-foreground hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-all"
      >
        {SPEED_OPTIONS.map(s => (
          <option key={s} value={s} className="bg-background text-foreground font-sans font-medium">
            {s}x
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
    </div>
  );

  if (layout === 'bar') {
    const fill = `${Math.round(Math.min(1, Math.max(0, progress)) * 1000) / 10}%`;
    const timed = duration != null && duration > 0;
    return (
      <div className="space-y-2">
        {/* One bordered row: play, the time and a progress line, speed, volume. */}
        <div className="flex items-center gap-3 rounded-xl border border-primary/30 px-3 py-2.5 sm:gap-4 sm:px-4">
          <button
            type="button"
            onClick={onToggle}
            disabled={disabled}
            aria-label={toggleLabel}
            title={toggleLabel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon className={`h-4 w-4 fill-current ${toggleIcon === 'play' ? 'ml-0.5' : ''}`} />
          </button>
          <p className="sr-only" aria-live="polite">
            {status || label}
          </p>
          <div className="min-w-0 flex-1">
            {/* Without a known length (a voice reading the script) the status takes the time's place. */}
            <div className="flex items-center justify-between gap-2 text-xs font-medium tabular-nums text-foreground">
              <span className="truncate">{timed ? clock(elapsed ?? 0) : status || clock(0)}</span>
              {timed && <span>{clock(duration)}</span>}
            </div>
            <div className="relative mt-1.5 h-1.5 rounded-full bg-primary/15" aria-hidden>
              <div className="h-full rounded-full bg-primary" style={{ width: fill }} />
              <span className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-background shadow-sm" style={{ left: fill }} />
            </div>
          </div>
          {speedSelect}
          {onVolumeChange && (
            <label className="hidden shrink-0 items-center gap-2 sm:flex">
              <Volume2 className="h-4 w-4 text-primary" aria-hidden />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume ?? 1}
                onChange={e => onVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="w-20 cursor-pointer accent-primary"
              />
            </label>
          )}
        </div>
        {footer && <div className="w-full space-y-2">{footer}</div>}
      </div>
    );
  }

  if (layout === 'button') {
    return (
      <div className="space-y-2">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onToggle}
            disabled={disabled}
            aria-label={toggleLabel}
            title={toggleLabel}
            className={`flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-40 ${
              playing ? 'ring-4 ring-primary/15' : ''
            }`}
          >
            <Icon className={`h-4 w-4 fill-current ${toggleIcon === 'play' ? 'ml-0.5' : ''}`} />
          </button>
          <p className="sr-only" aria-live="polite">
            {status || label}
          </p>
        </div>
        {footer && <div className="w-full space-y-2">{footer}</div>}
      </div>
    );
  }

  return (
    // Same tinted box as the passage above it, so the player reads as part of the question.
    <div className="space-y-3 rounded-xl bg-primary/[0.04] px-3 py-3 sm:px-4">
      {/* One row, kept together: play, the signal, then speed at the far end. */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={toggleLabel}
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-primary-foreground transition-all active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-40 bg-primary hover:scale-105 ${
            playing ? 'ring-8 ring-primary/15' : 'shadow-md'
          }`}
        >
          <Icon className={`h-5 w-5 fill-current ${toggleIcon === 'play' ? 'ml-0.5' : ''}`} />
        </button>
        {/* The button and the signal say it all on screen; the words are for screen readers. */}
        <p className="sr-only" aria-live="polite">
          {status || label}
        </p>

        <div className="flex items-center">
          {/* Played once and done: the signal settles into a flat line. */}
          {disabled ? (
            <div className="h-[3px] w-64 rounded-full bg-primary/30" aria-hidden />
          ) : (
            <SignalBars progress={playing || progress > 0 ? progress : 1} playing={playing} levels={levels} className="h-12" />
          )}
        </div>

        {speedSelect}
      </div>

      {footer && <div className="w-full space-y-2">{footer}</div>}
    </div>
  );
}

interface TranscriptSectionProps {
  allowTranscript?: boolean;
  script?: string;
  highlights?: string[];
  questionId?: string;
  scriptUrl?: string;
  onScriptFetched?: (script: string) => void;
  beside?: React.ReactNode;
}

function TranscriptSection({
  allowTranscript = false,
  script,
  highlights,
  questionId,
  scriptUrl,
  onScriptFetched,
  beside,
}: TranscriptSectionProps) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [fetchedScript, setFetchedScript] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    setShowTranscript(false);
    setFetchedScript(null);
    setFetchError(null);
    setLoading(false);
    // Not on `script`: fetching it changes it, which would close the panel just opened.
  }, [questionId]);

  if (!allowTranscript) return beside ? <div className={HELP_ROW}>{beside}</div> : null;

  const currentScript = script?.trim() || fetchedScript?.trim() || '';

  const handleToggle = async () => {
    if (showTranscript) {
      setShowTranscript(false);
      return;
    }
    if (currentScript) {
      setShowTranscript(true);
      return;
    }
    const url = scriptUrl ?? (questionId ? `/questions/${questionId}/playback` : undefined);
    if (!url) {
      setShowTranscript(true);
      return;
    }
    setLoading(true);
    setFetchError(null);
    try {
      const data = await api.get<{ script: string }>(url);
      const text = data.script?.trim();
      if (text) {
        setFetchedScript(text);
        onScriptFetched?.(text);
        setShowTranscript(true);
      } else {
        setShowTranscript(true);
      }
    } catch {
      setFetchError('Transcript is not available for this audio.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${HELP_ROW} pt-1`}>
      <div>
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        aria-expanded={showTranscript}
        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60"
      >
        {loading ? (
          <span className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : (
          <FileText className="w-3.5 h-3.5 text-primary" />
        )}
        <span>{loading ? 'Loading transcript…' : showTranscript ? 'Hide transcript' : 'Show transcript'}</span>
      </button>

      {fetchError && <p role="alert" className="text-xs text-destructive">{fetchError}</p>}

      {showTranscript && (
        <div className="rounded-xl bg-card border border-border/80 p-4 sm:p-5 text-sm sm:text-[15px] font-normal not-italic text-foreground leading-relaxed sm:leading-7 whitespace-pre-line shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5 select-none border-b border-border/40 pb-2">
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span>Audio Transcript</span>
          </div>
          <div className="text-foreground/90 font-sans">
            {currentScript ? (
              <ScriptText text={currentScript} highlights={highlights} />
            ) : (
              <span className="text-muted-foreground italic">The transcript will appear once the recording has been played.</span>
            )}
          </div>
        </div>
      )}
      </div>
      {beside}
    </div>
  );
}

/**
 * Clean up hard-wrapped script lines from database text so paragraphs flow
 * naturally across the full width, while preserving real paragraph breaks
 * and dialogue speaker turns.
 */
function formatTranscriptText(raw: string): string {
  if (!raw) return '';
  const paragraphs = raw.split(/\r?\n\s*\r?\n/);
  return paragraphs
    .map(para => {
      const lines = para.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length <= 1) return para.trim();
      const isDialogue = lines.some(l => /^([A-Z][a-zA-Z0-9\s]{0,15}|남|여|남자|여자|Speaker\s*\d*):/i.test(l));
      if (isDialogue) {
        return lines.join('\n');
      }
      return lines.join(' ');
    })
    .join('\n\n');
}

/** Colours for speakers, in the order they first speak. */
const SPEAKER_COLOURS = [
  'bg-blue-500/10 text-blue-700 ring-blue-500/25 dark:text-blue-300',
  'bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300',
  'bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300',
  'bg-amber-500/10 text-amber-800 ring-amber-500/25 dark:text-amber-300',
  'bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:text-rose-300',
  'bg-cyan-500/10 text-cyan-700 ring-cyan-500/25 dark:text-cyan-300',
];

// A speaker label: "Alex:", "Speaker 2:", "Man:", "남:", "男:" at the start of
// a line or after the end of a sentence.
const SPEAKER_LABEL =
  /(?<=^|\n\s*|[.!?。？！"”)]\s+)((?:[A-Z][a-zA-Z]{1,15}(?: [A-Z0-9][a-zA-Z0-9]{0,10})?)|남자|여자|남|여|男|女):[ \t]*/gu;

type Turn = { speaker: string; text: string };

/** A script read by several people, split into turns; null when it is one voice. */
export function dialogueTurns(text: string): Turn[] | null {
  const matches = Array.from(text.matchAll(SPEAKER_LABEL));
  if (matches.length < 2 || matches[0].index !== text.search(/\S/)) return null;
  const speakers = new Set(matches.map(m => m[1]));
  if (speakers.size < 2 || speakers.size > SPEAKER_COLOURS.length) return null;
  return matches.map((m, i) => {
    const from = (m.index ?? 0) + m[0].length;
    const to = i + 1 < matches.length ? matches[i + 1].index ?? text.length : text.length;
    return { speaker: m[1], text: text.slice(from, to).replace(/\s+/g, ' ').trim() };
  }).filter(turn => turn.text);
}

/** Text with each answer marked, so the learner sees where it was said. */
function highlighted(text: string, words: string[]): ReactNode {
  if (!words.length) return text;
  const alternatives = words
    .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length)
    .join('|');
  const parts = text.split(new RegExp(`(?<![\\p{L}\\p{N}])(${alternatives})(?![\\p{L}\\p{N}])`, 'giu'));
  return parts.map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded px-1.5 py-0.5 not-italic font-semibold bg-primary/15 text-primary border border-primary/20 dark:bg-primary/25 dark:text-primary-300">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** The transcript: a conversation as one turn a row with each speaker named, otherwise paragraphs. */
function ScriptText({ text, highlights = [] }: { text: string; highlights?: string[] }) {
  const words = highlights.map(word => word.trim()).filter(Boolean);
  const turns = dialogueTurns(text);
  if (!turns) return <>{highlighted(formatTranscriptText(text), words)}</>;
  const order: string[] = [];
  for (const turn of turns) if (!order.includes(turn.speaker)) order.push(turn.speaker);
  return (
    <ol className="space-y-3 whitespace-normal" data-testid="dialogue-transcript">
      {turns.map((turn, i) => (
        <li key={i} className="flex items-start gap-3">
          <span
            className={`mt-0.5 inline-flex min-w-[4.5rem] shrink-0 justify-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${SPEAKER_COLOURS[order.indexOf(turn.speaker)]}`}
          >
            {turn.speaker}
          </span>
          <p className="min-w-0 flex-1 leading-7">{highlighted(turn.text, words)}</p>
        </li>
      ))}
    </ol>
  );
}
