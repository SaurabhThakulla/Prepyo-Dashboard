import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBookmarks } from '@/lib/hooks/useBookmarks';
import { cn } from '@/lib/utils';

/** Bookmarks a practice item, to find it again under "Bookmarked" in the question list. */
export default function BookmarkButton({ id, label, className }: { id: string; /** Show the word beside the icon; a phone always gets the icon alone. */ label?: boolean; className?: string }) {
  const { ids, toggle } = useBookmarks();
  const on = ids.includes(id);
  return (
    <Button
      type="button"
      variant={label ? 'outline' : 'ghost'}
      size={label ? 'default' : 'icon'}
      aria-pressed={on}
      aria-label="Bookmark"
      title={on ? 'Remove bookmark' : 'Bookmark'}
      onClick={event => {
        // In the question list the whole row opens the question.
        event.stopPropagation();
        toggle(id);
      }}
      className={cn('shrink-0 rounded-full', label && 'h-9 gap-2 px-3 text-xs font-bold max-sm:ml-auto max-sm:w-11 max-sm:border-transparent max-sm:bg-transparent max-sm:px-0 max-sm:shadow-none sm:px-4', className)}
    >
      <Bookmark className={cn('h-4 w-4', label && 'max-sm:h-5 max-sm:w-5', on ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground')} />
      {label && <span className="hidden sm:inline">{on ? 'Bookmarked' : 'Bookmark'}</span>}
    </Button>
  );
}
