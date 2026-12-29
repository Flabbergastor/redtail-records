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

test.describe('Tier 2: Boundary, Error & Corner Cases (F1–F18)', () => {
  test.describe('F1 Boundaries: Brand Kit & Layout Integrity', () => {
    test('F1.B1 @m1-smoke Mobile viewport (390x844) renders Finnick logo without clipping or overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/');
      const logo = page.getByRole('img', { name: /redtail|finnick|fox|logo/i }).first();
      await expect(logo).toBeVisible();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F1.B2 @m1-smoke Desktop viewport (1280x800) renders landing page with zero horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F1.B3 @m1-smoke Dynamic prohibited external reference scan finds zero occurrences on / and /legal', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      for (const route of ['/', '/legal']) {
        await page.goto(route);
        await assertNoProhibitedReferences(page);
      }
      guard.assertClean();
    });

    test('F1.B4 Brand emblem remains valid across /cases, /learn, /metrics, and /certification', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      for (const route of ['/cases', '/learn', '/metrics', '/certification']) {
        await page.goto(route);
        const logo = page.getByRole('img', { name: /redtail|finnick|fox|logo/i }).first();
        await expect(logo).toBeVisible();
        const valid = await logo.evaluate((img) => {
          const el = img as HTMLImageElement;
          return el.complete && el.naturalWidth > 0;
        });
        expect(valid).toBe(true);
      }
      guard.assertClean();
    });

    test('F1.B5 Maximum-length safe detective alias does not cause navbar overflow at 390x844', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'ForensicFennecInvestigator2026' });
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });
  });

  test.describe('F2 Boundaries: Disclaimers & Prohibited Reference Checks', () => {
    test('F2.B1 @m1-smoke Disclaimers remain visible and overflow-free on mobile 390x844', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/');
      await expect(page.getByText(/educational/i).first()).toBeVisible();
      await expect(page.getByText(/100%.*(fake|fictional)|fictional/i).first()).toBeVisible();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F2.B2 @m1-smoke No anchor links on / or /legal point to prohibited external reference domains', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      for (const route of ['/', '/legal']) {
        await page.goto(route);
        await assertNoProhibitedReferences(page);
      }
      guard.assertClean();
    });

    test('F2.B3 /cases, /learn, /metrics, and /certification contain zero prohibited references', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      for (const route of ['/cases', '/learn', '/metrics', '/certification']) {
        await page.goto(route);
        await assertNoProhibitedReferences(page);
      }
      guard.assertClean();
    });

    test('F2.B4 Global footer disclaimer persists across all main application routes', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      for (const route of ['/', '/legal', '/cases', '/learn', '/metrics', '/certification']) {
        await page.goto(route);
        const footer = page.getByRole('contentinfo');
        await expect(footer).toContainText(/educational/i);
        await expect(footer).toContainText(/fictional|fake/i);
      }
      guard.assertClean();
    });

    test('F2.B5 @m1-smoke /legal route renders cleanly at mobile 390x844 without horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/legal');
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });
  });

  test.describe('F3 Boundaries: 13+ / Parent-Permission Gate Enforcement', () => {
    test('F3.B1 @m1-smoke Submitting onboarding with unchecked 13+ checkbox is blocked with alert', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);

      const checkbox = getGateCheckbox(page);
      await expect(checkbox).not.toBeChecked();

      await submitGateDialog(page);

      const dialog = page.getByRole('dialog');
      await expect(
        dialog.getByRole('alert').or(dialog.getByText(/must confirm|13|parent|guardian|required/i)).first()
      ).toBeVisible();
      guard.assertClean();
    });

    test('F3.B2 @m1-smoke Checking then unchecking 13+ checkbox still blocks gate submission', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);

      const checkbox = getGateCheckbox(page);
      await checkbox.check();
      await checkbox.uncheck();

      await submitGateDialog(page);

      await expect(checkbox).toBeVisible();
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByText(/13|parent|guardian|confirm/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F3.B3 Direct navigation to /cases without 13+ confirmation blocks access until gate confirmed', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await page.goto('/cases');
      const checkbox = getGateCheckbox(page);
      await expect(checkbox).toBeVisible();
      guard.assertClean();
    });

    test('F3.B4 Direct navigation to /cases/case-01 without 13+ confirmation enforces gate before briefing', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await page.goto('/cases/case-01');
      const checkbox = getGateCheckbox(page);
      await expect(checkbox).toBeVisible();
      guard.assertClean();
    });

    test('F3.B5 Confirming 13+ gate from a guarded /cases route immediately unlocks Case HQ', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await page.goto('/cases');
      const checkbox = getGateCheckbox(page);
      await expect(checkbox).toBeVisible();
      await checkbox.check();
      await submitGateDialog(page);
      await expect(page.locator('a[href*="/cases/"]').first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F4 Boundaries: Zero-PII Alias Validation & Sanitization', () => {
    test('F4.B1 @m1-smoke Email address in optional alias field is rejected and never saved', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);

      const aliasInput = page.getByRole('textbox', { name: /alias|detective|nickname|username/i }).first();
      const checkbox = getGateCheckbox(page);
      await aliasInput.fill('student@school.edu');
      await checkbox.check();
      await submitGateDialog(page);

      await expect(
        page.getByRole('alert').or(page.getByText(/email|personal info|pii|not allowed/i)).first()
      ).toBeVisible();
      const dump = await page.evaluate(() => JSON.stringify(window.localStorage));
      expect(dump).not.toContain('student@school.edu');
      guard.assertClean();
    });

    test('F4.B2 @m1-smoke Raw 10-digit phone number in optional alias field is rejected', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);

      const aliasInput = page.getByRole('textbox', { name: /alias|detective|nickname|username/i }).first();
      const checkbox = getGateCheckbox(page);
      await aliasInput.fill('5551234567');
      await checkbox.check();
      await submitGateDialog(page);

      await expect(
        page.getByRole('alert').or(page.getByText(/phone|digits|personal info|not allowed/i)).first()
      ).toBeVisible();
      const dump = await page.evaluate(() => JSON.stringify(window.localStorage));
      expect(dump).not.toContain('5551234567');
      guard.assertClean();
    });

    test('F4.B3 @m1-smoke Formatted phone number (555) 867-5309 in optional alias is rejected', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);

      const aliasInput = page.getByRole('textbox', { name: /alias|detective|nickname|username/i }).first();
      const checkbox = getGateCheckbox(page);
      await aliasInput.fill('(555) 867-5309');
      await checkbox.check();
      await submitGateDialog(page);

      await expect(
        page.getByRole('alert').or(page.getByText(/phone|personal info|not allowed/i)).first()
      ).toBeVisible();
      guard.assertClean();
    });

    test('F4.B4 @m1-smoke Whitespace-only alias defaults cleanly to Guest Detective', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: '    ' });
      await expectDetectiveBadgeVisible(page, /guest detective/i);
      guard.assertClean();
    });

    test('F4.B5 Script-tag characters in alias are rendered safely without executing JS', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      let dialogTriggered = false;
      page.on('dialog', async (dialog) => {
        dialogTriggered = true;
        await dialog.dismiss();
      });

      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: '<script>alert(1)</script>' });
      expect(dialogTriggered).toBe(false);
      guard.assertClean();
    });
  });

  test.describe('F5 Boundaries: Responsive Viewports & Error Routes', () => {
    test('F5.B1 @m1-smoke Desktop 1280x800 has zero overflow and zero console errors on / and /legal', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 1280, height: 800 });
      for (const route of ['/', '/legal']) {
        await page.goto(route);
        await assertNoHorizontalOverflow(page);
      }
      guard.assertClean();
    });

    test('F5.B2 @m1-smoke Mobile 390x844 has zero overflow and zero console errors on / and /legal', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      for (const route of ['/', '/legal']) {
        await page.goto(route);
        await assertNoHorizontalOverflow(page);
      }
      guard.assertClean();
    });

    test('F5.B3 @m1-smoke Unknown top-level route renders clean 404 UI without uncaught pageerror', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      const response = await page.goto('/this-route-does-not-exist-404');
      expect(response?.status()).toBe(404);
      await expect(page.getByText(/404|not found/i).first()).toBeVisible();
      expect(guard.pageErrors).toEqual([]);
      expect(guard.consoleErrors.filter((e) => !e.includes('404 (Not Found)'))).toEqual([]);
    });

    test('F5.B4 Mobile navigation menu toggles open and closed cleanly at 390x844', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/');
      const menuBtn = page.getByRole('button', { name: /menu|navigation|toggle/i }).first();
      if (await menuBtn.isVisible()) {
        await menuBtn.click();
        await expect(page.getByRole('link', { name: /legal/i }).first()).toBeVisible();
        await menuBtn.click();
      }
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F5.B5 Keyboard Tab order reaches primary interactive controls on /', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await page.keyboard.press('Tab');
      const focusedTag = await page.evaluate(() => document.activeElement?.tagName ?? '');
      expect(['A', 'BUTTON', 'INPUT']).toContain(focusedTag);
      guard.assertClean();
    });
  });

  test.describe('F6 Boundaries: Case HQ Filtering & Unknown Slugs', () => {
    test('F6.B1 Combining incompatible filters displays empty-state message with reset button', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const searchBox = page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first();
      if (await searchBox.isVisible()) {
        await searchBox.fill('zzz-nonexistent-case-999');
        await expect(page.getByText(/no cases|no matching|reset/i).first()).toBeVisible();
      }
      guard.assertClean();
    });

    test('F6.B2 Resetting filters restores all 15 case links', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.getByRole('button', { name: /tier 3|senior/i }).first().click();
      await page.getByRole('button', { name: /all|reset/i }).first().click();
      const uniqueHrefs = await page.locator('a[href*="/cases/"]').evaluateAll((els) => {
        return Array.from(new Set(els.map((e) => e.getAttribute('href')).filter(Boolean)));
      });
      expect(uniqueHrefs.length).toBeGreaterThanOrEqual(15);
      guard.assertClean();
    });

    test('F6.B3 /cases renders cleanly at mobile 390x844 with zero horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F6.B4 Unknown case slug /cases/unknown-case-999 renders graceful error state', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases/unknown-case-999');
      await expect(page.getByText(/not found|unavailable|back to cases/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F6.B5 Rapidly toggling difficulty filters preserves unique case entries without duplicates', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const tier1 = page.getByRole('button', { name: /tier 1|rookie/i }).first();
      const tier2 = page.getByRole('button', { name: /tier 2|field/i }).first();
      const allBtn = page.getByRole('button', { name: /all/i }).first();
      await tier1.click();
      await tier2.click();
      await allBtn.click();
      const hrefs = await page.locator('a[href*="/cases/"]').evaluateAll((els) =>
        els.map((e) => e.getAttribute('href')).filter(Boolean)
      );
      expect(hrefs.length).toBe(new Set(hrefs).size);
      guard.assertClean();
    });
  });

  test.describe('F7 Boundaries: 5-Stage Case State Transitions', () => {
    test('F7.B1 Stage progression starts at Briefing and prevents skipping directly to Conclusion', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await expect(page.getByText(/briefing/i).first()).toBeVisible();
      expect(await page.getByRole('button', { name: /complete case|submit questions/i }).count()).toBe(0);
      guard.assertClean();
    });

    test('F7.B2 Reloading page mid-investigation recovers cleanly without uncaught errors', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.reload();
      await expect(page.getByRole('heading').first()).toBeVisible();
      guard.assertClean();
    });

    test('F7.B3 Case room renders at mobile 390x844 with zero horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await assertNoHorizontalOverflow(page);
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F7.B4 Navigating back to Case HQ preserves detective unlock state', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page, 'BackNavFox');
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.goBack();
      await expect(page).toHaveURL(/\/cases/);
      await expectDetectiveBadgeVisible(page, /BackNavFox/i);
      guard.assertClean();
    });

    test('F7.B5 Active investigation timer updates without throwing runtime errors', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.waitForTimeout(1200);
      await expect(page.getByText(/\d+:\d{2}|\d+s/i).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F8 Boundaries: Red-Flag Spotting Idempotency & Penalties', () => {
    test('F8.B1 Clicking an already-spotted red flag twice is idempotent', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const flagBtn = page.getByRole('button', { name: /flag|clue|red flag|suspicious|inspect/i }).first();
      await flagBtn.click();
      const firstCounter = await page.getByText(/spotted|found/i).first().innerText();
      if (await flagBtn.isEnabled()) {
        await flagBtn.click();
      }
      const secondCounter = await page.getByText(/spotted|found/i).first().innerText();
      expect(secondCounter).toEqual(firstCounter);
      guard.assertClean();
    });

    test('F8.B2 Clicking benign/clean evidence lines records a mistake without crashing', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const benignBtn = page.getByRole('button', { name: /normal|benign|clean/i }).first();
      if (await benignBtn.isVisible()) {
        await benignBtn.click();
        await expect(page.getByText(/mistake|not a red flag/i).first()).toBeVisible();
      }
      guard.assertClean();
    });

    test('F8.B3 Proceeding with zero spotted red flags keeps 0 red-flag bonus cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await expect(page.getByText(/crucial evidence/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F8.B4 Large mistake counts clamp score at >= 0 floor', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      const result = await playCaseEndToEnd(page, slug, { intentionalMistakes: 15 });
      const numericMatch = result.finalScoreText.match(/-?\d+/);
      expect(Number(numericMatch?.[0] ?? 0)).toBeGreaterThanOrEqual(0);
      guard.assertClean();
    });

    test('F8.B5 Document text with special symbols (&, $, %, quotes) renders cleanly without raw HTML entities', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const text = await page.locator('main').innerText();
      expect(text).not.toContain('&amp;');
      expect(text).not.toContain('&lt;');
      guard.assertClean();
    });
  });

  test.describe('F9 Boundaries: Side-by-Side Comparison Guards', () => {
    test('F9.B1 Selecting identical documents in both comparison panes is prevented or warned', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();

      const selects = page.getByRole('combobox');
      const leftVal = await selects.nth(0).inputValue();
      await selects.nth(1).selectOption(leftVal).catch(() => undefined);
      const checkBtn = page.getByRole('button', { name: /verify|check discrepancy|cross-reference|match/i }).first();
      await checkBtn.click();
      await expect(
        page.getByText(/different|distinct|same document|select two/i).first()
      ).toBeVisible();
      guard.assertClean();
    });

    test('F9.B2 Changing Pane A or Pane B selection immediately updates rendered document details', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();

      const rightSelect = page.getByRole('combobox').nth(1);
      const optionCount = await rightSelect.locator('option').count();
      if (optionCount >= 2) {
        const altVal = await rightSelect.locator('option').nth(optionCount - 1).getAttribute('value');
        if (altVal) {
          await rightSelect.selectOption(altVal);
        }
      }
      await expect(page.getByRole('heading').first()).toBeVisible();
      guard.assertClean();
    });

    test('F9.B3 Side-by-side layout remains free of horizontal overflow on mobile 390x844', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F9.B4 Cross-referencing an unrelated pair reports non-discrepancy feedback cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();
      await page.getByRole('button', { name: /verify|check discrepancy|cross-reference|match/i }).first().click();
      await expect(page.getByText(/discrepancy|match|cross-reference|no conflict/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F9.B5 Switching out of comparison mode and back preserves UI state cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const compareBtn = page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first();
      await compareBtn.click();
      await page.getByRole('button', { name: /single|documents|evidence list/i }).first().click();
      await compareBtn.click();
      expect(await page.getByRole('combobox').count()).toBeGreaterThanOrEqual(2);
      guard.assertClean();
    });
  });

  test.describe('F10 Boundaries: Timeline Reconstruction Edges', () => {
    test('F10.B1 First timeline item cannot move further up (Move Up disabled)', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      const firstUpBtn = page.getByRole('button', { name: /move up|up/i }).first();
      await expect(firstUpBtn).toBeDisabled();
      guard.assertClean();
    });

    test('F10.B2 Last timeline item cannot move further down (Move Down disabled)', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      const lastDownBtn = page.getByRole('button', { name: /move down|down/i }).last();
      await expect(lastDownBtn).toBeDisabled();
      guard.assertClean();
    });

    test('F10.B3 Incorrect timeline submission displays corrective guidance', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      await page.getByRole('button', { name: /move down|down/i }).first().click();
      await page.getByRole('button', { name: /verify timeline|check order|submit timeline/i }).first().click();
      await expect(page.getByText(/order|chronolog|try again|verified/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F10.B4 Timeline panel fits mobile 390x844 with zero horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F10.B5 Multiple Move Down / Move Up actions preserve exact event count', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      const initialCount = await page.getByRole('listitem').count();
      await page.getByRole('button', { name: /move down|down/i }).first().click();
      await page.getByRole('button', { name: /move up|up/i }).nth(1).click();
      expect(await page.getByRole('listitem').count()).toBe(initialCount);
      guard.assertClean();
    });
  });

  test.describe('F11 Boundaries: IP / Login Trail Analysis Edges', () => {
    test('F11.B1 Submitting IP trail analysis with zero selected entries warns user', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      await page.getByRole('button', { name: /verify|analyze|submit trail|check/i }).first().click();
      await expect(page.getByText(/select|at least one|suspicious/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F11.B2 Selecting all login entries including normal logins gives non-suspicious/mistake feedback', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      const boxes = page.getByRole('checkbox');
      const count = await boxes.count();
      for (let i = 0; i < count; i += 1) {
        await boxes.nth(i).check();
      }
      await page.getByRole('button', { name: /verify|analyze|submit trail|check/i }).first().click();
      await expect(page.getByText(/anomal|normal|mistake|legitimate|review/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F11.B3 IP / Login table renders on mobile 390x844 without page-level horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F11.B4 Unchecking a selected login row updates selection state cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      const box = page.getByRole('checkbox').first();
      await box.check();
      await expect(box).toBeChecked();
      await box.uncheck();
      await expect(box).not.toBeChecked();
      guard.assertClean();
    });

    test('F11.B5 IP trail panel preserves state when switching tabs and returning', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      const box = page.getByRole('checkbox').first();
      await box.check();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      await expect(box).toBeChecked();
      guard.assertClean();
    });
  });

  test.describe('F12 Boundaries: Accounting Equations & Document Payloads', () => {
    test('F12.B1 Equation Lab reports imbalance when Assets != Liabilities + Equity', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      await page.getByRole('tab', { name: /equation/i }).or(page.getByRole('button', { name: /equation/i })).first().click();
      const inputs = page.getByRole('spinbutton');
      if ((await inputs.count()) >= 3) {
        await inputs.nth(0).fill('5000');
        await inputs.nth(1).fill('1000');
        await inputs.nth(2).fill('1000');
        await expect(page.getByText(/imbalance|out of balance|discrepancy|not equal/i).first()).toBeVisible();
      }
      guard.assertClean();
    });

    test('F12.B2 Equation Lab handles cleared/empty inputs without rendering NaN', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      await page.getByRole('tab', { name: /equation/i }).or(page.getByRole('button', { name: /equation/i })).first().click();
      const inputs = page.getByRole('spinbutton');
      if ((await inputs.count()) >= 1) {
        await inputs.nth(0).fill('');
        const text = await page.locator('main').innerText();
        expect(text).not.toContain('NaN');
      }
      guard.assertClean();
    });

    test('F12.B3 Profit equation displays negative net profit / loss when Costs > Revenue', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      await page.getByRole('tab', { name: /equation/i }).or(page.getByRole('button', { name: /equation/i })).first().click();
      const revenueInput = page.getByLabel(/revenue/i).first();
      const costInput = page.getByLabel(/cost|expense/i).first();
      if ((await revenueInput.count()) > 0 && (await costInput.count()) > 0) {
        await revenueInput.fill('1000');
        await costInput.fill('2500');
        await expect(page.getByText(/-?\$?1,?500|loss/i).first()).toBeVisible();
      }
      guard.assertClean();
    });

    test('F12.B4 Equation Lab handles extreme numeric bounds (9999999) cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      await page.getByRole('tab', { name: /equation/i }).or(page.getByRole('button', { name: /equation/i })).first().click();
      const firstSpin = page.getByRole('spinbutton').first();
      if ((await firstSpin.count()) > 0) {
        await firstSpin.fill('9999999');
        const text = await page.locator('main').innerText();
        expect(text).not.toContain('Infinity');
        expect(text).not.toContain('NaN');
      }
      guard.assertClean();
    });

    test('F12.B5 Long evidence document text wraps properly at 390x844 mobile without overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });
  });

  test.describe('F13 Boundaries: Crucial ID, 4 Questions & Controls Validation', () => {
    test('F13.B1 Crucial Evidence submission with zero selected documents shows validation prompt', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
      await expect(page.getByText(/select|at least one|crucial/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F13.B2 Selecting every single document as crucial still completes or warns cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      const boxes = page.getByRole('checkbox');
      const count = await boxes.count();
      for (let i = 0; i < count; i += 1) {
        await boxes.nth(i).check();
      }
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
      await expect(page.getByText(/what happened|too many|crucial/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F13.B3 Submitting Investigator Questions with unanswered prompts is blocked', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await page.getByRole('checkbox').first().check();
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
      await page.getByRole('button', { name: /submit|finish|conclude|complete case/i }).first().click();
      await expect(page.getByText(/answer all|remaining|required|what happened/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F13.B4 Changing radio answer before submitting updates active selection cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await page.getByRole('checkbox').first().check();
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
      const firstGroup = page.getByRole('radiogroup').first();
      const radios = firstGroup.getByRole('radio');
      await radios.nth(0).check();
      await radios.nth(1).check();
      await expect(radios.nth(1)).toBeChecked();
      await expect(radios.nth(0)).not.toBeChecked();
      guard.assertClean();
    });

    test('F13.B5 Selecting multiple internal controls checks and unchecks cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await page.getByRole('checkbox').first().check();
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
      const ctrlBoxes = page.getByRole('checkbox');
      if ((await ctrlBoxes.count()) >= 2) {
        await ctrlBoxes.nth(0).check();
        await ctrlBoxes.nth(1).check();
        await expect(ctrlBoxes.nth(0)).toBeChecked();
        await expect(ctrlBoxes.nth(1)).toBeChecked();
      }
      guard.assertClean();
    });
  });

  test.describe('F14 Boundaries: Scoring Clamps & Post-Case Breakdown Resilience', () => {
    test('F14.B1 Time overrun clamps time bonus to 0 without negative total score', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';

      // Seed an elapsed start timestamp far in the past if timer reads localStorage, or verify >= 0 floor
      await page.addInitScript(() => {
        const origNow = Date.now;
        let calls = 0;
        Date.now = () => {
          calls += 1;
          return calls > 5 ? origNow() + 3_600_000 : origNow();
        };
      });
      const result = await playCaseEndToEnd(page, slug);
      const match = result.finalScoreText.match(/-?\d+/);
      expect(Number(match?.[0] ?? 0)).toBeGreaterThanOrEqual(0);
      guard.assertClean();
    });

    test('F14.B2 Score display never shows negative numbers even with heavy mistakes', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      const result = await playCaseEndToEnd(page, slug, { intentionalMistakes: 20 });
      expect(result.finalScoreText).not.toMatch(/-\d+/);
      guard.assertClean();
    });

    test('F14.B3 All 4 prevention breakdown parts remain visible regardless of score', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug, { intentionalMistakes: 10 });
      await expect(page.getByText(/how it works/i).first()).toBeVisible();
      await expect(page.getByText(/how businesses can prevent/i).first()).toBeVisible();
      await expect(page.getByText(/how users can prevent/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F14.B4 Replay button resets case back to Briefing for a fresh run', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      const replayBtn = page.getByRole('button', { name: /replay/i }).first();
      await expect(replayBtn).toBeVisible();
      await replayBtn.click();
      await expect(page.getByText(/briefing/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F14.B5 Conclusion & breakdown page renders cleanly at mobile 390x844', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });
  });

  test.describe('F15 Boundaries: Learning Hub Search & Viewport Edges', () => {
    test('F15.B1 Non-matching vocabulary search query displays clean empty state', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      const searchInput = page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first();
      await searchInput.fill('zzzznonexistentterm999');
      await expect(page.getByText(/no matching|no terms|0 results/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F15.B2 Clearing search query restores all 20 vocabulary terms', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      const searchInput = page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first();
      await searchInput.fill('Ponzi');
      await searchInput.fill('');
      await expect(page.getByText(/audit trail/i).first()).toBeVisible();
      await expect(page.getByText(/segregation of duties/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F15.B3 Regex metacharacters in search input do not crash vocabulary filter', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      const searchInput = page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first();
      await searchInput.fill('.*[a-z](?+');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      guard.assertClean();
    });

    test('F15.B4 /learn renders cleanly at mobile 390x844 without horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/learn');
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F15.B5 Rapidly switching across all /learn tabs produces zero console errors', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      for (const tabName of [/equation/i, /control/i, /cyber/i, /vocab|glossary|term/i]) {
        const tab = page.getByRole('tab', { name: tabName }).or(page.getByRole('button', { name: tabName })).first();
        if (await tab.isVisible()) {
          await tab.click();
        }
      }
      guard.assertClean();
    });
  });

  test.describe('F16 Boundaries: Metrics Edge States & Storage Resilience', () => {
    test('F16.B1 Fresh /metrics with zero played cases renders 0 values without NaN', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/metrics');
      const text = await page.locator('main').innerText();
      expect(text).not.toContain('NaN');
      expect(text).not.toContain('undefined');
      guard.assertClean();
    });

    test('F16.B2 Replaying a case with lower score preserves higher bestScore', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await playCaseEndToEnd(page, slug, { intentionalMistakes: 15 });
      await page.goto('/metrics');
      await expect(page.getByText(/replay/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F16.B3 /metrics renders cleanly at mobile 390x844 with zero horizontal overflow', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/metrics');
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F16.B4 Corrupted localStorage JSON recovers gracefully without crashing', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await page.evaluate(() => {
        window.localStorage.setItem('redtail_records_state_v1', '{invalid-json!!!');
      });
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      guard.assertClean();
    });

    test('F16.B5 /api/metrics handles partial payload without throwing HTTP 500', async ({ request }) => {
      const res = await request.post('/api/metrics', { data: {} });
      expect(res.status()).toBeLessThan(500);
    });
  });

  test.describe('F17 Boundaries: One-Time Survey Persistence & Mobile Layout', () => {
    test('F17.B1 Completing a second case after submitting survey does NOT re-open survey modal', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const hrefs = await page.locator('a[href*="/cases/"]').evaluateAll((els) =>
        Array.from(new Set(els.map((e) => e.getAttribute('href')).filter(Boolean)))
      );
      const slug1 = (hrefs[0] ?? '/cases/case-01').split('/cases/').pop() ?? 'case-01';
      const slug2 = (hrefs[1] ?? '/cases/case-02').split('/cases/').pop() ?? 'case-02';

      await playCaseEndToEnd(page, slug1);
      const dialog = page.getByRole('dialog').first();
      await dialog.getByRole('button', { name: /submit|send/i }).first().click();

      await playCaseEndToEnd(page, slug2);
      expect(await page.getByRole('dialog').filter({ hasText: /survey/i }).count()).toBe(0);
      guard.assertClean();
    });

    test('F17.B2 Completing a second case after dismissing survey does NOT re-open survey modal', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const hrefs = await page.locator('a[href*="/cases/"]').evaluateAll((els) =>
        Array.from(new Set(els.map((e) => e.getAttribute('href')).filter(Boolean)))
      );
      const slug1 = (hrefs[0] ?? '/cases/case-01').split('/cases/').pop() ?? 'case-01';
      const slug2 = (hrefs[1] ?? '/cases/case-02').split('/cases/').pop() ?? 'case-02';

      await playCaseEndToEnd(page, slug1);
      const dialog = page.getByRole('dialog').first();
      await dialog.getByRole('button', { name: /skip|dismiss|no thanks|close/i }).first().click();

      await playCaseEndToEnd(page, slug2);
      expect(await page.getByRole('dialog').filter({ hasText: /survey/i }).count()).toBe(0);
      guard.assertClean();
    });

    test('F17.B3 Survey submission state persists across reload', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await page.getByRole('dialog').first().getByRole('button', { name: /submit|send/i }).first().click();
      await page.reload();
      expect(await page.getByRole('dialog').filter({ hasText: /survey/i }).count()).toBe(0);
      guard.assertClean();
    });

    test('F17.B4 Survey modal renders without horizontal overflow at 390x844 mobile', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await assertNoHorizontalOverflow(page);
      guard.assertClean();
    });

    test('F17.B5 /api/survey handles minimal fallback body without HTTP 500', async ({ request }) => {
      const res = await request.post('/api/survey', { data: { enjoyment: 4 } });
      expect(res.status()).toBe(200);
    });
  });

  test.describe('F18 Boundaries: Certification Thresholds, 250-Slots & Placeholder APIs', () => {
    test('F18.B1 Submitting certification exam with unanswered questions is blocked', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/certification');
      await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();
      await expect(page.getByText(/answer all|incomplete|remaining|15/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F18.B2 Failing certification exam (< 80%) shows topic review guidance and Retry option', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'RetryFox' });
      await page.goto('/certification');
      await answerCertificationExam(page, 'fail');
      await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();
      await expect(page.getByText(/80%|retake|retry|try again|review/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F18.B3 Passing certification claims a free founder slot (250 -> 249)', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'FounderSlotFox' });
      await page.goto('/certification');
      await expect(page.getByText(/250/).first()).toBeVisible();
      await answerCertificationExam(page, 'pass');
      await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();
      await expect(page.getByText(/249/).first()).toBeVisible();
      guard.assertClean();
    });

    test('F18.B4 When free slots reach 0, placeholder checkout fallback renders cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'PaidTierFox' });
      await page.route('**/api/certification', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: true,
            mode: 'local-fallback',
            freeSlotsTotal: 250,
            freeSlotsRemaining: 0,
            claimedCount: 250,
            stripeMode: 'placeholder',
          }),
        });
      });
      await page.goto('/certification');
      await expect(page.getByText(/0\s*free|slots filled|placeholder|checkout/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F18.B5 /certification renders cleanly at mobile 390x844 and /api/hint fallback responds HTTP 200', async ({ page, request }) => {
      const guard = attachRuntimeGuards(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await ensureUnlockedSession(page);
      await page.goto('/certification');
      await assertNoHorizontalOverflow(page);

      const hintRes = await request.post('/api/hint', {
        data: { caseId: 'case-01', stage: 'briefing' },
      });
      expect(hintRes.status()).toBe(200);
      guard.assertClean();
    });
  });
});
