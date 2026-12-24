import { Bot, Clock, Coins, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useApp } from '@/context/AppContext';
import { gradingsLeft } from '@/lib/subscriptions';

export function timeAllowed(seconds: number): string {
  if (seconds < 60) return `${seconds} seconds`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} s` : `${m} ${m === 1 ? 'minute' : 'minutes'}`;
}

/** The header's eye button: a question's time, its credits and the AI Coach, out of the way until asked for. */
export default function QuestionInfoMenu({ seconds = 0, cost, costDoublesWhenLong, onCoach }: {
  seconds?: number;
  /** AI-grading units one answer spends; none for reading and listening. */
  cost?: number | null;
  costDoublesWhenLong?: boolean;
  onCoach?: () => void;
}) {
  const { user } = useApp();
  if (!seconds && cost == null && !onCoach) return null;
  // 5 credits are one grading.
  const left = user?.subscription ? Math.round(gradingsLeft(user.subscription) * 50) / 10 : null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="icon" aria-label="Question details" title="Question details" className="shrink-0 rounded-full max-sm:w-11">
          <Eye className="h-4 w-4 text-primary max-sm:h-5 max-sm:w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        {seconds > 0 && (
          <div className="flex items-center gap-3 px-2.5 py-2">
            <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            <div className="leading-tight">
              <p className="text-xs text-muted-foreground">Time per question</p>
              <p className="text-sm font-bold">{timeAllowed(seconds)}</p>
            </div>
          </div>
        )}
        {cost != null && (
          <div className="flex items-center gap-3 px-2.5 py-2">
            <Coins className="h-4 w-4 shrink-0 text-amber-500" aria-hidden />
            <div className="leading-tight">
              <p className="text-xs text-muted-foreground">AI marking</p>
              <p className="text-sm font-bold">{cost} credits an answer</p>
              {costDoublesWhenLong && <p className="mt-0.5 text-xs text-muted-foreground">10 credits when you speak over a minute</p>}
              {left != null && <p className="mt-0.5 text-xs text-muted-foreground">{left.toLocaleString('en-US')} credits left</p>}
            </div>
          </div>
        )}
        {onCoach && (
          <DropdownMenuItem onSelect={onCoach} className="gap-3 py-2 text-sm font-bold">
            <Bot className="h-4 w-4 shrink-0 text-primary" aria-hidden /> Ask AI Coach
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
