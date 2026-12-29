'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Compass,
  FolderOpen,
  LayoutDashboard,
  LogIn,
  LogOut,
  Play,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { AnimatedThemeToggle } from '@/components/ui/AnimatedThemeToggle';
import {
  LiquidGlassNavTrack,
  type LiquidNavItem,
} from '@/components/ui/LiquidGlassNavTrack';
import { BRAND_NAME, LOGO_ALT, LOGO_PATH } from '@/config/brand';
import { isSfxMuted, playUiClick, setSfxMuted } from '@/lib/gameAudio';
import { getDetectiveRankSummary } from '@/lib/ranks';

const NAV_LINKS: ReadonlyArray<LiquidNavItem> = [
  { href: '/', label: 'Play', icon: Play },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/cases', label: 'Cases', icon: FolderOpen },
  { href: '/story', label: 'Story', icon: Compass },
  { href: '/challenges', label: 'Arena', icon: Trophy },
  { href: '/guide', label: 'Full Guide', icon: BookOpen },
];

export function Navbar() {
  const pathname = usePathname();
  const { isHydrated, store } = usePlayer();
  const { user: authUser, logout } = useAuth();
  const [muted, setMuted] = useState(() => isSfxMuted());
  const shellRef = useRef<HTMLDivElement | null>(null);

  const rankSummary = useMemo(
    () =>
      isHydrated
        ? getDetectiveRankSummary(store.caseProgress)
        : getDetectiveRankSummary({}),
    [isHydrated, store.caseProgress],
  );

  const handleToggleSfx = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    setSfxMuted(nextMuted);
    if (!nextMuted) {
      playUiClick();
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = shellRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${Math.round(e.clientX - rect.left)}px`);
    el.style.setProperty('--gy', `${Math.round(e.clientY - rect.top)}px`);
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const activeHref = NAV_LINKS.find((link) => isActive(link.href))?.href ?? null;

  return (
    <header className="liquid-nav-header sticky top-0 z-40 px-2.5 pt-2 sm:px-5 sm:pt-3">
      <div
        ref={shellRef}
        onPointerMove={handlePointerMove}
        className="liquid-glass-shell mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-2xl px-3 py-1.5 sm:gap-3 sm:px-4 sm:py-2"
      >
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 sm:gap-3"
          onClick={() => playUiClick()}
        >
          <span className="preserve-paper h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-surface-cream/30 bg-surface-paper p-0.5">
            <Image
              src={LOGO_PATH}
              alt={LOGO_ALT}
              width={40}
              height={40}
              className="h-full w-full rounded-md object-contain"
              priority
            />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-display text-base font-extrabold tracking-tight text-surface-paper sm:text-lg">
              {BRAND_NAME.toUpperCase()}
            </span>
            <span className="hidden text-[11px] font-medium text-brand-coral sm:inline">
              Financial Detective Game
            </span>
          </span>
        </Link>

        <LiquidGlassNavTrack
          ariaLabel="Primary navigation"
          items={NAV_LINKS}
          activeHref={activeHref}
          className="hidden rounded-xl border border-white/10 bg-black/15 p-1 lg:flex"
        />

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isHydrated && authUser ? (
            <div className="liquid-glass-btn inline-flex min-h-[44px] max-w-[205px] items-center gap-2 rounded-xl px-3 py-1.5 text-xs text-surface-paper sm:max-w-none sm:gap-2.5">
              <Link
                href="/dashboard"
                onClick={() => playUiClick()}
                className="inline-flex min-h-[36px] min-w-0 items-center gap-1.5 hover:text-brand-coral"
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-brand-coral" aria-hidden="true" />
                <span className="truncate font-bold">{authUser.username}</span>
                <span className="hidden font-mono text-[11px] text-surface-cream/80 xl:inline">
                  &middot; Lv.{rankSummary.level} &middot;{' '}
                  {rankSummary.totalXp.toLocaleString()} XP
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  void logout().then(() => {
                    window.location.assign(new URL('/', window.location.origin).href);
                  });
                }}
                aria-label="Sign out"
                title="Sign out"
                className="ml-0.5 inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center gap-1 rounded-lg bg-ink-charcoal/55 px-2 py-1 text-[11px] font-bold text-brand-coral hover:bg-brand-rust hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Out</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => playUiClick()}
              className="arcade-press liquid-droplet-lens inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log In / Sign Up</span>
            </Link>
          )}

          <AnimatedThemeToggle />

          <button
            type="button"
            onClick={handleToggleSfx}
            aria-label={muted ? 'Unmute UI sound effects' : 'Mute UI sound effects'}
            title={muted ? 'Unmute SFX' : 'Mute SFX'}
            className="liquid-glass-btn inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-surface-cream/65" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-brand-coral" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
