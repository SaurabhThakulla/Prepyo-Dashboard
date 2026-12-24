import danfeProud from '@/assets/danfe-proud.svg';

// Sparkles around the circle: position (% of the box), size (px), colour and when each twinkles.
const SPARKS = [
  { top: 6, left: 14, size: 18, color: '#FBBF24', delay: 0.2 },
  { top: 2, left: 74, size: 14, color: '#38BDF8', delay: 0.9 },
  { top: 40, left: 92, size: 20, color: '#F472B6', delay: 0.5 },
  { top: 82, left: 80, size: 14, color: '#FBBF24', delay: 1.3 },
  { top: 86, left: 10, size: 16, color: '#34D399', delay: 0.7 },
  { top: 44, left: -2, size: 13, color: '#A78BFA', delay: 1.6 },
];

/** Proud Danfe for a finished lesson or round of words: pops in, bobs, with a glow, turning rays and twinkling sparkles. */
export default function ProudDanfe() {
  return (
    <div className="relative flex h-44 w-44 items-center justify-center" aria-hidden>
      <span
        className="proud-rays absolute inset-0 rounded-full dark:hidden"
        style={{
          backgroundImage:
            'repeating-conic-gradient(from 0deg, rgba(251,191,36,0.28) 0deg 10deg, transparent 10deg 30deg)',
          maskImage: 'radial-gradient(circle, black 35%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(circle, black 35%, transparent 70%)',
        }}
      />
      <span className="proud-glow absolute h-28 w-28 rounded-full bg-sky-300/60 dark:bg-white/20" />
      <span className="proud-pop relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-sky-100 dark:bg-sky-950 ring-4 ring-white dark:ring-white/10 shadow-xl shadow-sky-500/25">
        <img src={danfeProud} alt="" className="proud-bob h-full w-full" />
      </span>
      {SPARKS.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="proud-spark absolute"
          style={{ top: `${s.top}%`, left: `${s.left}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        >
          <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z" fill={s.color} />
        </svg>
      ))}
    </div>
  );
}
