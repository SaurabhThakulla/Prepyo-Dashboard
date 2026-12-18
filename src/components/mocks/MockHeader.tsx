import type { ReactNode } from 'react';
import { Clock } from 'lucide-react';
import FullscreenButton from '@/components/layout/FullscreenButton';

interface MockHeaderProps {
  /** A few letters in the round badge: "P2", "R", "W". */
  code: string;
  title: string;
  subtitle: string;
  /** Seconds left on the paper; no time box without it. */
  secondsLeft?: number;
  answered?: { done: number; total: number };
  /** Anything else on the right, before the clock. */
  actions?: ReactNode;
  /** A second row in the bar, such as the phone's Passage / Questions switch. */
  below?: ReactNode;
  /** Negative margins that cancel the parent's padding, so the bar runs edge to edge. */
  className?: string;
}

/**
 * The blue test bar at the top of every IELTS mock paper (the footer's blue), kept in view as the page
 * scrolls: the paper and where the learner is on the left, then how many are
 * answered, the time left and full screen. Leaving is in the bar at the bottom
 * (TestFooter).
 */
export default function MockHeader({ code, title, subtitle, secondsLeft, answered, actions, below, className = '' }: MockHeaderProps) {
  const lowTime = secondsLeft !== undefined && secondsLeft <= 300;
  const left = Math.max(0, secondsLeft ?? 0);
  // Phones show where the learner is ("Part 1 of 4") and leave the rest of the line out.
  const [place, ...rest] = subtitle.split(' • ');
  return (
    <div className={`dark test-bar sticky top-0 z-30 px-4 py-2.5 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.35)] sm:px-6 lg:px-8 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden h-10 min-w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 px-2 text-xs font-bold text-primary-foreground shadow-md sm:inline-flex sm:h-11 sm:min-w-11 sm:text-sm">
            {code}
          </span>
          <div className="min-w-0">
            <h1 className="line-clamp-2 font-display text-sm font-bold leading-tight text-primary sm:line-clamp-1 sm:text-lg">{title}</h1>
            <p className="truncate text-xs text-muted-foreground">
              {place}
              {rest.length > 0 && <span className="hidden sm:inline"> • {rest.join(' • ')}</span>}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {answered && (
            <div className="hidden rounded-xl bg-muted px-3 py-1.5 text-center leading-tight sm:block">
              <p className="text-[11px] text-muted-foreground">Answered</p>
              <p className={`text-sm font-bold tabular-nums ${answered.done === answered.total ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'}`}>
                {answered.done} / {answered.total}
              </p>
            </div>
          )}
          {actions}
          {secondsLeft !== undefined && (
            <div
              className={`flex items-center gap-2 rounded-xl px-3 py-1.5 ${
                lowTime ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300' : 'bg-primary/[0.07] text-primary'
              }`}
            >
              <Clock className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
              <div className="leading-tight">
                <p className="sr-only text-[11px] text-muted-foreground sm:not-sr-only">Time left</p>
                <p className="font-mono text-sm font-bold tabular-nums">
                  {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
                </p>
              </div>
            </div>
          )}
          <FullscreenButton tone="onPrimary" />
        </div>
      </div>
      {below}
    </div>
  );
}
