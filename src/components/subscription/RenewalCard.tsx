import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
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
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (!renewal) return null;

  const cancel = async () => {
    setCancelling(true);
    try {
      const data = await api.post<{ renewal: Renewal | null }>('/subscriptions/renewal/cancel', {});
      queryClient.setQueryData(queryKey, data.renewal);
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

  return (
    <div className="px-3 sm:px-6 lg:px-8">
      <Card className="mx-auto max-w-4xl p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <RefreshCw className="w-4 h-4 text-primary mt-0.5 shrink-0" aria-hidden />
            <div>
              <CardTitle className="text-sm">{name}</CardTitle>
              <CardDescription className="text-xs">{text}</CardDescription>
            </div>
          </div>
          {!renewal.cancelAt && !confirming && (
            <Button size="sm" variant="outline" onClick={() => setConfirming(true)} className="font-bold text-xs">
              Cancel renewal
            </Button>
          )}
        </div>
        {confirming && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs text-muted-foreground">Stop future payments? You keep the time you already paid for.</p>
            <Button size="sm" disabled={cancelling} onClick={cancel} className="font-bold text-xs">
              {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Yes, cancel renewal
            </Button>
            <Button size="sm" variant="outline" disabled={cancelling} onClick={() => setConfirming(false)} className="font-bold text-xs">
              Keep renewing
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
