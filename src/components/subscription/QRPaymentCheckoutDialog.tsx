import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { SubscriptionPlan, SubscriptionState } from '@/lib/types';
import { api, errorMessage } from '@/lib/api';
import { formatPlanName, planAccessDays, planCurrency } from '@/lib/subscriptions';
import { useToast } from '@/components/ui/toast';
import { PAYMENT_METHODS, UPI_METHOD } from '@/lib/paymentMethods';
import { openPaddleCheckout, paddlePriceFor } from '@/lib/paddle';
import { trackAd } from '@/lib/metaPixel';
import { useCheckoutOptions } from '@/lib/hooks/useResources';
import { localPhone } from '@/lib/phone';
import { CheckCircle2, Clock3, ImagePlus, RefreshCw, X } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPlan: SubscriptionPlan | null;
  onSuccess?: () => void;
}

const MAX_PROOF_BYTES = 4 * 1024 * 1024;

// Payments are reviewed as they arrive, so the wait is short. Said in one
// place so the footer and the confirmation cannot drift apart.
const REVIEW_TIME = 'usually within minutes';

// On a phone this dialog is a card in the middle of the screen, like on desktop,
// rather than the bottom sheet other dialogs rise as: each class here undoes one
// of the sheet's phone-only rules in ui/dialog.
const PHONE_CENTERED = [
  'max-sm:inset-x-auto max-sm:bottom-auto max-sm:left-[50%] max-sm:top-[50%]',
  'max-sm:translate-x-[-50%] max-sm:translate-y-[-50%]',
  'max-sm:w-[calc(100%-1.5rem)] max-sm:max-h-[calc(100dvh-1.5rem)]',
  'max-sm:rounded-2xl max-sm:border max-sm:pt-0 max-sm:pb-0 max-sm:before:hidden',
  'max-sm:data-[state=open]:slide-in-from-bottom-0 max-sm:data-[state=closed]:slide-out-to-bottom-0',
  'max-sm:data-[state=open]:zoom-in-95 max-sm:data-[state=closed]:zoom-out-95',
].join(' ');

// 16px on phones: anything smaller makes iOS zoom the page when a field is tapped.
const FIELD_CLASS = 'h-11 text-base sm:h-10 sm:text-sm';

// A UPI checkout (billing/upi.go): the plan's price plus the paise that name this learner.
interface UPIOrder {
  id: string;
  amountPaise: number;
  status: 'pending' | 'paid';
  createdAt?: string;
}

const UPI_POLL_MS = 4000;
// "Already paid?" appears only after the order has waited this long: most payments start the plan by themselves first.
const UPI_REPORT_AFTER_MS = 5 * 60 * 1000;

