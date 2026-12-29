import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CertificationClient } from '@/components/certification/CertificationClient';
import { QuickTutorialModal } from '@/components/onboarding/QuickTutorialModal';
import { CERT_EXAM_QUESTIONS } from '@/data/certification/examQuestions';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { PlayerProvider } from '@/components/providers/PlayerProvider';
import {
  TUTORIAL_STORAGE_KEY,
  loadTutorialProgressForUser,
} from '@/lib/tutorialStorage';

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));
import { ALL_CASES } from '@/data/cases';
import {
  ACCOUNTING_EQUATIONS,
  EXTENDED_EQUATIONS,
  evaluateExtendedEquation,
} from '@/data/curriculum/equations';
import { VOCAB_TERMS } from '@/data/curriculum/vocabTerms';
import {
  getAllGlossaryIds,
  getAllGlossaryItems,
  getCaseVocabTerms,
} from '@/lib/caseVocab';
import {
  AUTH_ACCOUNTS_KEY,
  AUTH_SESSION_KEY,
  getAuthSessionSnapshot,
  getRegisteredAccountCount,
  loginDetectiveAccount,
  logoutDetectiveAccount,
  registerDetectiveAccount,
  syncActiveAccountSnapshot,
} from '@/lib/authAccounts';
import {
  isPublicRoute,
  sanitizeNextPath,
} from '@/lib/routeGuard';
import {
  STORAGE_KEY,
  createInitialStoreState,
  saveStoreState,
} from '@/lib/storage';
import { NextRequest } from 'next/server';
import { PATCH as accountPatch } from '@/app/api/auth/account/route';
import { POST as deleteAccountPost } from '@/app/api/auth/delete-account/route';
import { AccountSettingsPanel } from '@/components/dashboard/AccountSettingsPanel';
import {
  AGE_CONFIRMATION_STATEMENT,
  LEGAL_DISCLAIMERS,
} from '@/config/brand';
import { normalizeSupabaseBaseUrl } from '@/lib/supabaseAuthServer';
import { proxy } from '@/proxy';

describe('Case Vocab Resolver (Beginner-Friendly Educational Support)', () => {
  it('covers all 34 curriculum vocab terms without missing IDs', () => {
    const glossaryIds = new Set(getAllGlossaryIds());
    for (const term of VOCAB_TERMS) {
      expect(glossaryIds.has(term.id), `Missing glossary entry for ${term.id}`).toBe(true);
    }

    const items = getAllGlossaryItems();
    expect(items.length).toBeGreaterThanOrEqual(40);
    for (const item of items) {
      expect(item.term.trim().length).toBeGreaterThan(0);
      expect(item.simpleDefinition.trim().length).toBeGreaterThan(10);
      expect(item.watchFor.trim().length).toBeGreaterThan(5);
    }
  });

  it('returns >= 4 non-empty plain-English terms across all 50 cases', () => {
    expect(ALL_CASES.length).toBe(50);
    for (const caseDef of ALL_CASES) {
      const terms = getCaseVocabTerms(caseDef);
      expect(terms.length, `${caseDef.id} vocab count`).toBeGreaterThanOrEqual(4);
      for (const item of terms) {
        expect(item.term.trim().length).toBeGreaterThan(0);
        expect(item.simpleDefinition.trim().length).toBeGreaterThan(10);
        expect(item.watchFor.trim().length).toBeGreaterThan(5);
      }
    }
  });
});

