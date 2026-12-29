'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BookOpen,
  Calculator,
  ChevronDown,
  ClipboardList,
  Compass,
  Flame,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Search,
  Settings,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { useAuth } from '@/components/providers/AuthProvider';
import { usePlayer } from '@/components/providers/PlayerProvider';
import { AnimatedThemeToggle } from '@/components/ui/AnimatedThemeToggle';
import { BRAND_NAME, LOGO_ALT, LOGO_PATH } from '@/config/brand';
import { ALL_CASES } from '@/data/cases';
import { QUICK_SPLICES } from '@/data/cases/quickSplices';
import {
  ACCOUNTING_EQUATIONS,
  EXTENDED_EQUATIONS,
} from '@/data/curriculum/equations';
import { computeSolveStreak } from '@/lib/achievements';
import { getAllGlossaryItems } from '@/lib/caseVocab';
import {
  getBonusChallengeXp,
  getCosmeticsSnapshot,
  getServerCosmeticsSnapshot,
  subscribeToCosmetics,
} from '@/lib/cosmetics';
import { isSfxMuted, playUiClick, setSfxMuted } from '@/lib/gameAudio';
import { getDetectiveRankSummary, isCaseClearedPassing } from '@/lib/ranks';

interface SearchEntry {
  id: string;
  label: string;
  category: 'Case' | '1-Min Splice' | 'Equation' | 'Vocab';
  href: string;
  searchText: string;
}

interface SidebarLinkItem {
  id: string;
  href: string;
  matchPath: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
  badgeTone?: 'neutral' | 'alert';
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const { user: authUser, logout } = useAuth();
  const { store, isHydrated } = usePlayer();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [muted, setMuted] = useState(() => isSfxMuted());

  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const quickBtnRef = useRef<HTMLButtonElement | null>(null);
  const quickMenuRef = useRef<HTMLDivElement | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  const cosmetics = useSyncExternalStore(
    subscribeToCosmetics,
    getCosmeticsSnapshot,
    getServerCosmeticsSnapshot,
  );

  const showAppShell = Boolean(authUser) && pathname !== '/login';

  const bonusXp = useMemo(() => getBonusChallengeXp(cosmetics), [cosmetics]);
  const rankSummary = useMemo(() => {
    const base = isHydrated
      ? getDetectiveRankSummary(store.caseProgress, store.quickCaseResults)
      : getDetectiveRankSummary({});
    return { ...base, totalXp: base.totalXp + bonusXp };
  }, [isHydrated, store.caseProgress, store.quickCaseResults, bonusXp]);

  const solveStreak = useMemo(
    () => (isHydrated ? computeSolveStreak(store.caseProgress) : 0),
    [isHydrated, store.caseProgress],
  );

  const openMistakesCount = isHydrated
    ? (store.learningDiagnostics ?? []).length
    : 0;

  const nextCaseSlug = useMemo(() => {
    if (!isHydrated) return ALL_CASES[0]!.slug;
    const unsolved = ALL_CASES.find(
      (c) => !isCaseClearedPassing(store.caseProgress[c.id]),
    );
    return (unsolved ?? ALL_CASES[0]!).slug;
  }, [isHydrated, store.caseProgress]);

