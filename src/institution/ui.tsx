// The building blocks the institution pages share, in the admin dashboard's style.
import React, { useCallback, useState } from 'react';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, ChevronDown, Info, LucideIcon, X } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ExamCode } from './api';

/** One colour family per meaning, used the same way in every card. */
export const TONES = {
  blue: {
    card: 'border-sky-500/25 bg-gradient-to-br from-sky-500/10 to-transparent',
    icon: 'bg-sky-500 text-white',
    text: 'text-sky-700 dark:text-sky-300',
    bar: 'bg-sky-500',
    soft: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  green: {
    card: 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 to-transparent',
    icon: 'bg-emerald-500 text-white',
    text: 'text-emerald-700 dark:text-emerald-300',
    bar: 'bg-emerald-500',
    soft: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  violet: {
    card: 'border-violet-500/25 bg-gradient-to-br from-violet-500/10 to-transparent',
    icon: 'bg-violet-500 text-white',
    text: 'text-violet-700 dark:text-violet-300',
    bar: 'bg-violet-500',
    soft: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
  amber: {
    card: 'border-amber-500/25 bg-gradient-to-br from-amber-500/10 to-transparent',
    icon: 'bg-amber-500 text-white',
    text: 'text-amber-700 dark:text-amber-300',
    bar: 'bg-amber-500',
    soft: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  rose: {
    card: 'border-rose-500/25 bg-gradient-to-br from-rose-500/10 to-transparent',
    icon: 'bg-rose-500 text-white',
    text: 'text-rose-700 dark:text-rose-300',
    bar: 'bg-rose-500',
    soft: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  },
} as const;
export type Tone = keyof typeof TONES;

/** Each exam keeps one colour everywhere, as on the admin dashboard. */
export const EXAM_TONE: Record<ExamCode, Tone> = { PTE: 'blue', IELTS: 'violet', EPS_TOPIK: 'green', JLPT: 'rose', CDS: 'amber' };

/**
 * The blue page header, edge to edge under the top bar like the learner pages: the
 * negative margins cancel the dashboard's padding (px-4 sm:px-6, py-5 lg:py-6).
 */
export const HERO =
  'relative -mx-4 -mt-5 overflow-hidden bg-gradient-to-br from-primary via-primary to-primary/75 px-4 py-6 text-primary-foreground sm:-mx-6 sm:px-6 sm:py-8 lg:-mt-6 lg:px-8';

/** The page's banner: what it is, and the actions that apply to the whole page. */
export function PageHero({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  subtitle,
  actions,
  children,
}: {
  eyebrow: string;
  eyebrowIcon: LucideIcon;
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className={HERO}>
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="min-w-0 space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide">
            <EyebrowIcon className="h-3.5 w-3.5" /> {eyebrow}
          </span>
          <h1 className="break-words font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && <div className="text-sm text-white/80">{subtitle}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="relative mt-6">{children}</div>}
    </header>
  );
}

/** A number with its meaning: a plain card, the tone only on the small icon and the bar. */
export function Kpi({
  icon: Icon,
  tone,
  label,
  value,
  note,
  progress,
  action,
  onClick,
  to,
  pressed,
}: {
  icon: LucideIcon;
  tone: Tone;
  label: string;
  value: React.ReactNode;
  note: React.ReactNode;
  progress?: number;
  action?: string;
  onClick?: () => void;
  to?: string;
  pressed?: boolean;
}) {
  const t = TONES[tone];
  const actionClass = `inline-flex items-center gap-0.5 whitespace-nowrap text-xs font-semibold hover:underline ${t.text}`;
  return (
    <Card className={`flex flex-col gap-2 p-4 shadow-none ${pressed ? 'border-primary ring-1 ring-primary' : ''}`}>
      <div className="flex items-center gap-2">
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${t.soft}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
        <span className="truncate text-xs font-medium text-muted-foreground">{label}</span>
      </div>
      <div className="font-display text-2xl font-medium tabular-nums text-foreground">{value}</div>
      {progress !== undefined && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/10">
          <div className={`h-full rounded-full ${t.bar}`} style={{ width: `${Math.max(0, Math.min(progress, 100))}%` }} />
        </div>
      )}
      <div className="mt-auto flex items-center justify-between gap-2">
        <span className="min-w-0 text-xs leading-snug text-muted-foreground">{note}</span>
        {action && to && (
          <Link to={to} className={actionClass}>
            {action} <ArrowRight className="h-3 w-3" />
          </Link>
        )}
        {action && onClick && !to && (
          <button type="button" onClick={onClick} aria-pressed={pressed} className={actionClass}>
            {action} <ArrowRight className="h-3 w-3" />
          </button>
        )}
      </div>
    </Card>
  );
}

/** A section's heading with its icon tile. */
export function SectionTitle({
  icon: Icon,
  title,
  description,
  tone = 'blue',
}: {
  icon: LucideIcon;
  title: string;
  description?: React.ReactNode;
  tone?: Tone;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONES[tone].icon}`}>
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <div className="min-w-0">
        <CardTitle className="text-lg font-medium text-foreground">{title}</CardTitle>
        {description && <CardDescription className="text-sm text-foreground/60">{description}</CardDescription>}
      </div>
    </div>
  );
}

/** Pill tabs with counts, like the admin dashboard's tab bar. */
export function FilterTabs<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { id: T; label: string; count?: number; icon?: LucideIcon }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-muted p-1.5">
      {options.map(option => {
        const selected = option.id === value;
        const Icon = option.icon;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all ${
              selected ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {Icon && <Icon className="h-4 w-4" />}
            {option.label}
            {option.count !== undefined && (
              <span className="rounded-full bg-foreground/10 px-1.5 text-[11px] font-medium tabular-nums">{option.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** White button for the banner. */
export const heroButton = 'font-medium bg-white text-primary hover:bg-white/90';
/** See-through button for the banner. */
export const heroGhostButton = 'font-medium bg-white/15 text-white hover:bg-white/25 border border-white/25';

export interface ConfirmOptions {
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  // 'danger' for something that deletes or cannot be undone: a red button.
  tone?: 'danger' | 'default';
}

/**
 * Asks before a risky action, in the dashboard's own style instead of the browser's pop-up.
 * Render the returned element once; `await confirm({...})` resolves true on Confirm.
 */
export function useConfirm(): [(options: ConfirmOptions) => Promise<boolean>, React.ReactNode] {
  const [pending, setPending] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>(resolve => setPending({ ...options, resolve })), []);

  const close = (ok: boolean) => {
    pending?.resolve(ok);
    setPending(null);
  };

  const danger = pending?.tone === 'danger';
  const element = (
    <Dialog open={pending !== null} onOpenChange={open => !open && close(false)}>
      {pending && (
        <DialogContent centered className="gap-5 font-sans sm:max-w-sm">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                danger ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' : 'bg-primary/10 text-primary'
              }`}
            >
              {danger ? <AlertTriangle className="h-5 w-5" /> : <Info className="h-5 w-5" />}
            </span>
            <div className="min-w-0 space-y-1.5 pr-6 pt-0.5">
              <DialogTitle className="font-sans text-base font-semibold leading-snug">{pending.title}</DialogTitle>
              {pending.description && <DialogDescription className="text-sm leading-relaxed">{pending.description}</DialogDescription>}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" className="h-9" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              autoFocus
              className={`h-9 ${danger ? 'bg-rose-600 text-white hover:bg-rose-600/90' : ''}`}
              onClick={() => close(true)}
            >
              {pending.confirmLabel ?? 'Confirm'}
            </Button>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );

  return [confirm, element];
}

/** A themed pick-one menu, in place of the browser's own select list. */
export function ChoiceSelect<T extends string>({
  id,
  label,
  value,
  choices,
  onChange,
  disabled,
  className = 'h-10 w-full',
}: {
  id?: string;
  label?: string;
  value: T;
  choices: { id: T; name: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}) {
  const current = choices.find(c => c.id === value) ?? choices[0];
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <button
          id={id}
          type="button"
          aria-label={label}
          className={`inline-flex items-center justify-between gap-2 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground shadow-2xs transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50 data-[state=open]:border-primary ${className}`}
        >
          <span className="truncate">{current?.name}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 min-w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto">
        {choices.map(choice => (
          <DropdownMenuItem key={choice.id} onSelect={() => choice.id !== value && onChange(choice.id)}>
            <span className="flex-1 text-sm">{choice.name}</span>
            {choice.id === value && <Check className="h-4 w-4 shrink-0 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** "Ram Bahadur Thapa" → "RB". */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase())
    .join('');

/** One person's profile in a window over the page: who they are, a few numbers, and tabs (children are their TabsContent). */
export function ProfileDialog({ open, onClose, name, email, pills, stats, tabs, children }: {
  open: boolean;
  onClose: () => void;
  name: string;
  email?: string;
  pills: React.ReactNode;
  stats: { label: string; value: React.ReactNode; icon: LucideIcon; tone: (typeof TONES)[Tone] }[];
  /** value, label and icon; the first is open at the start. */
  tabs: [value: string, label: string, icon: LucideIcon][];
  children: React.ReactNode;
}) {
  return (
    <SheetPrimitive.Root open={open} onOpenChange={next => !next && onClose()}>
      <SheetPrimitive.Portal>
        <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <SheetPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[88dvh] min-h-[min(30rem,88dvh)] w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          {/* A soft band in the brand colour behind the name. */}
          <div className="relative bg-primary px-4 pb-4 pt-4 sm:px-5 sm:pt-5 text-primary-foreground">
            <div className="flex items-start gap-3 sm:gap-4">
              <span
                aria-hidden
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 font-display text-base sm:h-14 sm:w-14 sm:text-xl font-semibold text-primary-foreground ring-1 ring-white/25"
              >
                {initialsOf(name) || '?'}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <SheetPrimitive.Title className="break-words font-display text-xl font-semibold leading-tight text-primary-foreground">{name}</SheetPrimitive.Title>
                <SheetPrimitive.Description className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-primary-foreground/80">
                  {email && (
                    <a href={`mailto:${email}`} className="min-w-0 truncate hover:text-primary-foreground hover:underline">
                      {email}
                    </a>
                  )}
                </SheetPrimitive.Description>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs [&>*:not(:last-child)]:bg-card">
                  {pills}
                </div>
              </div>
              <SheetPrimitive.Close className="rounded-full border border-white/30 bg-white/15 p-1.5 text-primary-foreground hover:bg-white/25">
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </SheetPrimitive.Close>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 px-4 pt-4 sm:px-5">
            {stats.map(stat => (
              <div key={stat.label} className={`min-w-0 rounded-xl border p-2.5 sm:p-3 ${stat.tone.card}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${stat.tone.icon}`}>
                  <stat.icon className="h-3.5 w-3.5" />
                </span>
                <p className="mt-2 font-display text-sm font-semibold tabular-nums leading-tight sm:text-lg sm:leading-none text-foreground">{stat.value}</p>
                <p className="mt-1 truncate text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          <Tabs defaultValue={tabs[0][0]} className="mt-4 flex min-h-0 flex-1 flex-col">
            <TabsList className="grid h-auto w-full shrink-0 auto-cols-fr grid-flow-col gap-1 rounded-none border-x-0 border-y border-border bg-muted p-1 shadow-none">
              {tabs.map(([tab, label, Icon]) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="h-11 gap-2 rounded-none border border-transparent px-2 text-sm font-medium text-muted-foreground shadow-none hover:text-foreground data-[state=active]:border-border data-[state=active]:bg-background data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-sm"
                >
                  <Icon className="hidden h-4 w-4 sm:block" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4 sm:px-5 text-sm">
              {children}
            </div>
          </Tabs>
        </SheetPrimitive.Content>
      </SheetPrimitive.Portal>
    </SheetPrimitive.Root>
  );
}

export function MiniStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-muted/30 px-3 py-2.5">
      <p className="text-[11px] font-semibold text-muted-foreground">{label}</p>
      <div className="break-words font-display text-base font-medium tabular-nums text-foreground">{value}</div>
    </div>
  );
}

/** What a learner has used, in plain words, and how much of their AI marking is left. */
export function UsageBox({ title, counts, gradings, children }: {
  title: string;
  counts: { icon: LucideIcon; value: number; label: string; tone: (typeof TONES)[Tone] }[];
  gradings: { used: number; limit: number; note: string };
  children?: React.ReactNode;
}) {
  const used = Math.round(gradings.used * 10) / 10;
  const share = gradings.limit > 0 ? Math.min(100, (used / gradings.limit) * 100) : 0;
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background">
      <p className="border-b border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
      <div className="grid divide-y divide-border sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
        {counts.map(c => (
          <div key={c.label} className="flex items-center gap-3 px-4 py-3">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${c.tone.icon}`}>
              <c.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-xl font-semibold leading-none tabular-nums text-foreground">{c.value.toLocaleString('en-US')}</p>
              <p className="mt-1 text-xs leading-snug text-muted-foreground">{c.label}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-border px-4 py-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className="font-medium text-foreground">AI marking allowance</p>
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold tabular-nums text-foreground">{used.toLocaleString('en-US')}</span> of{' '}
            {gradings.limit.toLocaleString('en-US')} used · {gradings.note}
          </p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className={`h-full rounded-full ${share >= 90 ? 'bg-rose-500' : share >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${share}%` }} />
        </div>
        {children}
      </div>
    </div>
  );
}
