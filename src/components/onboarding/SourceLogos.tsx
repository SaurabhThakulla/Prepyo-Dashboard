import type { ReactNode } from 'react';

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-8 w-8">
    {children}
  </svg>
);

/** The logos beside "How did you hear about Prepyo?", by referral source. */
export const SOURCE_LOGOS: Record<string, ReactNode> = {
  youtube: svg(
    <>
      <rect x="1" y="4.5" width="22" height="15" rx="4" fill="#FF0000" />
      <path d="M10 8.7v6.6l5.6-3.3z" fill="#fff" />
    </>,
  ),
  instagram: svg(
    <>
      <circle cx="8.5" cy="8.5" r="8" fill="#1877F2" />
      <path d="M9.4 16.4v-6h2l.3-2.3H9.4V6.7c0-.7.3-1.1 1.2-1.1h1.2V3.5h-1.9c-2 0-3 1.1-3 2.9v1.7H5.2v2.3h1.7v5.9z" fill="#fff" />
      <rect x="10" y="10" width="13.5" height="13.5" rx="4" fill="#E1306C" stroke="#fff" strokeWidth="1" />
      <rect x="12.8" y="12.8" width="7.9" height="7.9" rx="2.4" fill="none" stroke="#fff" strokeWidth="1.3" />
      <circle cx="16.75" cy="16.75" r="1.9" fill="none" stroke="#fff" strokeWidth="1.3" />
    </>,
  ),
  tiktok: svg(
    <>
      <rect x="1" y="1" width="22" height="22" rx="6" fill="#000" />
      <g fill="none" strokeWidth="2.4">
        <path d="M12.4 5.5v9.2a2.9 2.9 0 1 1-2.9-2.9M12.4 5.5c.3 2.3 1.9 3.9 4.3 4.1" stroke="#25F4EE" />
        <path d="M13.6 6.5v9.2a2.9 2.9 0 1 1-2.9-2.9M13.6 6.5c.3 2.3 1.9 3.9 4.3 4.1" stroke="#FE2C55" />
        <path d="M13 6v9.2a2.9 2.9 0 1 1-2.9-2.9M13 6c.3 2.3 1.9 3.9 4.3 4.1" stroke="#fff" />
      </g>
    </>,
  ),
  search: svg(
    <>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38z" />
    </>,
  ),
  friends: '👋',
  other: '💬',
};