describe('Zero-PII Detective Account Authentication & Multi-Account Isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    logoutDetectiveAccount();
  });

  it('rejects PII usernames, short passcodes, and unchecked 13+ permission', () => {
    const unchecked = registerDetectiveAccount({
      username: 'FoxKid',
      passcode: 'fox123',
      ageConfirmed: false,
    });
    expect(unchecked.ok).toBe(false);

    const pii = registerDetectiveAccount({
      username: 'kid@school.edu',
      passcode: 'fox123',
      ageConfirmed: true,
    });
    expect(pii.ok).toBe(false);

    const shortPass = registerDetectiveAccount({
      username: 'FoxKid',
      passcode: '12',
      ageConfirmed: true,
    });
    expect(shortPass.ok).toBe(false);
  });

  it('registers, hashes passcodes without storing raw passcode, switches accounts with isolated progress, and contains zero PII keys', () => {
    const reg1 = registerDetectiveAccount({
      username: 'FoxStudent',
      passcode: 'secret99',
      ageConfirmed: true,
    });
    expect(reg1.ok).toBe(true);
    expect(getAuthSessionSnapshot()?.username).toBe('FoxStudent');
    expect(getRegisteredAccountCount()).toBe(1);

    // Save progress under FoxStudent
    const state1 = createInitialStoreState();
    state1.player = {
      alias: 'FoxStudent',
      ageConfirmed: true,
      confirmedAtIso: new Date().toISOString(),
    };
    state1.caseProgress['case-01'] = {
      caseId: 'case-01',
      status: 'completed',
      currentStage: 'conclusion_score',
      bestScore: 700,
      lastScore: 700,
      bestStars: 3,
      bestAccuracyPercent: 100,
      passed: true,
      attempts: 1,
      completions: 1,
      replays: 0,
      lastDurationSec: 120,
      bestDurationSec: 120,
      lastPlayedAtIso: new Date().toISOString(),
    };
    saveStoreState(state1);
    syncActiveAccountSnapshot();

    // Ensure raw passcode is never persisted in localStorage
    const rawAccounts = window.localStorage.getItem(AUTH_ACCOUNTS_KEY) ?? '';
    expect(rawAccounts).not.toContain('secret99');

    // Sign out clears active session and active store
    logoutDetectiveAccount();
    expect(getAuthSessionSnapshot()).toBeNull();
    expect(window.localStorage.getItem(AUTH_SESSION_KEY)).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    // Wrong passcode fails
    const badLogin = loginDetectiveAccount({
      username: 'FoxStudent',
      passcode: 'wrongpass',
    });
    expect(badLogin.ok).toBe(false);
    expect(getAuthSessionSnapshot()).toBeNull();

    // Create second account (isolated empty progress)
    const reg2 = registerDetectiveAccount({
      username: 'OwlSleuth',
      passcode: 'owl456',
      ageConfirmed: true,
    });
    expect(reg2.ok).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    // Log back into FoxStudent and verify saved progress returns
    const goodLogin = loginDetectiveAccount({
      username: 'FoxStudent',
      passcode: 'secret99',
    });
    expect(goodLogin.ok).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain('case-01');

    // Zero PII keywords anywhere in localStorage
    const dump = JSON.stringify(window.localStorage).toLowerCase();
    expect(dump).not.toContain('email');
    expect(dump).not.toContain('phonenumber');
    expect(dump).not.toContain('streetaddress');
  });
});

describe('Supabase URL Normalization Helper', () => {
  it('strips /rest/v1 and trailing slashes from Supabase project URLs', () => {
    expect(
      normalizeSupabaseBaseUrl('https://ggmcixhdjepwaujmehtr.supabase.co/rest/v1/'),
    ).toBe('https://ggmcixhdjepwaujmehtr.supabase.co');
    expect(
      normalizeSupabaseBaseUrl('https://ggmcixhdjepwaujmehtr.supabase.co/'),
    ).toBe('https://ggmcixhdjepwaujmehtr.supabase.co');
    expect(normalizeSupabaseBaseUrl('placeholder_supabase_url')).toBeNull();
  });
});

describe('Route Access Guard & Redirect Sanitization', () => {
  it('allows only /, /login, and /legal as public routes and locks everything else', () => {
    expect(isPublicRoute('/')).toBe(true);
    expect(isPublicRoute('/login')).toBe(true);
    expect(isPublicRoute('/legal')).toBe(true);

    for (const protectedPath of [
      '/cases',
      '/cases/case-01',
      '/dashboard',
      '/story',
      '/challenges',
      '/learn',
      '/guide',
      '/metrics',
      '/certification',
    ]) {
      expect(isPublicRoute(protectedPath), `${protectedPath} must require sign-in`).toBe(false);
    }
  });

  it('sanitizes ?next= redirect targets to block open redirects', () => {
    expect(sanitizeNextPath('/cases')).toBe('/cases');
    expect(sanitizeNextPath('/cases/case-01?mode=hardcore')).toBe('/cases/case-01?mode=hardcore');
    expect(sanitizeNextPath(null)).toBe('/dashboard');
    expect(sanitizeNextPath('/login')).toBe('/dashboard');
    expect(sanitizeNextPath('//evil.com')).toBe('/dashboard');
    expect(sanitizeNextPath('https://evil.com')).toBe('/dashboard');
  });

  it('redirects legacy redtail-record.vercel.app host permanently to redtail-records.vercel.app', () => {
    const legacyReq = new NextRequest(
      'https://redtail-record.vercel.app/cases?mode=hardcore',
      {
        headers: { host: 'redtail-record.vercel.app' },
      },
    );
    const legacyRes = proxy(legacyReq);
    expect(legacyRes.status).toBe(308);
    expect(legacyRes.headers.get('location')).toBe(
      'https://redtail-records.vercel.app/cases?mode=hardcore',
    );

    const canonicalReq = new NextRequest('https://redtail-records.vercel.app/', {
      headers: { host: 'redtail-records.vercel.app' },
    });
    const canonicalRes = proxy(canonicalReq);
    expect(canonicalRes.status).toBe(200);
    expect(canonicalRes.headers.get('location')).toBeNull();
  });
});

