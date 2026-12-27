import React from 'react';
import Danfe from '@/components/common/Danfe';
import { cn } from '@/lib/utils';

/**
 * The app's logo, shared with Danfe: he pops in and blinks, then makes way for
 * the Prepyo mark, which pops into place, and back again, about 4s each, on a
 * loop (keyframes in globals.css). With reduced motion turned on, only the
 * mark is shown.
 */
export default function AnimatedLogo({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <span className={cn('relative inline-flex shrink-0', className)} style={{ width: size, height: size }}>
      <span
        aria-hidden
        className="logo-danfe logo-loop absolute inset-0 overflow-hidden rounded-full bg-sky-100 dark:bg-sky-950"
      >
        <Danfe face className="h-full w-full" />
      </span>
      <span className="logo-mark logo-loop absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md shadow-primary/25">
        <img
          src="/prepyo-mark.webp"
          alt="Prepyo"
          width={256}
          height={256}
          className="object-contain"
          style={{ width: size * 0.7, height: size * 0.7 }}
        />
      </span>
    </span>
  );
}
