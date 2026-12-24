import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/toast';
import { api, errorMessage } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';

const NONE: string[] = [];

/**
 * The practice items this learner bookmarked, by id: questions, reading
 * passages and listening parts. A toggle shows at once and is undone if the
 * server refuses it.
 */
export function useBookmarks() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const key = queryKeys.bookmarks();
  const { data } = useQuery({ queryKey: key, queryFn: () => api.get<{ ids: string[] }>('/bookmarks') });
  const ids = data?.ids ?? NONE;
  const show = (id: string, on: boolean) =>
    queryClient.setQueryData<{ ids: string[] }>(key, old => {
      const others = (old?.ids ?? NONE).filter(other => other !== id);
      return { ids: on ? [...others, id] : others };
    });

  const { mutate } = useMutation({
    mutationFn: ({ id, on }: { id: string; on: boolean }) => api.put('/bookmarks', { id, bookmarked: on }),
    onMutate: async ({ id, on }) => {
      // A list still loading would overwrite the change with what was there before it.
      await queryClient.cancelQueries({ queryKey: key });
      show(id, on);
    },
    onError: (error, { id, on }) => {
      show(id, !on);
      toast.error('Could not save the bookmark', errorMessage(error));
    },
    // Reads the list again, in case the first load was the one cancelled.
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
  return { ids, toggle: (id: string) => mutate({ id, on: !ids.includes(id) }) };
}