describe('First-Visit Quick Tutorial Walkthrough (Post-Sign-In, Per-Account & Skippable)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubSession(user: {
    id: string;
    username: string;
    fullName: string;
    email: string;
    createdAt: string;
  } | null) {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          authenticated: Boolean(user),
          user,
          progress: null,
          cosmetics: null,
        }),
      }),
    );
  }

  function renderTutorial() {
    return render(
      React.createElement(
        PlayerProvider,
        null,
        React.createElement(
          AuthProvider,
          null,
          React.createElement(QuickTutorialModal, null),
        ),
      ),
    );
  }

  it('does NOT open before sign-in', async () => {
    stubSession(null);
    renderTutorial();
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('auto-opens after sign-in, restores exact step/clue after remount, stays closed after Finish, and isolates separate accounts', async () => {
    stubSession({
      id: 'u-1',
      username: 'FoxOne',
      fullName: 'Fox One',
      email: 'fox1@example.com',
      createdAt: '2026-01-01T00:00:00Z',
    });

    const first = renderTutorial();
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/step 1 of 5/i)).toBeInTheDocument();

    // Step 2: Vocab chip toggle
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/step 2 of 5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /shell vendor/i }));
    expect(screen.getByText(/fake company set up on paper/i)).toBeInTheDocument();

    // Step 3: Mock invoice red flag
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/step 3 of 5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /wire routing/i }));
    expect(screen.getByText(/clue found/i)).toBeInTheDocument();

    // Simulate page refresh by unmounting and remounting
    first.unmount();
    const second = renderTutorial();
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/step 3 of 5/i)).toBeInTheDocument();
    expect(screen.getByText(/clue found/i)).toBeInTheDocument();

    // Step 4: Equation Lab toggle
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/step 4 of 5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /inflated pitch/i }));
    expect(screen.getByText(/\$20,500,000/)).toBeInTheDocument();
    expect(screen.getByText(/status: red flag/i)).toBeInTheDocument();

    // Step 5: Finish tutorial persists completion
    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(screen.getByText(/step 5 of 5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /finish tutorial/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(loadTutorialProgressForUser('u-1').status).toBe('completed');
    expect(window.localStorage.getItem(TUTORIAL_STORAGE_KEY)).toContain('"u-1"');

    // Remounting u-1 after completion never reopens tutorial
    second.unmount();
    const third = renderTutorial();
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    third.unmount();

    // Different account u-2 on the same browser still gets the tutorial and can skip it
    stubSession({
      id: 'u-2',
      username: 'OwlTwo',
      fullName: 'Owl Two',
      email: 'owl2@example.com',
      createdAt: '2026-01-01T00:00:00Z',
    });
    const fourth = renderTutorial();
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/step 1 of 5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /skip tutorial/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(loadTutorialProgressForUser('u-2').status).toBe('skipped');
    expect(loadTutorialProgressForUser('u-1').status).toBe('completed');

    fourth.unmount();
    renderTutorial();
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Certification Exam (40 Questions + 5 Expert + Bonus Question 41 Integrity Pledge)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          authenticated: true,
          user: {
            id: 'cert-user-1',
            username: 'CertFox',
            fullName: 'Jordan Mercer',
            email: 'cert@example.com',
            createdAt: '2026-01-01T00:00:00Z',
          },
          freeSlotsTotal: 250,
          freeSlotsRemaining: 250,
          stripeMode: 'placeholder',
          progress: null,
          cosmetics: null,
        }),
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requires Bonus Question 41 integrity pledge before issuing a certificate on 40/40 correct answers', async () => {
    render(
      React.createElement(
        PlayerProvider,
        null,
        React.createElement(
          AuthProvider,
          null,
          React.createElement(CertificationClient, null),
        ),
      ),
    );

    expect(await screen.findAllByTestId('expert-challenge-badge')).toHaveLength(5);
    expect(screen.getAllByRole('radiogroup')).toHaveLength(40);
    expect(screen.getByText(/bonus question 41 \(required\)/i)).toBeInTheDocument();

    for (const q of CERT_EXAM_QUESTIONS) {
      const radio = document.querySelector<HTMLInputElement>(
        `input[name="cert-${q.id}"][value="${q.correctOptionId}"]`,
      );
      expect(radio, `Missing radio for ${q.id}`).not.toBeNull();
      fireEvent.click(radio!);
    }

    // Submit without Question 41 checked -> blocked
    fireEvent.click(
      screen.getByRole('button', { name: /submit exam & claim certificate/i }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(/bonus question 41/i);
    expect(
      screen.queryByLabelText(/official printable certificate/i),
    ).not.toBeInTheDocument();

    // Check Question 41 and submit -> issues 100% certificate
    fireEvent.click(document.querySelector<HTMLInputElement>('#cert-honor-pledge')!);
    fireEvent.click(
      screen.getByRole('button', { name: /submit exam & claim certificate/i }),
    );
    const certSection = await screen.findByLabelText(
      /official printable certificate/i,
    );
    expect(certSection).toHaveTextContent('100%');
    expect(certSection).toHaveTextContent('40-Question');
  });
});

