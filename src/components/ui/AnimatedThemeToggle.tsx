'use client';

import { useId, useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { playUiClick } from '@/lib/gameAudio';
import {
  applyTheme,
  getServerThemeSnapshot,
  getThemeSnapshot,
  subscribeToTheme,
} from '@/lib/theme';

interface ViewTransitionLike {
  ready: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

export function AnimatedThemeToggle() {
  const maskId = useId().replace(/:/g, '');
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const isDark = theme === 'dark';

  const handleToggle = () => {
    playUiClick();
    const nextTheme = isDark ? 'light' : 'dark';
    const doc = document as DocumentWithViewTransition;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!doc.startViewTransition || reducedMotion || !buttonRef.current) {
      applyTheme(nextTheme);
      return;
    }

    const rect = buttonRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy),
    );

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        applyTheme(nextTheme);
      });
    });

    void transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${cx}px ${cy}px)`,
              `circle(${maxRadius}px at ${cx}px ${cy}px)`,
            ],
          },
          {
            duration: 380,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        // Fallback when pseudo-element animation is skipped by browser
      });
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="arcade-press liquid-glass-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl"
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        aria-hidden="true"
        className={`transition-transform duration-300 ease-out motion-reduce:transition-none ${
          isDark ? '-rotate-45 text-brand-coral' : 'rotate-90 text-surface-cream/90'
        }`}
      >
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            cx={isDark ? 12 : 29}
            cy={isDark ? 4 : 4}
            r="9"
            fill="black"
            className="transition-all duration-300 ease-out motion-reduce:transition-none"
          />
        </mask>

        <circle
          cx="12"
          cy="12"
          r={isDark ? 9 : 5}
          fill="currentColor"
          mask={`url(#${maskId})`}
          className="transition-all duration-300 ease-out motion-reduce:transition-none"
        />

        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={`origin-center transition-all duration-300 ease-out motion-reduce:transition-none ${
            isDark ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.6" y1="4.6" x2="6" y2="6" />
          <line x1="18" y1="18" x2="19.4" y2="19.4" />
          <line x1="4.6" y1="19.4" x2="6" y2="18" />
          <line x1="18" y1="6" x2="19.4" y2="4.6" />
        </g>
      </svg>
    </button>
  );
}
