import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

const SEEN_KEY = 'prepyo:sign-in-warning-seen';
const WARNING_DAYS = 7;

/** The last warning before a ban for signing in on several devices, shown once per warning on each browser. */
export default function SignInWarning({ warnedAt }: { warnedAt: string }) {
  const [seen, setSeen] = useState(() => localStorage.getItem(SEEN_KEY));
  const recent = Date.now() - new Date(warnedAt).getTime() < WARNING_DAYS * 86_400_000;
  if (!recent || seen === warnedAt) return null;

  const close = () => {
    localStorage.setItem(SEEN_KEY, warnedAt);
    setSeen(warnedAt);
  };
  return (
    <Dialog open onOpenChange={open => !open && close()}>
      <DialogContent className="max-w-sm p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <AlertTriangle className="h-6 w-6" aria-hidden />
        </div>
        <DialogTitle className="text-lg font-semibold text-foreground">Last warning</DialogTitle>
        <DialogDescription className="text-sm text-muted-foreground">
          Your account keeps being signed in on more than one device. If it happens again, it will be banned for at
          least a week, and each new ban is longer. Log out on one device before you sign in on another.
        </DialogDescription>
        <Button className="w-full" onClick={close}>I understand</Button>
      </DialogContent>
    </Dialog>
  );
}