describe('Account Settings (Edit Profile, Change Password, Clear Progress & Delete Account)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('rejects unauthenticated PATCH /api/auth/account requests', async () => {
    const req = new NextRequest('http://localhost/api/auth/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'profile', fullName: 'Test User' }),
    });
    const res = await accountPatch(req);
    expect([401, 503]).toContain(res.status);
    const body = (await res.json()) as { ok: boolean };
    expect(body.ok).toBe(false);
  });

  it('saves profile edits, validates password mismatch, updates password, and exposes clear/delete data controls', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/auth/session')) {
        return {
          ok: true,
          json: async () => ({
            authenticated: true,
            user: {
              id: 'acct-u1',
              username: 'OldFox',
              fullName: 'Old Name',
              email: 'old@example.com',
              createdAt: '2026-01-01T00:00:00Z',
            },
            progress: null,
            cosmetics: null,
          }),
        };
      }
      if (url.includes('/api/auth/account')) {
        const payload = JSON.parse(String(init?.body ?? '{}')) as Record<string, string>;
        if (payload.action === 'profile') {
          return {
            ok: true,
            json: async () => ({
              ok: true,
              user: {
                id: 'acct-u1',
                username: payload.username,
                fullName: payload.fullName,
                email: payload.email,
                createdAt: '2026-01-01T00:00:00Z',
              },
            }),
          };
        }
        if (payload.action === 'password' || payload.action === 'clear_progress') {
          return { ok: true, json: async () => ({ ok: true }) };
        }
      }
      return { ok: true, json: async () => ({ ok: true }) };
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      React.createElement(
        PlayerProvider,
        null,
        React.createElement(
          AuthProvider,
          null,
          React.createElement(AccountSettingsPanel, null),
        ),
      ),
    );

    // Edit Profile tab
    const nameInput = await screen.findByLabelText(/full name \(certificate name\)/i);
    fireEvent.change(nameInput, { target: { value: 'New Name' } });
    fireEvent.change(screen.getByLabelText(/^username$/i), {
      target: { value: 'NewFox' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'new@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save profile changes/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/profile updated/i);

    // Change Password tab
    fireEvent.click(screen.getByRole('tab', { name: /change password/i }));
    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'oldpass1' },
    });
    fireEvent.change(screen.getByLabelText(/^new password/i), {
      target: { value: 'newpass1' },
    });
    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'mismatch1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/do not match/i);

    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'newpass1' },
    });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/password updated/i);

    // Delete Data & Account tab
    fireEvent.click(screen.getByRole('tab', { name: /delete data & account/i }));
    expect(screen.getByRole('button', { name: /delete account permanently/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /delete saved progress/i }));
    fireEvent.click(screen.getByRole('button', { name: /confirm delete progress/i }));
    expect(await screen.findByRole('status')).toHaveTextContent(/saved case progress/i);
  });
});

