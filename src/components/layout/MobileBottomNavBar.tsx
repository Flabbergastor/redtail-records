'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BarChart3,
  BookOpen,
  Compass,
  FolderOpen,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  MoreHorizontal,
  Scale,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  LiquidGlassNavTrack,
  type LiquidNavItem,
} from '@/components/ui/LiquidGlassNavTrack';
import { playUiClick } from '@/lib/gameAudio';

const PRIMARY_ITEMS: ReadonlyArray<LiquidNavItem> = [
  { href: '/dashboard', label: 'Dash', icon: LayoutDashboard },
  { href: '/cases', label: 'Cases', icon: FolderOpen },
  { href: '/quick-cases', label: '1-Min', icon: Timer },
  { href: '/learn', label: 'Learn', icon: GraduationCap },
  { href: '/', label: 'Play', icon: Home },
];

const MORE_ITEMS = [
  { href: '/dashboard?tab=report', label: 'Progress Report', icon: BarChart3 },
  { href: '/story', label: 'Story Mode', icon: Compass },
  { href: '/challenges', label: 'Arena & Drops', icon: Trophy },
  { href: '/guide', label: 'Full Guide', icon: BookOpen },
  { href: '/certification', label: 'Certification', icon: Award },
  { href: '/metrics', label: 'Metrics', icon: BarChart3 },
  { href: '/legal', label: 'Privacy & Legal', icon: Scale },
] as const;

export function MobileBottomNavBar() {
  const pathname = usePathname();
  const { user: authUser, logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);
  const barRef = useRef<HTMLElement | null>(null);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const activePrimaryHref =
    PRIMARY_ITEMS.find((item) => isActive(item.href))?.href ?? null;
  const isMoreRouteActive = MORE_ITEMS.some((item) => isActive(item.href));

  const handleBarPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = barRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${Math.round(e.clientX - rect.left)}px`);
    el.style.setProperty('--gy', `${Math.round(e.clientY - rect.top)}px`);
  };

  useEffect(() => {
    if (!moreOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false);
        moreBtnRef.current?.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (sheetRef.current?.contains(target)) return;
      if (moreBtnRef.current?.contains(target)) return;
      setMoreOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [moreOpen]);

  return (
    <div
      data-testid="mobile-bottom-nav"
      className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] lg:hidden"
    >
      <div className="pointer-events-auto relative w-full max-w-md">
        {moreOpen ? (
          <div
            ref={sheetRef}
            id="mobile-more-nav-sheet"
            role="dialog"
            aria-label="More navigation pages"
            className="animate-pop-in liquid-glass-shell mb-2.5 rounded-2xl p-2.5"
          >
            <div className="mb-1.5 flex items-center justify-between px-1.5">
              <span className="font-mono text-[11px] font-bold text-brand-coral uppercase">
                More Pages
              </span>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  setMoreOpen(false);
                  moreBtnRef.current?.focus();
                }}
                aria-label="Close more pages menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-surface-cream/85 hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {MORE_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      playUiClick();
                      setMoreOpen(false);
                    }}
                    className={`flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                      active
                        ? 'liquid-droplet-lens text-white'
                        : 'liquid-glass-btn text-surface-cream hover:text-brand-coral'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}

              {authUser ? (
                <button
                  type="button"
                  onClick={() => {
                    playUiClick();
                    setMoreOpen(false);
                    void logout().then(() => {
                      window.location.assign(new URL('/', window.location.origin).href);
                    });
                  }}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border border-brand-coral/40 bg-brand-rust/40 px-3 py-2 text-xs font-bold text-surface-paper hover:bg-brand-rust hover:text-white"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => {
                    playUiClick();
                    setMoreOpen(false);
                  }}
                  className="liquid-droplet-lens flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-white"
                >
                  <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Log In</span>
                </Link>
              )}
            </div>
          </div>
        ) : null}

        <nav
          ref={barRef}
          aria-label="Mobile bottom navigation"
          onPointerMove={handleBarPointerMove}
          className="liquid-glass-shell flex items-center justify-between gap-1 rounded-2xl p-1.5"
        >
          <LiquidGlassNavTrack
            as="div"
            compactMobile
            items={PRIMARY_ITEMS}
            activeHref={activePrimaryHref}
            onNavigate={() => setMoreOpen(false)}
            className="min-w-0 flex-1"
          />

          <button
            ref={moreBtnRef}
            type="button"
            aria-expanded={moreOpen}
            aria-controls="mobile-more-nav-sheet"
            aria-label="More pages"
            onClick={() => {
              playUiClick();
              setMoreOpen((prev) => !prev);
            }}
            className={`arcade-press relative z-10 flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl px-2.5 py-2 text-xs font-extrabold transition-colors ${
              moreOpen || isMoreRouteActive
                ? 'liquid-droplet-lens text-white'
                : 'text-surface-cream/85 hover:bg-white/10 hover:text-surface-paper'
            }`}
          >
            <MoreHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </div>
  );
}
