'use client';

import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef } from 'react';
import { playUiClick } from '@/lib/gameAudio';

export interface LiquidNavItem {
  href: string;
  label: string;
  icon?: LucideIcon;
}

export interface LiquidGlassNavTrackProps {
  items: ReadonlyArray<LiquidNavItem>;
  activeHref: string | null;
  ariaLabel?: string;
  as?: 'nav' | 'div';
  compactMobile?: boolean;
  onNavigate?: () => void;
  className?: string;
}

interface SpringState {
  leadX: number;
  leadW: number;
  trailX: number;
  trailW: number;
  targetX: number;
  targetW: number;
  initialized: boolean;
  hasTarget: boolean;
}

export function LiquidGlassNavTrack({
  items,
  activeHref,
  ariaLabel = 'Navigation track',
  as = 'nav',
  compactMobile = false,
  onNavigate,
  className = '',
}: LiquidGlassNavTrackProps) {
  const rawId = useId().replace(/:/g, '');
  const gooId = `liquid-goo-${rawId}`;

  const containerRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const leadRef = useRef<HTMLDivElement | null>(null);
  const trailRef = useRef<HTMLDivElement | null>(null);
  const hoverRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const springRef = useRef<SpringState>({
    leadX: 0,
    leadW: 0,
    trailX: 0,
    trailW: 0,
    targetX: 0,
    targetW: 0,
    initialized: false,
    hasTarget: false,
  });

  const activeIndex = items.findIndex((item) => item.href === activeHref);

  useEffect(() => {
    const syncDropletsDom = (
      lx: number,
      lw: number,
      tx: number,
      tw: number,
      visible: boolean,
    ) => {
      const leadEl = leadRef.current;
      const trailEl = trailRef.current;
      if (!leadEl || !trailEl) return;

      if (!visible || lw <= 0) {
        leadEl.style.opacity = '0';
        trailEl.style.opacity = '0';
        return;
      }

      leadEl.style.opacity = '1';
      leadEl.style.width = `${lw}px`;
      leadEl.style.transform = `translate3d(${lx}px, 0, 0)`;

      trailEl.style.opacity = '0.92';
      trailEl.style.width = `${tw}px`;
      trailEl.style.transform = `translate3d(${tx}px, 0, 0)`;
    };

    const measureTarget = () => {
      const s = springRef.current;
      if (activeIndex < 0) {
        s.hasTarget = false;
        syncDropletsDom(0, 0, 0, 0, false);
        return;
      }
      const el = itemRefs.current[activeIndex];
      if (!el) return;

      const x = el.offsetLeft;
      const w = el.offsetWidth;
      s.targetX = x;
      s.targetW = w;
      s.hasTarget = true;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!s.initialized || reduced) {
        s.leadX = x;
        s.leadW = w;
        s.trailX = x;
        s.trailW = w;
        s.initialized = true;
        syncDropletsDom(x, w, x, w, true);
        return;
      }

      if (rafRef.current === null) {
        const tick = () => {
          const st = springRef.current;
          if (!st.hasTarget) {
            rafRef.current = null;
            return;
          }

          // Smooth monotonic fluid glide (zero overshoot oscillation)
          st.leadX += (st.targetX - st.leadX) * 0.28;
          st.leadW += (st.targetW - st.leadW) * 0.28;
          st.trailX += (st.targetX - st.trailX) * 0.15;
          st.trailW += (st.targetW - st.trailW) * 0.15;

          syncDropletsDom(
            st.leadX,
            st.leadW,
            st.trailX,
            st.trailW,
            true,
          );

          const settled =
            Math.abs(st.targetX - st.leadX) < 0.2 &&
            Math.abs(st.targetX - st.trailX) < 0.2 &&
            Math.abs(st.targetW - st.leadW) < 0.2 &&
            Math.abs(st.targetW - st.trailW) < 0.2;

          if (settled) {
            st.leadX = st.targetX;
            st.leadW = st.targetW;
            st.trailX = st.targetX;
            st.trailW = st.targetW;
            syncDropletsDom(st.targetX, st.targetW, st.targetX, st.targetW, true);
            rafRef.current = null;
            return;
          }

          rafRef.current = window.requestAnimationFrame(tick);
        };

        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    measureTarget();

    const targetEl = containerRef.current;
    const ro =
      typeof ResizeObserver !== 'undefined' && targetEl
        ? new ResizeObserver(() => measureTarget())
        : null;
    if (ro && targetEl) {
      ro.observe(targetEl);
    }

    return () => {
      if (ro) ro.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeIndex, items.length]);

  const handleHoverEnter = (idx: number) => {
    const hoverEl = hoverRef.current;
    const anchor = itemRefs.current[idx];
    if (!hoverEl || !anchor || idx === activeIndex) {
      if (hoverEl) hoverEl.style.opacity = '0';
      return;
    }
    hoverEl.style.opacity = '1';
    hoverEl.style.width = `${anchor.offsetWidth}px`;
    hoverEl.style.transform = `translate3d(${anchor.offsetLeft}px, 0, 0)`;
  };

  const handleTrackLeave = () => {
    if (hoverRef.current) {
      hoverRef.current.style.opacity = '0';
    }
  };

  const Wrapper = as;

  return (
    <Wrapper
      ref={(node) => {
        containerRef.current = node;
      }}
      aria-label={as === 'nav' ? ariaLabel : undefined}
      onPointerLeave={handleTrackLeave}
      className={`relative flex items-center ${compactMobile ? 'gap-1' : 'gap-1'} ${className}`.trim()}
    >
      {/* Hidden SVG metaball goo filter */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id={gooId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -7"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Hover meniscus highlight */}
      <div
        ref={hoverRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0.5 left-0 rounded-xl bg-white/15 opacity-0 transition-[transform,width,opacity] duration-150 ease-out motion-reduce:transition-none"
      />

      {/* Filtered liquid droplet physics layer (kept behind crisp z-10 labels) */}
      <div
        aria-hidden="true"
        style={{ filter: `url(#${gooId})` }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          ref={trailRef}
          className="liquid-droplet-lens absolute inset-y-0.5 left-0 rounded-xl opacity-0 will-change-transform"
        />
        <div
          ref={leadRef}
          className="liquid-droplet-lens absolute inset-y-0.5 left-0 rounded-xl opacity-0 will-change-transform"
        />
      </div>

      {/* Crisp foreground navigation links */}
      {items.map((item, idx) => {
        const Icon = item.icon;
        const isCurrent = idx === activeIndex;

        return (
          <Link
            key={item.href}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            href={item.href}
            aria-label={item.label}
            aria-current={isCurrent ? 'page' : undefined}
            onPointerEnter={() => handleHoverEnter(idx)}
            onClick={() => {
              playUiClick();
              onNavigate?.();
            }}
            className={
              compactMobile
                ? `relative z-10 flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-extrabold transition-[color,padding] duration-200 ${
                    isCurrent
                      ? 'flex-[1.35] px-3 text-white'
                      : 'min-w-[44px] flex-1 text-surface-cream/85 hover:text-surface-paper'
                  }`
                : `relative z-10 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors xl:text-sm ${
                    isCurrent
                      ? 'text-white'
                      : 'text-surface-cream/85 hover:text-surface-paper'
                  }`
            }
          >
            {Icon ? (
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
            {compactMobile ? (
              <span
                className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-200 motion-reduce:transition-none ${
                  isCurrent ? 'max-w-[72px] opacity-100' : 'max-w-0 opacity-0'
                }`}
              >
                {item.label}
              </span>
            ) : (
              <span className="whitespace-nowrap">{item.label}</span>
            )}
          </Link>
        );
      })}
    </Wrapper>
  );
}