describe('Extended Equations Lab (15 Total Calculators)', () => {
  it('provides 2 core + 13 extended interactive equations with valid presets', () => {
    expect(ACCOUNTING_EQUATIONS).toHaveLength(2);
    expect(EXTENDED_EQUATIONS).toHaveLength(13);

    const uniqueIds = new Set(EXTENDED_EQUATIONS.map((e) => e.id));
    expect(uniqueIds.size).toBe(13);

    const valuationSpecs = EXTENDED_EQUATIONS.filter((e) => e.category === 'valuation_ma');
    expect(valuationSpecs).toHaveLength(5);

    for (const eq of EXTENDED_EQUATIONS) {
      expect(eq.inputs.length).toBeGreaterThanOrEqual(2);
      expect(eq.presets).toHaveLength(2);

      const cleanPreset = eq.presets.find((p) => p.tone === 'clean')!;
      const flagPreset = eq.presets.find((p) => p.tone === 'flag')!;
      expect(cleanPreset).toBeDefined();
      expect(flagPreset).toBeDefined();

      expect(evaluateExtendedEquation(eq.id, cleanPreset.values).status).toBe('healthy');
      expect(evaluateExtendedEquation(eq.id, flagPreset.values).status).toBe('flag');
    }
  });

  it('computes Hamilton Partners 2.4x HealthTech M&A benchmark accurately', () => {
    const htSpec = EXTENDED_EQUATIONS.find((e) => e.id === 'healthtech_valuation');
    expect(htSpec?.benchmarkSource).toContain('Hamilton Partners');
    expect(htSpec?.benchmarkSource).toContain('2.4x');

    const cleanRes = evaluateExtendedEquation('healthtech_valuation', {
      revenue: 5000000,
      claimed: 12000000,
    });
    expect(cleanRes.primaryValue).toBe('$12,000,000');
    expect(cleanRes.status).toBe('healthy');

    const flagRes = evaluateExtendedEquation('healthtech_valuation', {
      revenue: 5000000,
      claimed: 38000000,
    });
    expect(flagRes.primaryValue).toBe('$12,000,000');
    expect(flagRes.status).toBe('flag');
  });

  it('guards against divide-by-zero cleanly', () => {
    expect(evaluateExtendedEquation('healthtech_valuation', { revenue: 0, claimed: 1000000 }).primaryValue).toBe('N/A');
    expect(evaluateExtendedEquation('pe_ratio_check', { sharePrice: 50, eps: 0 }).primaryValue).toBe('N/A');
    expect(evaluateExtendedEquation('startup_dilution_check', { investment: 500000, equityPct: 0, revenue: 1000000 }).primaryValue).toBe('N/A');
    expect(evaluateExtendedEquation('profit_margin', { profit: 100, revenue: 0 }).primaryValue).toBe('N/A');
    expect(evaluateExtendedEquation('roi_scam_check', { finalVal: 100, initial: 0 }).primaryValue).toBe('N/A');
    expect(evaluateExtendedEquation('credit_utilization', { balance: 100, limit: 0 }).primaryValue).toBe('N/A');
  });
});

describe('Legal & Privacy Policy Alignment and Account Deletion Guard', () => {
  it('reflects 13+ independent registration and account data collection accurately', () => {
    expect(AGE_CONFIRMATION_STATEMENT).toContain('at least 13 years old');
    expect(AGE_CONFIRMATION_STATEMENT.toLowerCase()).not.toContain('or have parent/guardian permission');
    expect(LEGAL_DISCLAIMERS.accountPrivacyNotice).toContain('email address');
    expect(LEGAL_DISCLAIMERS.accountPrivacyNotice).toContain('full name');
    expect(LEGAL_DISCLAIMERS.accountPrivacyNotice.toLowerCase()).not.toContain(
      'we do not ask for or store your email',
    );
    expect('zeroPiiNotice' in LEGAL_DISCLAIMERS).toBe(false);
  });

  it('rejects unauthenticated POST /api/auth/delete-account requests', async () => {
    const req = new NextRequest('http://localhost/api/auth/delete-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmation: 'DELETE' }),
    });
    const res = await deleteAccountPost(req);
    expect([401, 503]).toContain(res.status);
    const body = (await res.json()) as { ok: boolean };
    expect(body.ok).toBe(false);
  });
});