const formatPaise = (paise: number) =>
  (paise / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function QRPaymentCheckoutDialog({ open, onOpenChange, selectedPlan, onSuccess }: Props) {
  const { user, refreshUser } = useApp();
  const toast = useToast();

  const [methodId, setMethodId] = useState<string>(PAYMENT_METHODS[0].id);
  const [transactionId, setTransactionId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [proofImage, setProofImage] = useState<string>('');
  const [proofName, setProofName] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [brokenQr, setBrokenQr] = useState<Record<string, boolean>>({});
  const [upiOrder, setUpiOrder] = useState<UPIOrder | null>(null);
  const [autoPaid, setAutoPaid] = useState(false);
  const [payerName, setPayerName] = useState('');
  const [canReport, setCanReport] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  // Outside Nepal and India, or for a plan not in the country's currency, Paddle takes the payment.
  const checkout = useCheckoutOptions();
  const paddle = checkout.data?.paddle;
  const paddlePrice = selectedPlan ? paddlePriceFor(selectedPlan.id, checkout.data) : null;
  useEffect(() => {
    if (!open || !paddle || !paddlePrice || !selectedPlan || !user) return;
    onOpenChange(false); // Paddle shows its own overlay
    openPaddleCheckout(paddle, {
      priceId: paddlePrice,
      planId: selectedPlan.id,
      userId: user.id,
      email: user.email,
      onCompleted: sale => {
        if (!user.institution) {
          trackAd('Purchase', { value: sale?.totals?.total, currency: sale?.currency_code }, sale?.transaction_id);
        }
        toast.success('Payment received', 'Your purchase starts in a moment. You will get a notification here.');
        // The webhook usually lands within seconds of the overlay's success screen.
        for (const ms of [3000, 10000]) window.setTimeout(() => void refreshUser(), ms);
        onSuccess?.();
      },
    }).catch(err => toast.error('Could not open the card checkout', errorMessage(err)));
    // Only opening the dialog starts a checkout: onboarding passes callbacks as new arrows each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, paddlePrice]);

  // CDS and NCC are sold in INR, over UPI only; the other plans in NPR over eSewa and Khalti.
  const inr = planCurrency(selectedPlan?.id) === 'INR';
  const methods = inr ? [UPI_METHOD] : PAYMENT_METHODS;
  const method = useMemo(
    () => methods.find(m => m.id === methodId) ?? methods[0],
    [methods, methodId],
  );

  const [generatedQr, setGeneratedQr] = useState<Record<string, string>>({});
  // A UPI QR waits for its order, whose amount carries the learner's paise.
  const qrAmount = inr ? (upiOrder ? upiOrder.amountPaise / 100 : 0) : (selectedPlan?.priceNPR ?? 0);
  const qrKey = `${method.id}:${qrAmount}`;

  const planId = selectedPlan?.id;
  useEffect(() => {
    if (!open || !inr || !planId || paddlePrice || checkout.isPending) return;
    let cancelled = false;
    api
      .post<{ order: UPIOrder }>('/subscriptions/upi/orders', { planId })
      .then(res => {
        if (!cancelled) setUpiOrder(res.order);
      })
      .catch(err => {
        if (!cancelled) toast.error('Could not start the UPI payment', errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [open, inr, planId, toast, paddlePrice, checkout.isPending]);

  // The backend matches the bank's credit alert to the order; the checkout only watches.
  const waitingOrderId = open && upiOrder?.status === 'pending' && !success ? upiOrder.id : null;
  useEffect(() => {
    if (!waitingOrderId) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await api.get<{ order: UPIOrder }>(`/subscriptions/upi/orders/${waitingOrderId}`);
        if (res.order.status !== 'paid') return;
        setUpiOrder(res.order);
        setAutoPaid(true);
        setSuccess(true);
        // The plan's price, not the amount paid: its paise identify the learner.
        if (!user?.institution) trackAd('Purchase', { value: selectedPlan?.priceNPR, currency: 'INR' }, res.order.id);
        await refreshUser();
        onSuccess?.();
      } catch {
        // A missed poll is retried on the next tick.
      }
    }, UPI_POLL_MS);
    return () => window.clearInterval(timer);
    // Only the order restarts the timer: onboarding passes onSuccess as a new arrow each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waitingOrderId]);

  // Counted from the order's start, so reopening the checkout does not restart the wait.
  const orderCreatedAt = upiOrder?.createdAt;
  useEffect(() => {
    if (!waitingOrderId) return;
    const waited = Date.now() - Date.parse(orderCreatedAt ?? '');
    const left = Math.min(UPI_REPORT_AFTER_MS, Math.max(0, UPI_REPORT_AFTER_MS - (Number.isFinite(waited) ? waited : 0)));
    const timer = window.setTimeout(() => setCanReport(true), left);
    return () => window.clearTimeout(timer);
  }, [waitingOrderId, orderCreatedAt]);

  useEffect(() => {
    if (!method.buildQrPayload || !qrAmount || generatedQr[qrKey]) return;

    let cancelled = false;
    QRCode.toDataURL(method.buildQrPayload(qrAmount), {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 512,
      color: { dark: '#000000', light: '#ffffff' },
    })
      .then(url => {
        if (!cancelled) setGeneratedQr(prev => ({ ...prev, [qrKey]: url }));
      })
      .catch(() => {
        if (!cancelled) setBrokenQr(prev => ({ ...prev, [method.id]: true }));
      });

    return () => {
      cancelled = true;
    };
  }, [method, qrAmount, qrKey, generatedQr]);

  // Waits for the country before showing a QR the learner may not be able to pay.
  if (!selectedPlan || paddlePrice || (open && checkout.isPending)) return null;

  const qrSource = generatedQr[qrKey] || method.qrImage || '';
  const qrReady = !brokenQr[method.id] && Boolean(qrSource);

  const planTitle = formatPlanName(selectedPlan.name || selectedPlan.id);
  const isPack = Boolean(selectedPlan.mockCredits);
  const length = isPack ? 'no expiry' : `${planAccessDays(selectedPlan)} days`;
  const currency = planCurrency(selectedPlan.id);
  // Over UPI the exact amount, paise included, is what has to be paid.
  const amount = inr && upiOrder ? formatPaise(upiOrder.amountPaise) : selectedPlan.priceNPR.toLocaleString('en-US');
  const upiLink = inr && qrAmount && method.buildQrPayload ? method.buildQrPayload(qrAmount) : '';

  // What the submit still needs, named in its toast.
  const phoneValid = /^\d{7,15}$/.test(localPhone(phoneNumber).replace(/[\s-]/g, ''));
  const phoneMissing = !phoneValid && (phoneNumber.trim() ? 'a valid phone number' : 'phone number');
  // A UPI payment is found on the bank statement by its UTR and the payer's name, so it needs no screenshot.
  const missing = (
    inr
      ? [!payerName.trim() && 'your name', phoneMissing, !/^\d{12}$/.test(transactionId) && 'the 12-digit UTR']
      : [phoneMissing, transactionId.trim().length < 4 && 'transaction ID', !proofImage && 'screenshot']
  ).filter(Boolean) as string[];
  const missingText = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}` : missing[0];

  const pickProof = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_PROOF_BYTES) {
      toast.error('Screenshot must be under 4 MB');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProofImage(typeof reader.result === 'string' ? reader.result : '');
      setProofName(file.name);
    };
    reader.onerror = () => toast.error('Could not read that file, try another screenshot');
    reader.readAsDataURL(file);
  };

  const clearProof = () => {
    setProofImage('');
    setProofName('');
  };

  const handleProcessPayment = async () => {
    if (processing) return;

    // Clicked with details missing: say everything that is still needed at once
    if (missing.length > 0) {
      toast.error(`Still needed: ${missingText}`);
      return;
    }

    const phone = localPhone(phoneNumber);
    const txn = transactionId.trim();

    setProcessing(true);
    try {
      await api.post<{ subscription: SubscriptionState; message: string }>('/subscriptions/confirm', {
        planId: selectedPlan.id,
        paymentGateway: method.gateway,
        transactionId: txn,
        phoneNumber: phone,
        proofImage,
        ...(inr && { payerName: payerName.trim() }),
      });
      setSuccess(true);
      await refreshUser();
      onSuccess?.();
    } catch (err) {
      toast.error('Could not confirm payment', errorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      setSuccess(false);
      setAutoPaid(false);
      // Reopening asks again: within 30 minutes the server returns the same order.
      setUpiOrder(null);
      setPayerName('');
      setCanReport(false);
      setReportOpen(false);
      setTransactionId('');
      setPhoneNumber('');
      clearProof();
      setProcessing(false);
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        // Above the onboarding screen (z-80), which opens this from its plan step.
        overlayClassName="z-[90]"
        className={`z-[90] gap-0 overflow-hidden border-border bg-card p-0 shadow-2xl ${PHONE_CENTERED} ${
          success ? 'sm:max-w-md' : 'sm:max-w-sm'
        }`}
      >
        {success ? (
          <div className="space-y-5 p-6 text-center sm:p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-emerald-500">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <DialogTitle className="font-display text-2xl font-black tracking-tight text-foreground">
                {autoPaid ? 'Payment received' : 'Payment submitted'}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                {autoPaid
                  ? `Your ${planTitle} plan is ready. Enjoy your practice!`
                  : `We will ${isPack ? `add your ${planTitle}` : `activate your ${planTitle} plan`} as soon as we match the payment, ${REVIEW_TIME}. You will get a notification here.`}
              </DialogDescription>
            </div>
            <div className="space-y-2.5 rounded-2xl border border-border/70 bg-muted/30 p-4 text-left">
              <SummaryRow label={isPack ? 'Pack' : 'Plan'} value={`${planTitle} · ${length}`} />
              <SummaryRow label="Paid with" value={`${method.label} · ${currency} ${amount}`} />
              {!autoPaid && inr && <SummaryRow label="Name" value={payerName.trim()} />}
              {!autoPaid && <SummaryRow label="Phone" value={localPhone(phoneNumber)} />}
              {!autoPaid && <SummaryRow label="Txn ID" value={transactionId.trim()} mono />}
            </div>
            {!autoPaid && (
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Clock3 className="h-4 w-4" />
                Usually checked within minutes.
              </p>
            )}
            <Button onClick={() => handleClose(false)} size="lg" className="w-full font-bold">
              Done
            </Button>
          </div>
        ) : (
          <div className="max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain sm:max-h-[calc(100dvh-2rem)]">
            <div className="flex flex-col items-center gap-4 px-5 pb-5 pt-6 text-center sm:px-6">
              <div>
                <DialogTitle className="font-display text-lg font-black tracking-tight">Scan and pay</DialogTitle>
                <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
                  {planTitle} · {length}
                </DialogDescription>
              </div>

              {(!inr || upiOrder) && (
                <div>
                  <span className="block text-xs text-muted-foreground">{inr ? 'Pay exactly' : 'Pay'}</span>
                  <span className="block font-display text-3xl font-black tracking-tight text-foreground">
                    {currency} {amount}
                  </span>
                </div>
              )}

              {/* eSewa and Khalti each have their own QR. */}
              {methods.length > 1 && (
                <div role="group" aria-label="Pay with" className="grid w-full max-w-[232px] grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                  {methods.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethodId(m.id)}
                      aria-pressed={m.id === method.id}
                      className={`rounded-lg py-1.5 text-sm font-bold transition-colors ${
                        m.id === method.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="w-full max-w-[232px] rounded-2xl border border-border bg-white p-3 shadow-sm">
                {qrReady ? (
                  <img
                    src={qrSource}
                    alt={`${method.label} QR code for ${currency} ${amount}`}
                    className="h-auto w-full select-none object-contain"
                    onError={() => setBrokenQr(prev => ({ ...prev, [method.id]: true }))}
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center px-3 text-xs font-semibold text-neutral-500">
                    {inr && !upiOrder ? 'Preparing your QR…' : 'QR unavailable right now'}
                  </div>
                )}
              </div>

              {/* A phone cannot scan its own screen: UPI opens the app, eSewa and Khalti scan the saved QR from the gallery. */}
              {upiLink ? (
                <Button asChild size="lg" className="w-full font-bold sm:hidden">
                  <a href={upiLink}>Open UPI app</a>
                </Button>
              ) : (
                !inr &&
                qrReady && (
                  <Button asChild variant="outline" className="w-full font-bold sm:hidden">
                    <a href={qrSource} download={`prepyo-${method.id}-qr.png`}>
                      Save QR to scan from gallery
                    </a>
                  </Button>
                )
              )}

              {inr && (
                <p aria-live="polite" className="flex items-center gap-2 text-xs text-muted-foreground">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  Waiting for your payment
                </p>
              )}
            </div>

            {/* UPI pays itself, so its form waits five minutes; eSewa and Khalti are always told by hand. */}
            {(!inr || canReport) && (
              <div className="border-t border-border/70 px-5 py-4 sm:px-6">
                {reportOpen ? (
                  <div className="space-y-3">
                    {inr && (
                      <Field id="payer-name" label="Name on your UPI account">
                        <Input
                          id="payer-name"
                          value={payerName}
                          onChange={e => setPayerName(e.target.value)}
                          maxLength={100}
                          className={FIELD_CLASS}
                          autoComplete="name"
                        />
                      </Field>
                    )}
                    <Field id="phone-input" label="Phone number">
                      <Input
                        id="phone-input"
                        type="tel"
                        inputMode="tel"
                        value={phoneNumber}
                        // Autofill offers "+977…" or "+91…"; the country code is dropped as it lands.
                        onChange={e => setPhoneNumber(localPhone(e.target.value))}
                        className={FIELD_CLASS}
                        autoComplete="tel-national"
                      />
                    </Field>
                    {inr ? (
                      <Field id="txn-input" label="Transaction number (UTR)">
                        <Input
                          id="txn-input"
                          inputMode="numeric"
                          value={transactionId}
                          // The UTR is 12 digits; pasted spaces and dashes are dropped.
                          onChange={e => setTransactionId(e.target.value.replace(/\D/g, '').slice(0, 12))}
                          placeholder="12 digits"
                          className={`${FIELD_CLASS} font-mono`}
                          autoComplete="off"
                        />
                      </Field>
                    ) : (
                      <Field id="txn-input" label={`${method.label} transaction ID`}>
                        <Input
                          id="txn-input"
                          value={transactionId}
                          onChange={e => setTransactionId(e.target.value)}
                          className={`${FIELD_CLASS} font-mono`}
                          autoComplete="off"
                          autoCapitalize="characters"
                          spellCheck={false}
                        />
                      </Field>
                    )}
                    {!inr && (
                      <div>
                        <span className="mb-1.5 block text-xs font-bold text-foreground sm:text-[13px]">
                          Payment screenshot
                        </span>
                        {proofImage ? (
                          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-2">
                            <img
                              src={proofImage}
                              alt="Payment screenshot preview"
                              className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                            />
                            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{proofName}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={clearProof}
                              className="h-9 w-9 shrink-0 p-0 text-muted-foreground hover:text-foreground"
                              aria-label="Remove screenshot"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <label
                              htmlFor="paymentProof"
                              className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm font-bold text-foreground transition-colors hover:border-primary/60 hover:bg-primary/5 sm:h-10"
                            >
                              <ImagePlus className="h-4 w-4 text-primary" />
                              Attach screenshot
                            </label>
                            <input
                              id="paymentProof"
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              onChange={pickProof}
                              className="sr-only"
                            />
                          </>
                        )}
                      </div>
                    )}
                    <Button onClick={handleProcessPayment} disabled={processing} size="lg" className="w-full font-bold">
                      {processing ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Submitting…
                        </>
                      ) : (
                        'Submit'
                      )}
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant={inr ? 'outline' : 'default'}
                    size={inr ? 'default' : 'lg'}
                    onClick={() => setReportOpen(true)}
                    className="w-full font-bold"
                  >
                    {inr ? 'Already paid?' : 'I have paid'}
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-foreground sm:text-[13px]">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SummaryRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className={`truncate text-sm font-semibold text-foreground ${mono ? 'font-mono' : ''}`}>
        {value}
      </span>
    </div>
  );
}
