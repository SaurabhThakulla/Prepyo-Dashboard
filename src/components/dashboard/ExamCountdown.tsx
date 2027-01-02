import React from 'react';
import { Edit2 } from 'lucide-react';

interface ExamCountdownProps {
  /** Null until the learner has set a date — the widget then invites them to. */
  examDate: string | null;
  daysLeft: number | null;
  onEdit: () => void;
}

/** The clickable exam date / days-left widget in the dashboard header. */
export default function ExamCountdown({ examDate, daysLeft, onEdit }: ExamCountdownProps) {
  return (
    <div
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={event => event.key === 'Enter' && onEdit()}
      title="Click to change your exam date and time"
      className="bg-card dark:bg-[#12161c] border border-border dark:border-white/10 hover:border-primary/50 dark:hover:border-primary/40 rounded-xl px-3 py-2 sm:px-5 sm:py-2.5 flex items-center justify-between sm:justify-start divide-x divide-border dark:divide-white/10 gap-3 sm:gap-5 cursor-pointer transition-all group shadow-sm min-w-0 sm:shrink-0 w-full sm:w-auto"
    >
      <div className="space-y-0.5">
        <div className="text-xs font-bold text-muted-foreground uppercase whitespace-nowrap sm:tracking-wider flex items-center gap-1.5">
          <span>EXAM DATE</span>
          <Edit2 className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
        </div>
        <div className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors">
          {examDate ?? 'Not set'}
        </div>
      </div>

      <div className="pl-3 sm:pl-5 space-y-0.5">
        <div className="text-xs font-bold text-muted-foreground uppercase whitespace-nowrap sm:tracking-wider">DAYS LEFT</div>
        <div className="text-xs sm:text-sm font-bold text-primary">{daysLeft ?? '—'}</div>
      </div>
    </div>
  );
}
