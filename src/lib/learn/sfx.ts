/**
 * Short sound effects for lessons, synthesised in the browser (no files to
 * load): a bright two-note chime for a right answer, a soft low "bonk" for a
 * wrong one, a pop for each pair matched and a little fanfare at the end.
 * The mobile app plays the same notes (prepyo-mobile LessonSfx.tsx keeps a copy).
 */
export type Sfx = 'right' | 'wrong' | 'pop' | 'done';

type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth';
/** [frequency Hz, start s, length s, wave, volume 0-1, slide to Hz] */
type Note = [number, number, number, Wave, number, number?];

export const SFX_NOTES: Record<Sfx, Note[]> = {
  right: [
    [1046.5, 0, 0.12, 'triangle', 0.22],
    [1568, 0.09, 0.26, 'triangle', 0.22],
    [3136, 0.09, 0.2, 'sine', 0.05],
  ],
  wrong: [
    [220, 0, 0.16, 'square', 0.07, 180],
    [165, 0.13, 0.28, 'square', 0.07, 130],
  ],
  pop: [[1318.5, 0, 0.08, 'sine', 0.18, 1760]],
  done: [
    [523.25, 0, 0.14, 'triangle', 0.2],
    [659.25, 0.12, 0.14, 'triangle', 0.2],
    [783.99, 0.24, 0.14, 'triangle', 0.2],
    [1046.5, 0.36, 0.5, 'triangle', 0.24],
    [2093, 0.36, 0.4, 'sine', 0.05],
  ],
};

let ctx: AudioContext | null = null;

export function playSfx(kind: Sfx) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    for (const [freq, at, length, wave, volume, slideTo] of SFX_NOTES[kind]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, t0 + at);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + at + length);
      gain.gain.setValueAtTime(0.0001, t0 + at);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0 + at);
      osc.stop(t0 + at + length + 0.02);
    }
  } catch {
    // No Web Audio here (old browser, tests): the lesson works the same without sound.
  }
}
