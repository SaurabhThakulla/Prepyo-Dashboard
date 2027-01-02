import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { buildMobileTabs, getMobileTab } from './mobileNav';

/** True while the on-screen keyboard is likely up: a text field has focus. */
function useTypingFocus(): boolean {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (el: Element | null) =>
      el instanceof HTMLElement &&
      (el.isContentEditable ||
        el.tagName === 'TEXTAREA' ||
        (el.tagName === 'INPUT' &&
          !['checkbox', 'radio', 'button', 'submit', 'range', 'file'].includes((el as HTMLInputElement).type)));
    const update = () => setTyping(isField(document.activeElement));
    window.addEventListener('focusin', update);
    window.addEventListener('focusout', update);
    return () => {
      window.removeEventListener('focusin', update);
      window.removeEventListener('focusout', update);
    };
  }, []);
  return typing;
}

/** How the raised circle and the dip under it travel between tabs: a slight overshoot, then settle. */
const GLIDE = 'transition-transform duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none';

/**
 * The phone's floating tab bar: five or six destinations, always one tap away. The
 * current one sits in a raised circle, and the bar dips to hold it; both glide
 * across when the tab changes. AppLayout's --mobile-nav-h holds its height.
 *
 * Below `lg` only; the desktop keeps its sidebar. It steps aside while a text
 * field has focus, because Android lifts fixed bars above the keyboard, where
 * the bar would sit on top of what the learner is typing.
 */
export default function MobileTabBar() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { user, activeExam } = useApp();
  const typing = useTypingFocus();

  const tabs = buildMobileTabs(activeExam, user);
  const current = getMobileTab(pathname, searchParams);
  const index = tabs.findIndex(tab => tab.id === current);

  return (
    <nav
      data-tour-foot
      aria-label="Main"
      className={cn(
        'lg:hidden fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto h-[3.75rem] max-w-md',
        'drop-shadow-[0_8px_18px_rgba(15,23,42,0.2)] transition-transform duration-200 dark:drop-shadow-[0_0_1px_rgba(255,255,255,0.5)]',
        typing && 'translate-y-[calc(100%+3rem+env(safe-area-inset-bottom))]',
      )}
    >
      {/* The bar itself: a strip twice its width with the dip in the middle, slid so the dip is under the current tab. */}
      <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[1.25rem]">
        {index < 0 ? (
          <div className="h-full bg-card" />
        ) : (
          <div className="absolute inset-y-0 left-4 right-4">
            <div
              className={cn('absolute inset-y-0 -left-[150%] flex w-[300%]', GLIDE)}
              style={{ transform: `translateX(${((index + 0.5) * 100) / tabs.length / 3}%)` }}
            >
              <div className="-mr-px flex-1 bg-card" />
              <svg width="72" height="60" viewBox="0 0 72 60" className="shrink-0 fill-card">
                <path d="M0 0C8 0 10 3 11.5 8C15 21 24 29 36 29C48 29 57 21 60.5 8C62 3 64 0 72 0V60H0Z" />
              </svg>
              <div className="-ml-px flex-1 bg-card" />
            </div>
          </div>
        )}
      </div>

      <ul className="relative grid h-full auto-cols-fr grid-flow-col px-4">
        {index >= 0 && (
          <li aria-hidden className="pointer-events-none absolute inset-y-0 left-4 right-4">
            <span className={cn('block', GLIDE)} style={{ width: `${100 / tabs.length}%`, transform: `translateX(${index * 100}%)` }}>
              <span className="mx-auto -mt-[1.125rem] block h-[2.75rem] w-[2.75rem] rounded-full bg-primary bg-gradient-to-br from-sky-500 to-blue-800 shadow-[0_5px_12px_rgba(30,64,175,0.4)]" />
            </span>
          </li>
        )}
        {tabs.map((tab, i) => {
          const Icon = tab.icon;
          const active = i === index;
          return (
            <li key={tab.id} className="flex">
              <Link
                to={tab.href}
                data-tour={`nav-${tab.id}`}
                aria-current={active ? 'page' : undefined}
                onClick={event => {
                  // Tapping the tab you are already on takes you to its top,
                  // the way native apps do.
                  if (active && pathname === tab.href.split('?')[0]) {
                    event.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={cn(
                  'group relative flex flex-1 select-none flex-col items-center justify-end rounded-xl pb-2 text-[11px] outline-none [-webkit-tap-highlight-color:transparent]',
                  'transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-primary/40',
                  active ? 'font-bold text-primary dark:text-foreground' : 'font-semibold text-muted-foreground',
                )}
              >
                <span className={cn('absolute top-[0.625rem]', GLIDE, active ? '-translate-y-[1.0625rem] text-white' : 'group-active:scale-90')}>
                  <Icon className="h-[1.375rem] w-[1.375rem]" strokeWidth={active ? 2.2 : 1.9} />
                </span>
                <span className="leading-none">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