  const searchCatalog = useMemo<SearchEntry[]>(() => {
    const items: SearchEntry[] = [];
    for (const c of ALL_CASES) {
      items.push({
        id: `c-${c.id}`,
        label: c.title,
        category: 'Case',
        href: `/cases/${c.slug}`,
        searchText: `${c.title} ${c.fraudSubTypes.join(' ')} ${c.caseNumber}`.toLowerCase(),
      });
    }
    for (const s of QUICK_SPLICES) {
      items.push({
        id: `s-${s.id}`,
        label: `1-Min: ${s.title}`,
        category: '1-Min Splice',
        href: `/quick-cases?splice=${s.id}`,
        searchText: `${s.title} ${s.overview} quick splice`.toLowerCase(),
      });
    }
    for (const eq of ACCOUNTING_EQUATIONS) {
      items.push({
        id: `ae-${eq.id}`,
        label: eq.title,
        category: 'Equation',
        href: '/learn?tab=equations',
        searchText: `${eq.title} ${eq.formula} ${eq.explanation}`.toLowerCase(),
      });
    }
    for (const eq of EXTENDED_EQUATIONS) {
      items.push({
        id: `ee-${eq.id}`,
        label: eq.title,
        category: 'Equation',
        href: '/learn?tab=equations',
        searchText: `${eq.title} ${eq.formula} ${eq.benchmarkSource ?? ''}`.toLowerCase(),
      });
    }
    for (const v of getAllGlossaryItems()) {
      items.push({
        id: `v-${v.id}`,
        label: v.term,
        category: 'Vocab',
        href: '/learn',
        searchText: `${v.term} ${v.category} ${v.simpleDefinition}`.toLowerCase(),
      });
    }
    return items;
  }, []);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return searchCatalog.filter((entry) => entry.searchText.includes(q)).slice(0, 8);
  }, [searchCatalog, searchQuery]);

  // Close menus/drawers on Escape or outside click
  useEffect(() => {
    if (!quickActionsOpen && !searchOpen && !mobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (quickActionsOpen) {
        setQuickActionsOpen(false);
        quickBtnRef.current?.focus();
      }
      if (searchOpen) {
        setSearchOpen(false);
      }
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        quickActionsOpen &&
        !quickMenuRef.current?.contains(target) &&
        !quickBtnRef.current?.contains(target)
      ) {
        setQuickActionsOpen(false);
      }
      if (searchOpen && !searchWrapRef.current?.contains(target)) {
        setSearchOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [quickActionsOpen, searchOpen, mobileMenuOpen]);

  const handleToggleSfx = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    setSfxMuted(nextMuted);
    if (!nextMuted) playUiClick();
  };

  const handleSignOut = () => {
    playUiClick();
    setMobileMenuOpen(false);
    void logout().then(() => {
      window.location.assign(new URL('/', window.location.origin).href);
    });
  };

  if (!showAppShell) {
    return (
      <>
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </>
    );
  }

  const operationsLinks: SidebarLinkItem[] = [
    {
      id: 'dashboard',
      href: '/dashboard',
      matchPath: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'cases',
      href: '/cases',
      matchPath: '/cases',
      label: 'Cases',
      icon: FolderOpen,
      badge: ALL_CASES.length,
    },
    {
      id: 'quick-cases',
      href: '/quick-cases',
      matchPath: '/quick-cases',
      label: '1-Min Splices',
      icon: Timer,
      badge: QUICK_SPLICES.length,
    },
    {
      id: 'equations',
      href: '/learn?tab=equations',
      matchPath: '/learn',
      label: 'Equation Lab',
      icon: Calculator,
      badge: ACCOUNTING_EQUATIONS.length + EXTENDED_EQUATIONS.length,
    },
    {
      id: 'story',
      href: '/story',
      matchPath: '/story',
      label: 'Story Mode',
      icon: Compass,
    },
    {
      id: 'arena',
      href: '/challenges',
      matchPath: '/challenges',
      label: 'Arena & Drops',
      icon: Trophy,
    },
  ];

  const insightsLinks: SidebarLinkItem[] = [
    {
      id: 'report',
      href: '/dashboard?tab=report',
      matchPath: '/dashboard?tab=report',
      label: 'Progress Report',
      icon: ClipboardList,
      badge: openMistakesCount > 0 ? openMistakesCount : undefined,
      badgeTone: openMistakesCount > 0 ? 'alert' : 'neutral',
    },
    {
      id: 'cert',
      href: '/certification',
      matchPath: '/certification',
      label: 'Certification',
      icon: Award,
    },
    {
      id: 'guide',
      href: '/guide',
      matchPath: '/guide',
      label: 'Full Guide',
      icon: BookOpen,
    },
  ];

  const isNavItemActive = (item: SidebarLinkItem) => {
    if (item.id === 'report') return false;
    if (item.id === 'equations') return pathname === '/learn';
    if (item.matchPath === '/dashboard') return pathname === '/dashboard';
    return pathname === item.matchPath || pathname.startsWith(`${item.matchPath}/`);
  };

  const displayName = authUser?.fullName || authUser?.username || 'Detective';
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderNavSection = (
    title: string,
    links: SidebarLinkItem[],
    isCompact: boolean,
    onLinkClick?: () => void,
  ) => (
    <div className="space-y-1">
      {!isCompact ? (
        <p className="px-3 pb-1 font-mono text-[10px] font-bold tracking-wider text-surface-cream/60 uppercase">
          {title}
        </p>
      ) : null}
      {links.map((item) => {
        const Icon = item.icon;
        const active = isNavItemActive(item);
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-label={isCompact ? item.label : undefined}
            aria-current={active ? 'page' : undefined}
            title={isCompact ? item.label : undefined}
            onClick={() => {
              playUiClick();
              onLinkClick?.();
              if (typeof window !== 'undefined') {
                window.setTimeout(() => {
                  window.dispatchEvent(new Event('redtail:url-sync'));
                }, 0);
              }
            }}
            className={`group relative flex min-h-[44px] items-center rounded-xl transition-colors ${
              isCompact ? 'justify-center px-2' : 'justify-between gap-2 px-3'
            } ${
              active
                ? 'bg-brand-primary text-white font-bold'
                : 'text-surface-cream/85 hover:bg-white/10 hover:text-surface-paper'
            }`}
          >
            {active ? (
              <span
                aria-hidden="true"
                className="absolute inset-y-2 left-0 w-1 rounded-r bg-brand-coral"
              />
            ) : null}
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCompact ? (
                <span className="truncate text-sm">{item.label}</span>
              ) : null}
            </span>
            {!isCompact && item.badge !== undefined ? (
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                  item.badgeTone === 'alert'
                    ? 'bg-brand-coral text-ink-charcoal'
                    : active
                      ? 'bg-black/25 text-white'
                      : 'bg-surface-slate text-brand-coral'
                }`}
              >
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop Persistent Collapsible Left Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`app-shell-sidebar sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-white/10 bg-[#1A1E1D] text-surface-cream transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        {/* Brand Header & Collapse Control */}
        <div
          className={`flex h-16 items-center border-b border-white/10 ${
            collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-3'
          }`}
        >
          <Link
            href="/dashboard"
            onClick={() => playUiClick()}
            className="flex min-w-0 items-center gap-2.5 rounded-lg"
          >
            <span className="preserve-paper h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-surface-cream/30 bg-surface-paper p-0.5">
              <Image
                src={LOGO_PATH}
                alt={LOGO_ALT}
                width={36}
                height={36}
                className="h-full w-full rounded object-contain"
              />
            </span>
            {!collapsed ? (
              <span className="truncate font-display text-sm font-extrabold tracking-tight text-surface-paper">
                {BRAND_NAME.toUpperCase()}
              </span>
            ) : null}
          </Link>
          {!collapsed ? (
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-label="Collapse sidebar"
              onClick={() => {
                playUiClick();
                setCollapsed(true);
              }}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-surface-cream/75 hover:bg-white/10 hover:text-surface-paper"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {collapsed ? (
          <div className="flex justify-center border-b border-white/10 py-2">
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-label="Expand sidebar"
              onClick={() => {
                playUiClick();
                setCollapsed(false);
              }}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-surface-cream/80 hover:bg-white/10 hover:text-surface-paper"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {/* Real Detective Profile Card */}
        <div className="border-b border-white/10 p-3">
          {collapsed ? (
            <Link
              href="/dashboard"
              aria-label={`Detective profile: ${displayName}`}
              title={`${displayName} (${rankSummary.rankName})`}
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary font-display text-sm font-extrabold text-white"
            >
              {initials}
            </Link>
          ) : (
            <Link
              href="/dashboard"
              onClick={() => playUiClick()}
              className="block rounded-xl border border-white/10 bg-[#232827] p-3 transition-colors hover:border-brand-coral/60"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-primary font-display text-sm font-extrabold text-white">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-extrabold text-surface-paper">
                    {displayName}
                  </p>
                  <p className="truncate font-mono text-[11px] font-bold text-brand-coral">
                    {rankSummary.rankName}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1 border-t border-white/10 pt-2 text-center font-mono text-[11px]">
                <div>
                  <p className="text-surface-cream/60">XP</p>
                  <p className="font-bold text-surface-paper">
                    {rankSummary.totalXp.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-surface-cream/60">Streak</p>
                  <p className="font-bold text-brand-coral">{solveStreak}x</p>
                </div>
                <div>
                  <p className="text-surface-cream/60">Lv</p>
                  <p className="font-bold text-surface-paper">
                    {rankSummary.level}
                  </p>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Grouped Navigation Links */}
        <nav
          aria-label="Sidebar primary navigation"
          className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
        >
          {renderNavSection('Operations', operationsLinks, collapsed)}
          {renderNavSection('Insights', insightsLinks, collapsed)}
        </nav>

        {/* Account Footer */}
        <div className="space-y-1 border-t border-white/10 p-2.5">
          <Link
            href="/dashboard?tab=settings"
            aria-label={collapsed ? 'Account Settings' : undefined}
            title={collapsed ? 'Account Settings' : undefined}
            onClick={() => {
              playUiClick();
              if (typeof window !== 'undefined') {
                window.setTimeout(() => {
                  window.dispatchEvent(new Event('redtail:url-sync'));
                }, 0);
              }
            }}
            className={`flex min-h-[44px] items-center rounded-xl text-surface-cream/85 hover:bg-white/10 hover:text-surface-paper ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed ? (
              <span className="truncate text-sm">Account Settings</span>
            ) : null}
          </Link>
          <button
            type="button"
            aria-label={collapsed ? 'Sign out' : undefined}
            title={collapsed ? 'Sign out' : undefined}
            onClick={handleSignOut}
            className={`flex min-h-[44px] w-full items-center rounded-xl text-brand-coral hover:bg-brand-rust hover:text-white ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed ? (
              <span className="truncate text-sm font-bold">Sign Out</span>
            ) : null}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile workspace navigation"
        >
          <button
            type="button"
            aria-label="Close navigation menu backdrop"
            onClick={() => {
              setMobileMenuOpen(false);
              mobileTriggerRef.current?.focus();
            }}
            className="fixed inset-0 bg-black/60"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#1A1E1D] text-surface-cream shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="font-display text-base font-extrabold text-surface-paper">
                {BRAND_NAME}
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => {
                  playUiClick();
                  setMobileMenuOpen(false);
                  mobileTriggerRef.current?.focus();
                }}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-surface-cream hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
              {renderNavSection('Operations', operationsLinks, false, () =>
                setMobileMenuOpen(false),
              )}
              {renderNavSection('Insights', insightsLinks, false, () =>
                setMobileMenuOpen(false),
              )}
            </nav>
            <div className="space-y-1 border-t border-white/10 p-3">
              <Link
                href="/dashboard?tab=settings"
                onClick={() => {
                  playUiClick();
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm text-surface-cream/90 hover:bg-white/10"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                <span>Account Settings</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-bold text-brand-coral hover:bg-brand-rust hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Column: Top Utility Bar + Workspace Content + Footer */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="app-shell-topbar sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-white/10 bg-[#1A1E1D] px-3 text-surface-cream sm:gap-3 sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            {/* Mobile Menu Trigger */}
            <button
              ref={mobileTriggerRef}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              onClick={() => {
                playUiClick();
                setMobileMenuOpen(true);
              }}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-[#262B2A] px-3 text-xs font-bold text-surface-paper hover:border-brand-coral lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </button>

            {/* Quick Actions Dropdown */}
            <div className="relative hidden sm:block">
              <button
                ref={quickBtnRef}
                type="button"
                aria-expanded={quickActionsOpen}
                aria-haspopup="menu"
                onClick={() => {
                  playUiClick();
                  setQuickActionsOpen((prev) => !prev);
                  setSearchOpen(false);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#262B2A] px-3 text-xs font-bold text-surface-paper hover:border-brand-coral"
              >
                <Zap className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
                <span>Quick Actions</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {quickActionsOpen ? (
                <div
                  ref={quickMenuRef}
                  role="menu"
                  aria-label="Quick actions"
                  className="animate-pop-in absolute left-0 top-[calc(100%+8px)] z-40 w-64 rounded-xl border border-white/15 bg-[#232827] p-1.5 shadow-xl"
                >
                  {[
                    {
                      label: 'Start Next Case',
                      href: `/cases/${nextCaseSlug}`,
                      icon: Play,
                    },
                    {
                      label: 'Launch 1-Min Quick Splice',
                      href: '/quick-cases',
                      icon: Timer,
                    },
                    {
                      label: 'Open Equation Lab (15)',
                      href: '/learn?tab=equations',
                      icon: Calculator,
                    },
                    {
                      label: 'View Learning Progress Report',
                      href: '/dashboard?tab=report',
                      icon: ClipboardList,
                    },
                    {
                      label: 'Take Certification Exam',
                      href: '/certification',
                      icon: Award,
                    },
                  ].map((action) => {
                    const Icon = action.icon;
                    return (
                      <Link
                        key={action.label}
                        role="menuitem"
                        href={action.href}
                        onClick={() => {
                          playUiClick();
                          setQuickActionsOpen(false);
                          if (typeof window !== 'undefined') {
                            window.setTimeout(() => {
                              window.dispatchEvent(new Event('redtail:url-sync'));
                            }, 0);
                          }
                        }}
                        className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-surface-cream hover:bg-brand-primary hover:text-white"
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{action.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Global Instant Search */}
            <div ref={searchWrapRef} className="relative min-w-0 flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-cream/60"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search cases, 1-minute splices, equations, and vocab"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search cases, splices, equations, vocab..."
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#262B2A] pl-9 pr-3 text-xs text-surface-paper placeholder:text-surface-cream/55 focus:border-brand-coral sm:text-sm"
              />

              {searchOpen && searchQuery.trim().length > 0 ? (
                <div
                  role="listbox"
                  aria-label="Search results"
                  className="animate-pop-in absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-xl border border-white/15 bg-[#232827] p-1.5 shadow-xl"
                >
                  {searchMatches.length === 0 ? (
                    <p className="px-3 py-3 text-xs text-surface-cream/75">
                      No matching cases, splices, equations, or vocab terms.
                    </p>
                  ) : (
                    searchMatches.map((entry) => (
                      <Link
                        key={entry.id}
                        role="option"
                        aria-selected={false}
                        href={entry.href}
                        onClick={() => {
                          playUiClick();
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs hover:bg-brand-primary hover:text-white"
                      >
                        <span className="truncate font-bold text-surface-paper">
                          {entry.label}
                        </span>
                        <span className="shrink-0 rounded bg-black/25 px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-coral">
                          {entry.category}
                        </span>
                      </Link>
                    ))
                  )}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-[#262B2A] px-2.5 py-2 font-mono text-xs font-bold text-surface-paper md:inline-flex">
              <Flame className="h-3.5 w-3.5 text-brand-coral" aria-hidden="true" />
              <span>{solveStreak}x</span>
              <span className="text-surface-cream/40">|</span>
              <span className="text-brand-coral">
                {rankSummary.totalXp.toLocaleString()} XP
              </span>
            </span>

            <AnimatedThemeToggle />

            <button
              type="button"
              onClick={handleToggleSfx}
              aria-label={muted ? 'Unmute UI sound effects' : 'Mute UI sound effects'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-[#262B2A] text-surface-cream hover:border-brand-coral"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-surface-cream/65" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-brand-coral" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/dashboard"
              onClick={() => playUiClick()}
              aria-label={`Open dashboard for ${displayName}`}
              className="hidden min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#262B2A] px-2.5 py-1.5 text-xs font-bold text-surface-paper hover:border-brand-coral sm:inline-flex"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-primary font-display text-xs font-extrabold text-white">
                {initials}
              </span>
              <span className="hidden max-w-[110px] truncate xl:inline">
                {authUser?.username}
              </span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}
