import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { useApp } from '@/context/AppContext';
import { api, errorMessage } from '@/lib/api';
import { formatCardPrice, formatPlanName } from '@/lib/subscriptions';

interface Renewal {
  planId: string;
  planName: string;
  priceUSD: number;
  status: string;
  nextBilledAt: string | null;
  cancelAt: string | null;
}

/** What each renewing plan gives over Basic. Must agree with its card (buildSubscriptionCards). */
const LOSES: Record<string, string[]> = {
  elite: ['Unlimited practice', 'Your monthly full mocks', 'AI Coach'],
  elite_asia: ['Unlimited practice', 'Unlimited full mocks', 'Help in English'],
  french_monthly: ['Unlimited practice', 'Your monthly full mocks', 'Help in English', 'AI Coach'],
  french_annual: ['Unlimited practice', 'Your monthly full mocks', 'Help in English', 'AI Coach'],
};

const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** The learner's card plan that renews by itself (billing/paddle_renewal.go): when it is charged next, and how to stop it. */
export default function RenewalCard() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { user } = useApp();
  // The end date changes with every payment, so a purchase or renewal is read afresh.
  const queryKey = ['subscriptions', 'renewal', user?.planValidUntil];
  const { data: renewal } = useQuery({
    queryKey,
    queryFn: async () => (await api.get<{ renewal: Renewal | null }>('/subscriptions/renewal')).renewal,
  });
  // Null until the learner opens or closes it.
  const [open, setOpen] = useState<boolean | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (!renewal) return null;

  const cancel = async () => {
    setCancelling(true);
    try {
      const data = await api.post<{ renewal: Renewal | null }>('/subscriptions/renewal/cancel', {});
      queryClient.setQueryData(queryKey, data.renewal);
      setOpen(true);
      setConfirming(false);
      toast.success('Renewal cancelled', 'You will not be charged again.');
    } catch (err) {
      toast.error('Could not cancel the renewal', errorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const name = formatPlanName(renewal.planName);
  let text = 'Your plan renews automatically.';
  if (renewal.cancelAt) text = `Renewal is off. You will not be charged again, and you keep ${name} for the time you paid for.`;
  else if (renewal.status === 'past_due') text = 'The last payment did not go through. Update your card with the link in the email from Paddle, or cancel here.';
  else if (renewal.nextBilledAt) text = `Renews on ${day(renewal.nextBilledAt)} for ${formatCardPrice(renewal.planId, renewal.priceUSD)}, plus any tax.`;

  const ends = renewal.status === 'active' && renewal.nextBilledAt ? `after ${day(renewal.nextBilledAt)}` : 'when your paid time ends';
  const setDialog = (next: boolean) => {
    setOpen(next);
    if (!next) setConfirming(false);
  };

  return (
    <div className="text-center">
      <Button size="sm" variant="link" onClick={() => setDialog(true)} className="text-[11px] font-normal text-muted-foreground">
        Manage plan
      </Button>
      {/* A failed payment needs the learner, so it opens by itself. */}
      <Dialog open={open ?? (renewal.status === 'past_due' && !renewal.cancelAt)} onOpenChange={setDialog}>
        <DialogContent centered className="max-w-md">
          <DialogHeader className="pr-8 text-left">
            <DialogTitle>{confirming ? `Cancel ${name}?` : name}</DialogTitle>
            <DialogDescription className="text-sm">
              {confirming ? `You keep ${name} for the time you paid for. You will lose this ${ends}, and go back to Basic:` : text}
            </DialogDescription>
          </DialogHeader>
          {confirming ? (
            <>
              <ul className="space-y-2.5 rounded-xl bg-muted/60 p-4 text-sm font-medium text-foreground">
                {(LOSES[renewal.planId] ?? [`Everything in ${name}`]).map(item => (
                  <li key={item} className="flex items-center gap-2.5">
                    <X className="h-4 w-4 shrink-0 text-rose-500" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <DialogFooter>
                <Button variant="outline" disabled={cancelling} onClick={cancel}>
                  {cancelling && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                  Yes, cancel renewal
                </Button>
                <Button disabled={cancelling} onClick={() => setDialog(false)}>
                  Keep my plan
                </Button>
              </DialogFooter>
            </>
          ) : (
            <DialogFooter>
              {!renewal.cancelAt && (
                <Button variant="outline" onClick={() => setConfirming(true)}>
                  Cancel renewal
                </Button>
              )}
              <Button onClick={() => setDialog(false)}>Done</Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
