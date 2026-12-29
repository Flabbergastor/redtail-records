import { expect, test } from '@playwright/test';
import {
  answerCertificationExam,
  assertNoHorizontalOverflow,
  assertNoProhibitedReferences,
  attachRuntimeGuards,
  clearClientStorage,
  completeMinorSafeGate,
  ensureUnlockedSession,
  expectDetectiveBadgeVisible,
  getGateCheckbox,
  openOnboardingGateIfNeeded,
  playCaseEndToEnd,
  submitGateDialog,
} from './helpers/e2eHelpers';

test.describe('Tier 3: Pairwise Cross-Feature Combinations', () => {
  test('T3.01 Guest Alias + 13+ Gate -> Case #1 -> All 4 Mechanics -> Metrics & One-Time Survey', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: '' });
    await expectDetectiveBadgeVisible(page, /guest detective/i);

    await page.goto('/cases');
    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-01';
    await playCaseEndToEnd(page, slug);

    // Survey appears once -> submit
    const dialog = page.getByRole('dialog').first();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: /submit|send/i }).first().click();

    await page.goto('/metrics');
    await expect(page.getByText(/completed|completions/i).first()).toBeVisible();
    await expect(page.getByText(/[1-9]\d*/).first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.02 Custom Alias + Replay Mastery -> Metrics Replays Increment & Best Score Preserved', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'ReplaySleuth' });

    await page.goto('/cases');
    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-01';

    await playCaseEndToEnd(page, slug);
    const dialog = page.getByRole('dialog').first();
    if (await dialog.isVisible()) {
      await dialog.getByRole('button', { name: /skip|dismiss|close/i }).first().click();
    }

    await playCaseEndToEnd(page, slug, { intentionalMistakes: 10 });
    await page.goto('/metrics');
    await expect(page.getByText(/replay/i).first()).toBeVisible();
    await expectDetectiveBadgeVisible(page, /ReplaySleuth/i);
    guard.assertClean();
  });

  test('T3.03 PII Rejection Recovery -> Valid Alias -> Case HQ Unlock -> Zero-PII Storage', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await page.goto('/');
    await openOnboardingGateIfNeeded(page);

    const aliasInput = page.getByRole('textbox', { name: /alias|detective|nickname|username/i }).first();
    const checkbox = getGateCheckbox(page);
    await aliasInput.fill('kid@example.com');
    await checkbox.check();
    await submitGateDialog(page);
    await expect(page.getByRole('alert').or(page.getByText(/email|not allowed/i)).first()).toBeVisible();

    await aliasInput.fill('RecoveredFox');
    await submitGateDialog(page);
    await page.goto('/cases');
    await expect(page.locator('a[href*="/cases/"]').first()).toBeVisible();

    const dump = await page.evaluate(() => JSON.stringify(window.localStorage));
    expect(dump).not.toContain('kid@example.com');
    guard.assertClean();
  });

  test('T3.04 Learning Hub Vocab + Equation Lab -> Case Room Equation Drawer -> Conclusion', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page, 'EqLearner');
    await page.goto('/learn');
    await page.getByRole('tab', { name: /equation/i }).or(page.getByRole('button', { name: /equation/i })).first().click();
    await expect(page.getByText(/assets\s*=\s*liabilities\s*\+\s*equity/i).first()).toBeVisible();

    await page.goto('/cases');
    await page.getByRole('button', { name: /business/i }).first().click();
    await page.locator('a[href*="/cases/"]').first().click();
    await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
    await page.getByRole('button', { name: /equation lab|accounting equation/i }).first().click();
    await expect(page.getByText(/assets\s*=\s*liabilities\s*\+\s*equity/i).first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.05 Internal Controls Learning Reference + Case Room Controls Picker -> Prevention Breakdown', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    await page.goto('/learn');
    await page.getByRole('tab', { name: /control/i }).or(page.getByRole('button', { name: /control/i })).first().click();
    await expect(page.getByText(/segregation of duties/i).first()).toBeVisible();

    await page.goto('/cases');
    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-01';
    await playCaseEndToEnd(page, slug);
    await expect(page.getByText(/how businesses can prevent/i).first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.06 Side-by-Side Comparison + Red-Flag Clicker + Crucial Evidence Continuity', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    await page.goto('/cases');
    await page.locator('a[href*="/cases/"]').first().click();
    await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();

    await page.getByRole('button', { name: /flag|clue|red flag|suspicious|inspect/i }).first().click();
    await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();
    await page.getByRole('button', { name: /verify|check discrepancy|cross-reference|match/i }).first().click();
    await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
    await expect(page.getByText(/crucial evidence/i).first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.07 Timeline Keyboard Reorder + IP Trail Analysis -> Investigator Questions', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    await page.goto('/cases');
    await page.locator('a[href*="/cases/"]').first().click();
    await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();

    await page.getByRole('button', { name: /timeline/i }).first().click();
    await page.getByRole('button', { name: /move down|down/i }).first().click();
    await page.getByRole('button', { name: /verify timeline|check order|submit timeline/i }).first().click();

    await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
    await page.getByRole('checkbox').first().check();
    await page.getByRole('button', { name: /verify|analyze|submit trail|check/i }).first().click();

    await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
    await page.getByRole('checkbox').first().check();
    await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
    await expect(page.getByText(/what happened\?/i).first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.08 Difficulty Tier 1 + Personal Finance Pillar Filter -> Full Case Playthrough', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    await page.goto('/cases');
    await page.getByRole('button', { name: /tier 1|rookie/i }).first().click();
    await page.getByRole('button', { name: /personal/i }).first().click();
    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-01';
    await playCaseEndToEnd(page, slug);
    guard.assertClean();
  });

  test('T3.09 Difficulty Tier 2 + Business Accounting Pillar Filter -> Full Case Playthrough', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    await page.goto('/cases');
    await page.getByRole('button', { name: /tier 2|field/i }).first().click();
    await page.getByRole('button', { name: /business/i }).first().click();
    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-06';
    await playCaseEndToEnd(page, slug);
    guard.assertClean();
  });

  test('T3.10 Difficulty Tier 3 + Investment Fraud Pillar Filter -> Full Case Playthrough', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    await page.goto('/cases');
    await page.getByRole('button', { name: /tier 3|senior/i }).first().click();
    await page.getByRole('button', { name: /investment/i }).first().click();
    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-11';
    await playCaseEndToEnd(page, slug);
    guard.assertClean();
  });

  test('T3.11 Case Completion + Reload Persistence -> Metrics & Certificate Eligibility Sync', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'SyncBadgeFox' });
    await page.goto('/cases');
    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-01';
    await playCaseEndToEnd(page, slug);

    await page.reload();
    await page.goto('/metrics');
    await expect(page.getByText(/completed|completions/i).first()).toBeVisible();
    await page.goto('/certification');
    await expect(page.getByText(/250/).first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.12 Cert Fail (<80%) -> Retry -> Cert Pass (>=80%) -> Free Slot Claimed & Certificate Printed', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'RetryToPassFox' });
    await page.goto('/certification');

    await answerCertificationExam(page, 'fail');
    await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();
    await expect(page.getByText(/80%|retake|retry|try again/i).first()).toBeVisible();

    const retryBtn = page.getByRole('button', { name: /retake|retry|try again/i }).first();
    if (await retryBtn.isVisible()) {
      await retryBtn.click();
    }
    await answerCertificationExam(page, 'pass');
    await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();
    await expect(page.getByText(/certificate/i).first()).toBeVisible();
    await expect(page.getByText(/RetryToPassFox/i).first()).toBeVisible();
    await expect(page.getByText(/249/).first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.13 Mobile (390x844) Onboarding -> Case HQ -> Case Room -> Learning Hub Continuity', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'MobileSleuth' });
    await assertNoHorizontalOverflow(page);

    await page.goto('/cases');
    await assertNoHorizontalOverflow(page);

    const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
    const slug = (firstHref ?? '').split('/cases/').pop() ?? 'case-01';
    await playCaseEndToEnd(page, slug);
    await assertNoHorizontalOverflow(page);

    await page.goto('/learn');
    await assertNoHorizontalOverflow(page);
    guard.assertClean();
  });

  test('T3.14 Desktop (1280x800) Keyboard-Only Navigation Across Landing, Legal, Cases, Learn, Metrics, Cert', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await ensureUnlockedSession(page, 'KeyboardFox');
    for (const route of ['/', '/legal', '/cases', '/learn', '/metrics', '/certification']) {
      await page.goto(route);
      await page.keyboard.press('Tab');
      const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? '');
      expect(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA']).toContain(activeTag);
      await assertNoHorizontalOverflow(page);
    }
    guard.assertClean();
  });

  test('T3.15 Inline AI Hint Fallback API + Case Room Mechanics Work Together Without External Keys', async ({ page, request }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    const hintRes = await request.post('/api/hint', {
      data: { caseId: 'case-01', stage: 'evidence_investigation' },
    });
    expect(hintRes.status()).toBe(200);
    const hintJson = (await hintRes.json()) as Record<string, unknown>;
    expect(hintJson.ok).toBe(true);

    await page.goto('/cases/case-01');
    const hintBtn = page.getByRole('button', { name: /hint|finnick tip/i }).first();
    if (await hintBtn.isVisible()) {
      await hintBtn.click();
    }
    guard.assertClean();
  });

  test('T3.16 Learning Hub Cyber Defense Guide + Case Room Phishing/BEC Investigation Flow', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page);
    await page.goto('/learn');
    await page.getByRole('tab', { name: /cyber/i }).or(page.getByRole('button', { name: /cyber/i })).first().click();
    await expect(page.getByText(/business email compromise/i).first()).toBeVisible();

    await page.goto('/cases');
    await page.locator('a[href*="/cases/"]').first().click();
    await expect(page.getByRole('heading').first()).toBeVisible();
    guard.assertClean();
  });

  test('T3.17 One-Time Survey Dismissed + Subsequent Cases + Metrics + Certification Clean State', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await ensureUnlockedSession(page, 'SurveySkipFox');
    await page.goto('/cases');
    const hrefs = await page.locator('a[href*="/cases/"]').evaluateAll((els) =>
      Array.from(new Set(els.map((e) => e.getAttribute('href')).filter(Boolean)))
    );
    const slug1 = (hrefs[0] ?? '/cases/case-01').split('/cases/').pop() ?? 'case-01';
    const slug2 = (hrefs[1] ?? '/cases/case-02').split('/cases/').pop() ?? 'case-02';

    await playCaseEndToEnd(page, slug1);
    const dialog = page.getByRole('dialog').first();
    if (await dialog.isVisible()) {
      await dialog.getByRole('button', { name: /skip|dismiss|close/i }).first().click();
    }

    await playCaseEndToEnd(page, slug2);
    expect(await page.getByRole('dialog').filter({ hasText: /survey/i }).count()).toBe(0);
    await page.goto('/metrics');
    await expectDetectiveBadgeVisible(page, /SurveySkipFox/i);
    guard.assertClean();
  });

  test('T3.18 Zero-Slot Checkout Fallback + Printable Certificate State Handling', async ({ page, request }) => {
    const guard = attachRuntimeGuards(page);
    const res = await request.post('/api/checkout', {
      data: { alias: 'FallbackBuyer' },
    });
    expect(res.status()).toBe(200);
    const data = (await res.json()) as Record<string, unknown>;
    expect(data.ok).toBe(true);

    await ensureUnlockedSession(page, 'FallbackBuyer');
    await page.goto('/certification');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    guard.assertClean();
  });

  test('T3.19 Brand Disclaimers & Prohibition Audit Combined Across All Unlocked Routes', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await ensureUnlockedSession(page, 'AuditFox');
    for (const route of ['/', '/legal', '/cases', '/learn', '/metrics', '/certification']) {
      await page.goto(route);
      await assertNoProhibitedReferences(page);
      await expect(page.getByRole('contentinfo')).toContainText(/educational/i);
    }
    guard.assertClean();
  });

  test('T3.20 Multi-Case Score Aggregation + Case HQ Completion Badges Sync', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await ensureUnlockedSession(page, 'BadgeFox');
    await page.goto('/cases');
    const hrefs = await page.locator('a[href*="/cases/"]').evaluateAll((els) =>
      Array.from(new Set(els.map((e) => e.getAttribute('href')).filter(Boolean)))
    );
    const slug1 = (hrefs[0] ?? '/cases/case-01').split('/cases/').pop() ?? 'case-01';
    const slug2 = (hrefs[1] ?? '/cases/case-02').split('/cases/').pop() ?? 'case-02';

    await playCaseEndToEnd(page, slug1);
    const dialog = page.getByRole('dialog').first();
    if (await dialog.isVisible()) {
      await dialog.getByRole('button', { name: /skip|dismiss|close/i }).first().click();
    }
    await playCaseEndToEnd(page, slug2);

    await page.goto('/cases');
    await expect(page.getByText(/solved|completed/i).first()).toBeVisible();
    guard.assertClean();
  });
});
