import { ArrowLeft, X } from 'lucide-react';
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { createPortal } from 'react-dom';
import Danfe from '@/components/common/Danfe';
import { Button } from '@/components/ui/button';

/**
 * Portalled to <body> so it always covers the app. The admin preview mounts it
 * inside the admin page, where an ancestor's stacking context capped its
 * z-index below the app header and sidebar, leaving them showing over the top.
 */
export function OnboardingLayout({ children }: { children: ReactNode }) {
  const overlay = (
    <div
      className="fixed inset-0 z-[80] flex flex-col overflow-hidden bg-background text-foreground motion-safe:animate-in motion-safe:fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      {children}
    </div>
  );
  return typeof document === 'undefined' ? overlay : createPortal(overlay, document.body);
}

export function OnboardingProgress({
  current,
  total,
  onBack,
  onExit,
}: {
  current: number;
  total: number;
  /** Absent on the first screen. */
  onBack?: () => void;
  /** Shown only in admin preview mode, so the flow can be left mid-way. */
  onExit?: () => void;
}) {
  return (
    <header className="mx-auto flex w-full max-w-5xl shrink-0 items-center gap-3 px-4 py-4 sm:px-8 sm:py-6">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${onBack ? '' : 'invisible'}`}
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div
        className="h-3.5 flex-1 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={`Step ${current} of ${total}`}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
      {onExit && (
        <button
          type="button"
          onClick={onExit}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Exit preview
        </button>
      )}
    </header>
  );
}

/** Types `text` out letter by letter; at once for anyone who asked for less motion. */
function useTyped(text: string): number {
  const [typed, setTyped] = useState({ text, count: 0 });
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      setTyped({ text, count: text.length });
      return;
    }
    let count = 0;
    setTyped({ text, count });
    const timer = window.setInterval(() => {
      count += 1;
      setTyped({ text, count });
      if (count >= text.length) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [text]);
  return typed.text === text ? typed.count : 0;
}

/** Danfe and what he says. `centered` is the greeting: Danfe large and waving, the bubble above him; `happy` is a reply to an answer. */
export function DanfeSays({
  text,
  centered = false,
  happy = false,
  headingRef,
}: {
  text: string;
  centered?: boolean;
  happy?: boolean;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const count = useTyped(text);
  return (
    <div className={centered ? 'flex flex-col-reverse items-center gap-6' : 'flex items-center gap-4 sm:gap-5'}>
      <Danfe
        hello={centered}
        happy={happy}
        talking={count < text.length}
        cue={text}
        className={`shrink-0 ${centered ? 'h-64 sm:h-80' : 'h-28 sm:h-36'}`}
      />
      <div className="relative min-w-0 rounded-2xl border-2 border-border bg-card px-4 py-3 sm:px-5 sm:py-3.5">
        <span
          aria-hidden
          className={`absolute h-3.5 w-3.5 rotate-45 border-border bg-card ${
            centered ? '-bottom-[9px] left-1/2 -ml-[7px] border-b-2 border-r-2' : '-left-[9px] top-1/2 -mt-[7px] border-b-2 border-l-2'
          }`}
        />
        <h2
          ref={headingRef}
          id="onboarding-title"
          tabIndex={-1}
          aria-live="polite"
          className="font-display text-base font-bold leading-snug outline-none sm:text-xl"
        >
          <span className="sr-only">{text}</span>
          {/* The untyped rest keeps its room, so the bubble never changes size mid-sentence. */}
          <span aria-hidden>
            {text.slice(0, count)}
            <span className="opacity-0">{text.slice(count)}</span>
          </span>
        </h2>
      </div>
    </div>
  );
}

export function OptionCard({ selected, className = '', children, ...props }: { selected: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`relative rounded-2xl border-2 border-b-4 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0.5 active:border-b-2 active:mb-0.5 ${
        selected ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-muted/60'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export interface Choice<T extends string> {
  id: T;
  label: string;
  note?: string;
  icon?: ReactNode;
}

/** One question's answers: two across when there are many, one column when there are few. */
export function Choices<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`mx-auto grid w-full gap-3 ${options.length > 4 ? 'max-w-3xl sm:grid-cols-2' : 'max-w-lg'}`}
    >
      {options.map(option => (
        <OptionCard
          key={option.id}
          selected={value === option.id}
          onClick={() => onChange(option.id)}
          className="flex min-h-[4rem] items-center gap-4 px-4 py-3"
        >
          {option.icon && (
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center text-[1.75rem] leading-none">
              {option.icon}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className={`block text-base font-bold leading-snug ${value === option.id ? 'text-primary' : 'text-foreground'}`}>
              {option.label}
            </span>
            {option.note && <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{option.note}</span>}
          </span>
        </OptionCard>
      ))}
    </div>
  );
}

export function OnboardingFooter({ onContinue, disabled, label }: { onContinue: () => void; disabled: boolean; label: string }) {
  return (
    <footer className="shrink-0 border-t-2 border-border bg-background pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-5xl justify-end px-4 py-4 sm:px-8 sm:py-6">
        <Button
          onClick={onContinue}
          disabled={disabled}
          className="h-12 w-full rounded-2xl px-10 text-base font-extrabold sm:w-auto sm:min-w-[11rem] disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none"
        >
          {label}
        </Button>
      </div>
    </footer>
  );
}
