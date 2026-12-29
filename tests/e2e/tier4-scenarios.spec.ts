import { expect, test } from '@playwright/test';
import {
  answerCertificationExam,
  assertNoHorizontalOverflow,
  assertNoProhibitedReferences,
  attachRuntimeGuards,
  clearClientStorage,
  completeMinorSafeGate,
  ensureUnlockedSession,
  EXPECTED_INTERNAL_CONTROLS,
  EXPECTED_VOCAB_TERMS,
  expectDetectiveBadgeVisible,
  getGateCheckbox,
  openOnboardingGateIfNeeded,
  playCaseEndToEnd,
  submitGateDialog,
} from './helpers/e2eHelpers';

async function getOrderedCaseSlugs(page: import('@playwright/test').Page): Promise<string[]> {
  await page.goto('/cases');
  const hrefs = await page.locator('a[href*="/cases/"]').evaluateAll((els) => {
    const unique: string[] = [];
    for (const el of els) {
      const href = el.getAttribute('href');
      if (href && !unique.includes(href)) {
        unique.push(href);
      }
    }
    return unique;
  });
  return hrefs.map((href) => href.split('/cases/').pop() ?? '').filter(Boolean);
}

test.describe('Tier 4: Real-World End-User Workload Scenarios', () => {
  test('S1: Middle-School Rookie Detective Track (Cases 1–5 + One-Time Survey + Metrics)', async ({ page }) => {
    test.setTimeout(90_000);
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'RookieFinnick' });

    const slugs = await getOrderedCaseSlugs(page);
    expect(slugs.length).toBeGreaterThanOrEqual(15);

    for (let i = 0; i < 5; i += 1) {
      const slug = slugs[i];
      expect(slug).toBeTruthy();
      await playCaseEndToEnd(page, slug!);

      // Dismiss or submit one-time survey after Case #1; assert it stays closed for Cases 2–5
      const surveyDialog = page.getByRole('dialog').filter({ hasText: /survey/i });
      if (i === 0) {
        await expect(surveyDialog.first()).toBeVisible();
        await surveyDialog.first().getByRole('button', { name: /submit|send/i }).first().click();
      } else {
        expect(await surveyDialog.count()).toBe(0);
      }
    }

    await page.goto('/metrics');
    await expectDetectiveBadgeVisible(page, /RookieFinnick/i);
    await expect(page.getByText(/5/).first()).toBeVisible();
    guard.assertClean();
  });

  test('S2: High-School Field Investigator Track (Learning Hub Study -> Cases 6–10 -> Controls)', async ({ page }) => {
    test.setTimeout(90_000);
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'FieldAnalystHS' });

    await page.goto('/learn');
    for (const term of EXPECTED_VOCAB_TERMS.slice(0, 5)) {
      await expect(page.getByText(new RegExp(term, 'i')).first()).toBeVisible();
    }

    const slugs = await getOrderedCaseSlugs(page);
    expect(slugs.length).toBeGreaterThanOrEqual(15);

    for (let i = 5; i < 10; i += 1) {
      const slug = slugs[i];
      expect(slug).toBeTruthy();
      await playCaseEndToEnd(page, slug!);
      const surveyDialog = page.getByRole('dialog').filter({ hasText: /survey/i });
      if (await surveyDialog.isVisible()) {
        await surveyDialog.getByRole('button', { name: /skip|dismiss|close/i }).first().click();
      }
    }

    await page.goto('/metrics');
    await expect(page.getByText(/completed|completions/i).first()).toBeVisible();
    guard.assertClean();
  });

  test('S3: College Senior Forensic Analyst Track (Cases 11–15 + All 4 Mechanics + Equations)', async ({ page }) => {
    test.setTimeout(90_000);
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'SeniorForensicU' });

    const slugs = await getOrderedCaseSlugs(page);
    expect(slugs.length).toBeGreaterThanOrEqual(15);

    for (let i = 10; i < 15; i += 1) {
      const slug = slugs[i];
      expect(slug).toBeTruthy();
      await playCaseEndToEnd(page, slug!);
      const surveyDialog = page.getByRole('dialog').filter({ hasText: /survey/i });
      if (await surveyDialog.isVisible()) {
        await surveyDialog.getByRole('button', { name: /skip|dismiss|close/i }).first().click();
      }
    }

    await page.goto('/learn');
    await page.getByRole('tab', { name: /equation/i }).or(page.getByRole('button', { name: /equation/i })).first().click();
    await expect(page.getByText(/assets\s*=\s*liabilities\s*\+\s*equity/i).first()).toBeVisible();
    await expect(page.getByText(/profit\s*=\s*total revenue\s*-\s*total (costs|expenses)/i).first()).toBeVisible();
    guard.assertClean();
  });

  test('S4: Complete 15-Case Catalog Playability Sweep (Cases 1–15 End-to-End)', async ({ page }) => {
    test.setTimeout(180_000);
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'MasterAuditor15' });

    const slugs = await getOrderedCaseSlugs(page);
    expect(slugs.length).toBe(15);

    for (const slug of slugs) {
      const result = await playCaseEndToEnd(page, slug);
      expect(result.finalScoreText.length).toBeGreaterThan(0);

      // Verify 4-part prevention breakdown on every case conclusion
      await expect(page.getByText(/how it works/i).first()).toBeVisible();
      await expect(page.getByText(/how businesses can prevent/i).first()).toBeVisible();
      await expect(page.getByText(/how users can prevent/i).first()).toBeVisible();

      const surveyDialog = page.getByRole('dialog').filter({ hasText: /survey/i });
      if (await surveyDialog.isVisible()) {
        await surveyDialog.getByRole('button', { name: /skip|dismiss|close/i }).first().click();
      }
    }

    await page.goto('/metrics');
    await expect(page.getByText(/15/).first()).toBeVisible();
    guard.assertClean();
  });

  test('S5: Capstone Certification & Printable Certificate Journey (15-Q Exam >=80%, 250-Slot Claim)', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'CertifiedSleuth' });

    await page.goto('/learn');
    await page.getByRole('tab', { name: /control/i }).or(page.getByRole('button', { name: /control/i })).first().click();
    for (const ctrl of EXPECTED_INTERNAL_CONTROLS.slice(0, 3)) {
      await expect(page.getByText(new RegExp(ctrl, 'i')).first()).toBeVisible();
    }

    await page.goto('/certification');
    await expect(page.getByText(/250/).first()).toBeVisible();
    await answerCertificationExam(page, 'pass');
    await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();

    await expect(page.getByText(/certificate/i).first()).toBeVisible();
    await expect(page.getByText(/CertifiedSleuth/i).first()).toBeVisible();
    await expect(page.getByText(/249/).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /print/i }).first()).toBeVisible();
    guard.assertClean();
  });

  test('S6: Mobile-First Student Commute Session (390x844 Across Landing, Cases, Case Room, Learn, Metrics)', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'MobileCommuter' });
    await assertNoHorizontalOverflow(page);

    await page.goto('/cases');
    await assertNoHorizontalOverflow(page);

    const slugs = await getOrderedCaseSlugs(page);
    await playCaseEndToEnd(page, slugs[0] ?? 'case-01');
    await assertNoHorizontalOverflow(page);

    await page.goto('/learn');
    await assertNoHorizontalOverflow(page);

    await page.goto('/metrics');
    await assertNoHorizontalOverflow(page);
    await expectDetectiveBadgeVisible(page, /MobileCommuter/i);
    guard.assertClean();
  });

  test('S7: Privacy-Conscious Classroom Mode (PII Rejection Recovery + Guest Alias + Zero-PII Verification)', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await page.goto('/');
    await openOnboardingGateIfNeeded(page);

    const aliasInput = page.getByRole('textbox', { name: /alias|detective|nickname|username/i }).first();
    const checkbox = getGateCheckbox(page);
    await aliasInput.fill('jane.doe@middle.edu');
    await checkbox.check();
    await submitGateDialog(page);
    await expect(page.getByRole('alert').or(page.getByText(/email|not allowed/i)).first()).toBeVisible();

    await aliasInput.fill('');
    await submitGateDialog(page);
    await expectDetectiveBadgeVisible(page, /guest detective/i);

    await page.goto('/certification');
    await answerCertificationExam(page, 'pass');
    await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();
    await expect(page.getByRole('main').getByText(/guest detective/i).first()).toBeVisible();

    const dump = await page.evaluate(() => JSON.stringify(window.localStorage));
    expect(dump).not.toContain('jane.doe@middle.edu');
    guard.assertClean();
  });

  test('S8: Zero-Key / Offline-First School Lab Deployment (Fallback APIs + Zero Console Errors + Prohibition Audit)', async ({ page, request }) => {
    const guard = attachRuntimeGuards(page);

    expect((await request.get('/api/health')).status()).toBe(200);
    expect((await request.post('/api/metrics', { data: { event: 'lab_check' } })).status()).toBe(200);
    expect((await request.post('/api/survey', { data: { enjoyment: 5 } })).status()).toBe(200);
    expect((await request.get('/api/certification')).status()).toBe(200);
    expect((await request.post('/api/checkout', { data: { alias: 'LabUser' } })).status()).toBe(200);
    expect((await request.post('/api/hint', { data: { caseId: 'case-01', stage: 'briefing' } })).status()).toBe(200);

    await ensureUnlockedSession(page, 'SchoolLabUser');
    for (const route of ['/', '/legal', '/cases', '/learn', '/metrics', '/certification']) {
      await page.goto(route);
      await assertNoProhibitedReferences(page);
    }
    guard.assertClean();
  });

  test('S9: Remediation & Replay Mastery Loop (Intentional Mistakes -> /learn Review -> Clean Replay)', async ({ page }) => {
    const guard = attachRuntimeGuards(page);
    await clearClientStorage(page);
    await completeMinorSafeGate(page, { alias: 'MasteryFox' });

    const slugs = await getOrderedCaseSlugs(page);
    const targetSlug = slugs[0] ?? 'case-01';

    await playCaseEndToEnd(page, targetSlug, { intentionalMistakes: 8 });
    const surveyDialog = page.getByRole('dialog').filter({ hasText: /survey/i });
    if (await surveyDialog.isVisible()) {
      await surveyDialog.getByRole('button', { name: /skip|dismiss|close/i }).first().click();
    }

    await page.goto('/learn');
    const searchInput = page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first();
    await searchInput.fill('Phishing');
    await expect(page.getByText(/phishing/i).first()).toBeVisible();

    await playCaseEndToEnd(page, targetSlug, { intentionalMistakes: 0 });
    await page.goto('/metrics');
    await expect(page.getByText(/replay/i).first()).toBeVisible();
    await expectDetectiveBadgeVisible(page, /MasteryFox/i);
    guard.assertClean();
  });
});
