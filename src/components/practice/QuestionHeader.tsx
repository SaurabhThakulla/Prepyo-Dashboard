import { ReactNode } from 'react';

const TOOLBAR = [
  'flex shrink-0 items-center',
  'max-sm:-mx-2.5 max-sm:flex-wrap max-sm:gap-0.5 max-sm:[&_button]:border-transparent max-sm:[&_button]:bg-transparent max-sm:[&_button]:px-2.5 max-sm:[&_button]:shadow-none',
  'sm:self-center sm:overflow-hidden sm:rounded-xl sm:border sm:border-border sm:bg-card sm:shadow-sm',
  'sm:[&>*]:h-10 sm:[&>*]:rounded-none sm:[&>*]:border-0 sm:[&>*]:shadow-none sm:[&>*:not(:first-child)]:border-l sm:[&>*:not(:first-child)]:border-border',
  // The bar clips its corners, so the focus ring goes inside.
  'sm:[&>button]:min-w-11 sm:[&>button]:bg-transparent sm:[&>button]:ring-inset sm:[&>button]:ring-offset-0 sm:[&>button:hover]:bg-primary/[0.06] sm:[&>button:hover]:text-primary sm:[&>button[data-state=open]]:bg-primary/10',
].join(' ');

/**
 * A question page's header: the task badge, its name and instructions, and its
 * actions on the right, on a band the full width of the page. Its parent pads
 * the page `px-4 sm:px-6 lg:px-8`; the band reaches out through that padding.
 */
export default function QuestionHeader({ code, title, children, actions }: {
  code: string;
  title: ReactNode;
  /** Under the title: instructions, the time on a phone. */
  children?: ReactNode;
  /** On the right: chips and buttons, Back to questions last. */
  actions?: ReactNode;
}) {
  return (
    <div className="-mx-4 flex flex-col gap-0.5 border-b border-primary/10 bg-primary/[0.06] px-4 pb-1 pt-3 sm:-mx-6 sm:gap-3 sm:py-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:px-6 lg:-mx-8 lg:px-8 dark:border-border dark:bg-white/[0.04]">
      {/* The badge sits centred against the title and instructions beside it; on a phone,
          where space is short, the title stands alone.
          Never narrower than 24rem: when the actions don't fit beside it, they wrap below. */}
      <div className="flex items-start gap-3 sm:min-w-[24rem] sm:flex-1 sm:basis-0 sm:items-center sm:gap-4">
        <span className="hidden shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 px-2 text-sm font-bold text-primary-foreground shadow-md sm:inline-flex sm:h-14 sm:min-w-14">
          {code}
        </span>
        <div className="min-w-0 space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-primary dark:text-foreground leading-tight">{title}</h2>
          {children}
        </div>
      </div>
      {/* One joined toolbar; on a phone the buttons are plain, without borders, so they fit one light row. */}
      {actions && <div className={TOOLBAR}>{actions}</div>}
    </div>
  );
}
