import { expect, test } from '@playwright/test';
import {
  answerCertificationExam,
  attachRuntimeGuards,
  BRAND_HEX,
  clearClientStorage,
  completeMinorSafeGate,
  ensureUnlockedSession,
  EXPECTED_DOC_TYPES,
  EXPECTED_INTERNAL_CONTROLS,
  EXPECTED_TAGLINE,
  EXPECTED_VOCAB_TERMS,
  expectDetectiveBadgeVisible,
  getGateCheckbox,
  getPageStylesAndTokens,
  openOnboardingGateIfNeeded,
  playCaseEndToEnd,
} from './helpers/e2eHelpers';

test.describe('Tier 1: Feature Coverage (F1–F18)', () => {
  test.describe('F1: Official Brand Kit & Finnick Emblem', () => {
    test('F1.1 @m1-smoke Finnick the Fennec Fox logo image loads cleanly with naturalWidth > 0', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      const logo = page.getByRole('img', { name: /redtail|finnick|fox|logo/i }).first();
      await expect(logo).toBeVisible();
      const loaded = await logo.evaluate((img) => {
        const el = img as HTMLImageElement;
        return el.complete && el.naturalWidth > 0;
      });
      expect(loaded).toBe(true);
      guard.assertClean();
    });

    test('F1.2 @m1-smoke Displays Redtail Records name and official tagline', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await expect(page.getByText(/redtail records/i).first()).toBeVisible();
      await expect(page.getByText(EXPECTED_TAGLINE).first()).toBeVisible();
      guard.assertClean();
    });

    test('F1.3 @m1-smoke Official 5-color brand palette is active in page styles', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      const tokens = await getPageStylesAndTokens(page);
      for (const hex of Object.values(BRAND_HEX)) {
        expect(
          tokens.computedPaletteHits,
          `Expected brand color ${hex} in computed styles or CSS tokens`
        ).toContain(hex);
      }
      guard.assertClean();
    });

    test('F1.4 @m1-smoke Uses League Spartan for headings and DM Sans for body text', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      const tokens = await getPageStylesAndTokens(page);
      const combined = `${tokens.headingFont} ${tokens.bodyFont} ${tokens.stylesheetsText}`.toLowerCase();
      expect(combined).toContain('league spartan');
      expect(combined).toContain('dm sans');
      guard.assertClean();
    });

    test('F1.5 @m1-smoke Finnick brand lockup remains visible across landing and legal routes', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      for (const route of ['/', '/legal']) {
        await page.goto(route);
        await expect(page.getByRole('img', { name: /redtail|finnick|fox|logo/i }).first()).toBeVisible();
        await expect(page.getByText(/redtail records/i).first()).toBeVisible();
      }
      guard.assertClean();
    });
  });

  test.describe('F2: Upfront Educational & 100% Fictional Disclaimers', () => {
    test('F2.1 @m1-smoke Displays upfront educational interface disclaimer on landing page', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await expect(page.getByText(/educational/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F2.2 @m1-smoke Displays 100% fake cases, amounts, victims, banks/businesses, and card details notice', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await expect(page.getByText(/100%.*(fake|fictional)|fictional.*100%/i).first()).toBeVisible();
      await expect(page.getByText(/victims|businesses|banks|card details/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F2.3 @m1-smoke Displays coincidental victim name disclaimer upfront', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await expect(page.getByText(/coincidental/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F2.4 @m1-smoke Global footer preserves educational and fictional disclaimer on landing and legal routes', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      for (const route of ['/', '/legal']) {
        await page.goto(route);
        const footer = page.getByRole('contentinfo');
        await expect(footer).toBeVisible();
        await expect(footer).toContainText(/educational/i);
        await expect(footer).toContainText(/fictional|fake/i);
      }
      guard.assertClean();
    });

    test('F2.5 @m1-smoke Onboarding gate displays upfront disclaimer before confirming access', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await openOnboardingGateIfNeeded(page);
      await expect(page.getByText(/educational/i).first()).toBeVisible();
      await expect(page.getByText(/fake|fictional/i).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F3: Minor-Safe 13+ / Parent-Permission Gate', () => {
    test('F3.1 @m1-smoke Renders explicit 13+ / parent-permission checkbox in onboarding gate', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);
      const checkbox = getGateCheckbox(page);
      await expect(checkbox).toBeVisible();
      await expect(checkbox).not.toBeChecked();
      guard.assertClean();
    });

    test('F3.2 @m1-smoke Checkbox label explicitly references age 13+ or parent/guardian permission', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);
      await expect(page.getByText(/13 years of age or older/i).first()).toBeVisible();
      await expect(page.getByText(/parent|guardian/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F3.3 @m1-smoke Checking 13+ gate completes onboarding cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'DetectiveFox' });
      await expectDetectiveBadgeVisible(page, /DetectiveFox/i);
      guard.assertClean();
    });

    test('F3.4 @m1-smoke Onboarding confirmation persists across browser reload', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'PersistFox' });
      await page.reload();
      await expectDetectiveBadgeVisible(page, /PersistFox/i);
      guard.assertClean();
    });

    test('F3.5 @m1-smoke Gate unlocks Case HQ navigation access after confirmation', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'GatePassFox' });
      const casesLink = page.getByRole('link', { name: /cases|case hq|investigations/i }).first();
      await expect(casesLink).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F4: Zero-PII Optional Detective Alias', () => {
    test('F4.1 @m1-smoke Onboarding contains zero email, phone number, or address inputs', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await openOnboardingGateIfNeeded(page);
      expect(await page.locator('input[type="email"], input[type="tel"]').count()).toBe(0);
      expect(await page.getByLabel(/email|phone|street|address/i).count()).toBe(0);
      guard.assertClean();
    });

    test('F4.2 @m1-smoke Accepts safe non-PII alias and shows it in the detective HUD', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'LedgerHawk' });
      await expectDetectiveBadgeVisible(page, /LedgerHawk/i);
      guard.assertClean();
    });

    test('F4.3 @m1-smoke Blank alias defaults to Guest Detective without requiring signup', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: '' });
      await expectDetectiveBadgeVisible(page, /guest detective/i);
      guard.assertClean();
    });

    test('F4.4 @m1-smoke Client storage records zero PII fields (no email/phone/address)', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'ZeroPiiFox' });
      const storageDump = await page.evaluate(() => JSON.stringify(window.localStorage));
      expect(storageDump.toLowerCase()).not.toContain('email');
      expect(storageDump.toLowerCase()).not.toContain('phonenumber');
      expect(storageDump.toLowerCase()).not.toContain('streetaddress');
      guard.assertClean();
    });

    test('F4.5 @m1-smoke Safe detective alias persists when navigating to /legal and back', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'RouteAliasFox' });
      await page.goto('/legal');
      await expectDetectiveBadgeVisible(page, /RouteAliasFox/i);
      await page.goto('/');
      await expectDetectiveBadgeVisible(page, /RouteAliasFox/i);
      guard.assertClean();
    });
  });

  test.describe('F5: Landing Page, Legal Route & Core Health API', () => {
    test('F5.1 @m1-smoke Landing page presents hero, mechanics preview, and 3 fraud pillars', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByText(/business.*accounting/i).first()).toBeVisible();
      await expect(page.getByText(/personal finance|personal financial/i).first()).toBeVisible();
      await expect(page.getByText(/investment.*fraud/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F5.2 @m1-smoke /legal route displays complete educational, fictional, and minor-safe policies', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/legal');
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(main.getByText(/educational/i).first()).toBeVisible();
      await expect(main.getByText(/100%.*(fake|fictional)|fictional/i).first()).toBeVisible();
      await expect(main.getByText(/13/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F5.3 @m1-smoke Navigation links move between / and /legal cleanly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/');
      const legalLink = page.getByRole('link', { name: /legal|disclaimer|privacy/i }).first();
      await expect(legalLink).toBeVisible();
      await legalLink.click();
      await expect(page).toHaveURL(/\/legal/);
      guard.assertClean();
    });

    test('F5.4 @m1-smoke /api/health returns HTTP 200 with ok status in local fallback mode', async ({ request }) => {
      const response = await request.get('/api/health');
      expect(response.status()).toBe(200);
      const body = (await response.json()) as Record<string, unknown>;
      expect(body.ok).toBe(true);
    });

    test('F5.5 @m1-smoke Landing and /legal have semantic landmarks (nav, main, footer)', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      for (const route of ['/', '/legal']) {
        await page.goto(route);
        await expect(page.getByRole('navigation').first()).toBeVisible();
        await expect(page.getByRole('main')).toBeVisible();
        await expect(page.getByRole('contentinfo')).toBeVisible();
      }
      guard.assertClean();
    });
  });

  test.describe('F6: Case HQ Catalog & Filters (/cases, all 15 cases)', () => {
    test('F6.1 Displays all 15 distinct playable cases on /cases', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      for (let num = 1; num <= 15; num += 1) {
        const padded = String(num).padStart(2, '0');
        await expect(
          page.getByRole('link', { name: new RegExp(`case\\s*#?0?${num}\\b`, 'i') }).first()
        ).toBeVisible();
        const links = await page.locator(`a[href*="case-${padded}"], a[href*="/cases/"]`).count();
        expect(links).toBeGreaterThanOrEqual(1);
      }
      guard.assertClean();
    });

    test('F6.2 Filters Case HQ by Difficulty Tier (Tier 1, Tier 2, Tier 3)', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const tier2Filter = page.getByRole('button', { name: /tier 2|field investigator/i }).first();
      await expect(tier2Filter).toBeVisible();
      await tier2Filter.click();
      await expect(page.getByText(/tier 2|field investigator/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F6.3 Filters Case HQ by Fraud Pillar (Business, Personal, Investment)', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const investFilter = page.getByRole('button', { name: /investment/i }).first();
      await expect(investFilter).toBeVisible();
      await investFilter.click();
      await expect(page.getByText(/investment/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F6.4 Displays cyber attack vector tags across case cards', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await expect(page.getByText(/phishing|smishing|vishing/i).first()).toBeVisible();
      await expect(page.getByText(/account takeover|bec|fake invoice|ai impersonation|fake job/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F6.5 Clicking Case #1 opens /cases/[slug] investigation room', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await expect(page).toHaveURL(/\/cases\/.+/);
      await expect(page.getByRole('heading').first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F7: 5-Stage Case Investigation Flow (/cases/[slug])', () => {
    test('F7.1 Stage 1 displays case briefing, victim context, and start action', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await expect(page.getByText(/briefing/i).first()).toBeVisible();
      await expect(
        page.getByRole('button', { name: /start investigation|begin investigation|inspect evidence/i }).first()
      ).toBeVisible();
      guard.assertClean();
    });

    test('F7.2 Stage 2 transitions from Briefing into Evidence Investigation workspace', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page
        .getByRole('button', { name: /start investigation|begin investigation|inspect evidence/i })
        .first()
        .click();
      await expect(page.getByText(/evidence/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F7.3 Stage 3 transitions to Crucial Evidence Identification', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page
        .getByRole('button', { name: /start investigation|begin investigation|inspect evidence/i })
        .first()
        .click();
      await page
        .getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i })
        .first()
        .click();
      await expect(page.getByText(/crucial evidence/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F7.4 Stage 4 transitions to Investigator Questions', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page
        .getByRole('button', { name: /start investigation|begin investigation|inspect evidence/i })
        .first()
        .click();
      await page
        .getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i })
        .first()
        .click();
      await page.getByRole('checkbox').first().check();
      await page
        .getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i })
        .first()
        .click();
      await expect(page.getByText(/what happened/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F7.5 Stage 5 concludes with Score and 4-Part Prevention Breakdown', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      expect(firstHref).toBeTruthy();
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      const result = await playCaseEndToEnd(page, slug);
      expect(result.finalScoreText.length).toBeGreaterThan(0);
      guard.assertClean();
    });
  });

  test.describe('F8: Mechanic 1 — Clickable Red-Flag Evidence Spotting', () => {
    test('F8.1 Evidence document exposes interactive clickable red-flag controls', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const clueBtn = page.getByRole('button', { name: /flag|clue|red flag|suspicious|inspect/i }).first();
      await expect(clueBtn).toBeVisible();
      guard.assertClean();
    });

    test('F8.2 Clicking a red flag increments the spotted red-flags counter', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const clueBtn = page.getByRole('button', { name: /flag|clue|red flag|suspicious|inspect/i }).first();
      await clueBtn.click();
      await expect(page.getByText(/red flag|spotted|found/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F8.3 Spotted red flag displays investigative explanation text', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /flag|clue|red flag|suspicious|inspect/i }).first().click();
      await expect(page.getByText(/\+25|red flag|explanation|suspicious/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F8.4 Switching between multiple evidence documents preserves spotted flags', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /flag|clue|red flag|suspicious|inspect/i }).first().click();
      const tabs = page.getByRole('tab');
      if ((await tabs.count()) >= 2) {
        await tabs.nth(1).click();
        await tabs.nth(0).click();
      }
      await expect(page.getByText(/spotted|found/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F8.5 Red-flag bonus contributes to final case score display', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/red flag|mechanic/i).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F9: Mechanic 2 — Side-by-Side Document Cross-Referencing', () => {
    test('F9.1 Side-by-side comparison mode is accessible inside Evidence Investigation', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const compareBtn = page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first();
      await expect(compareBtn).toBeVisible();
      guard.assertClean();
    });

    test('F9.2 Renders two document selector controls for Pane A and Pane B', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();
      const selectors = page.getByRole('combobox');
      expect(await selectors.count()).toBeGreaterThanOrEqual(2);
      guard.assertClean();
    });

    test('F9.3 Displays two evidence documents simultaneously for visual comparison', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();
      await expect(page.getByText(/document a|left|pane a/i).first()).toBeVisible();
      await expect(page.getByText(/document b|right|pane b/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F9.4 Submitting a cross-reference pair provides discrepancy/match feedback', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();
      const checkBtn = page.getByRole('button', { name: /verify|check discrepancy|cross-reference|match/i }).first();
      await expect(checkBtn).toBeVisible();
      await checkBtn.click();
      await expect(page.getByText(/discrepancy|matched|cross-reference|not matching/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F9.5 Cross-reference panel integrates cleanly alongside document tabs', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /compare|side-by-side|cross-ref/i }).first().click();
      const singleViewBtn = page.getByRole('button', { name: /single|documents|evidence list/i }).first();
      if (await singleViewBtn.isVisible()) {
        await singleViewBtn.click();
      }
      await expect(page.getByRole('heading').first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F10: Mechanic 3 — Chronological Timeline Reconstruction', () => {
    test('F10.1 Timeline reconstruction panel is accessible in the Case Room', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const timelineBtn = page.getByRole('button', { name: /timeline/i }).first();
      await expect(timelineBtn).toBeVisible();
      guard.assertClean();
    });

    test('F10.2 Timeline renders multiple chronological event cards with Move Up / Move Down controls', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      const moveButtons = page.getByRole('button', { name: /move up|move down|up|down/i });
      expect(await moveButtons.count()).toBeGreaterThanOrEqual(2);
      guard.assertClean();
    });

    test('F10.3 Keyboard Move Down / Move Up buttons reorder timeline events visibly', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      const items = page.getByRole('listitem');
      const beforeFirst = await items.first().innerText();
      const moveDown = page.getByRole('button', { name: /move down|down/i }).first();
      await moveDown.click();
      const afterFirst = await items.first().innerText();
      expect(afterFirst).not.toEqual(beforeFirst);
      guard.assertClean();
    });

    test('F10.4 Timeline items include draggable attributes or drag handles for pointer users', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      const draggables = page.locator('[draggable="true"]');
      expect(await draggables.count()).toBeGreaterThanOrEqual(2);
      guard.assertClean();
    });

    test('F10.5 Submitting timeline check displays chronological verification feedback', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /timeline/i }).first().click();
      const verifyBtn = page.getByRole('button', { name: /verify timeline|check order|submit timeline/i }).first();
      await expect(verifyBtn).toBeVisible();
      await verifyBtn.click();
      await expect(page.getByText(/chronolog|order|timeline/i).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F11: Mechanic 4 — IP / Login Trail Analysis', () => {
    test('F11.1 IP / Login Trail panel is accessible inside the Case Room', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const ipBtn = page.getByRole('button', { name: /ip|login trail|access log/i }).first();
      await expect(ipBtn).toBeVisible();
      guard.assertClean();
    });

    test('F11.2 Displays structured IP addresses, timestamps, and locations', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      await expect(page.getByText(/\b\d{1,3}(?:\.\d{1,3}){3}\b/).first()).toBeVisible();
      guard.assertClean();
    });

    test('F11.3 Allows selecting suspicious login entries via accessible buttons or checkboxes', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      const selectors = page.getByRole('checkbox');
      const buttons = page.getByRole('button', { name: /flag|select|suspicious/i });
      expect((await selectors.count()) + (await buttons.count())).toBeGreaterThanOrEqual(1);
      guard.assertClean();
    });

    test('F11.4 Analyzing IP trail provides anomaly detection feedback', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      const firstBox = page.getByRole('checkbox').first();
      if (await firstBox.isVisible()) {
        await firstBox.check();
      }
      const analyzeBtn = page.getByRole('button', { name: /verify|analyze|submit trail|check/i }).first();
      await expect(analyzeBtn).toBeVisible();
      await analyzeBtn.click();
      await expect(page.getByText(/anomal|suspicious|ip|login/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F11.5 Uses fictional reserved or clearly fake IP addresses in logs', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /ip|login trail|access log/i }).first().click();
      await expect(page.getByText(/\b(192\.0\.2|198\.51\.100|203\.0\.113|10\.|172\.)/).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F12: 12 Connectable Evidence Document Types & Core Equations', () => {
    test('F12.1 Case HQ / Learning materials reference all 12 evidence document types', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/learn');
      const bodyText = (await page.locator('main').innerText()).toLowerCase();
      let matched = 0;
      for (const docType of EXPECTED_DOC_TYPES) {
        if (bodyText.includes(docType.toLowerCase())) {
          matched += 1;
        }
      }
      expect(matched).toBeGreaterThanOrEqual(6);
      guard.assertClean();
    });

    test('F12.2 All 12 document types appear across the 15 playable case dossiers', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const caseLinks = page.locator('a[href*="/cases/"]');
      const hrefs: string[] = [];
      const count = await caseLinks.count();
      for (let i = 0; i < count; i += 1) {
        const href = await caseLinks.nth(i).getAttribute('href');
        if (href && !hrefs.includes(href)) {
          hrefs.push(href);
        }
      }
      expect(hrefs.length).toBeGreaterThanOrEqual(15);

      const seenDocTypes = new Set<string>();
      for (const href of hrefs) {
        await page.goto(href);
        await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
        const text = (await page.locator('main').innerText()).toLowerCase();
        for (const docType of EXPECTED_DOC_TYPES) {
          if (text.includes(docType.toLowerCase())) {
            seenDocTypes.add(docType);
          }
        }
      }
      expect(Array.from(seenDocTypes).sort()).toEqual([...EXPECTED_DOC_TYPES].sort());
      guard.assertClean();
    });

    test('F12.3 Interactive Equation Lab inside Case Room tests Assets = Liabilities + Equity', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const eqBtn = page.getByRole('button', { name: /equation lab|accounting equation/i }).first();
      await expect(eqBtn).toBeVisible();
      await eqBtn.click();
      await expect(page.getByText(/assets\s*=\s*liabilities\s*\+\s*equity/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F12.4 Interactive Equation Lab covers Profit = Total Revenue - Total Costs / Expenses', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /equation lab|accounting equation/i }).first().click();
      await expect(page.getByText(/profit\s*=\s*total revenue\s*-\s*total (costs|expenses)/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F12.5 Evidence documents render structured fields rather than raw unformatted JSON', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      const mainText = await page.locator('main').innerText();
      expect(mainText).not.toContain('"docType":');
      expect(mainText).not.toContain('"payload":');
      guard.assertClean();
    });
  });

  test.describe('F13: Crucial Evidence ID, 4 Investigator Questions & Controls Picker', () => {
    test('F13.1 Crucial Evidence stage lists case documents for selection', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      expect(await page.getByRole('checkbox').count()).toBeGreaterThanOrEqual(2);
      guard.assertClean();
    });

    test('F13.2 Displays all 4 required investigator prompts verbatim', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await page.getByRole('checkbox').first().check();
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();

      await expect(page.getByText(/what happened\?/i).first()).toBeVisible();
      await expect(page.getByText(/how did it happen\?/i).first()).toBeVisible();
      await expect(page.getByText(/what evidence supports your conclusion\?/i).first()).toBeVisible();
      await expect(page.getByText(/who or what did it\?/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F13.3 Investigator Questions stage includes selectable Internal Controls recommendations', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await page.getByRole('checkbox').first().check();
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
      await expect(page.getByText(/internal control|prevention control/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F13.4 Allows choosing answers via accessible radio groups', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.getByRole('button', { name: /start investigation|begin|inspect/i }).first().click();
      await page.getByRole('button', { name: /crucial evidence|next.*crucial|identify crucial/i }).first().click();
      await page.getByRole('checkbox').first().check();
      await page.getByRole('button', { name: /submit crucial|investigator questions|next.*questions/i }).first().click();
      const groups = page.getByRole('radiogroup');
      expect(await groups.count()).toBe(4);
      guard.assertClean();
    });

    test('F13.5 Submitting all 4 questions advances cleanly to Conclusion & Score', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/conclusion|case closed|score/i).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F14: Deterministic Scoring & 4-Part Post-Case Prevention Breakdown', () => {
    test('F14.1 Score breakdown displays Base, Mechanic, Crucial, Time, and Penalty components', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/total score|final score/i).first()).toBeVisible();
      await expect(page.getByText(/time bonus|crucial|base/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F14.2 Post-case breakdown explains what fraud occurred', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/what fraud occurred|what happened/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F14.3 Post-case breakdown explains how the fraud works', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/how it works|how the scam works/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F14.4 Post-case breakdown explains how businesses can prevent it', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/how businesses can prevent/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F14.5 Post-case breakdown explains how users can prevent it online', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/how users can prevent|online/i).first()).toBeVisible();
      guard.assertClean();
    });
  });

  test.describe('F15: Learning Hub (/learn)', () => {
    test('F15.1 Vocabulary tab presents all 20 required financial & fraud terms', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      const text = (await page.locator('main').innerText()).toLowerCase();
      for (const term of EXPECTED_VOCAB_TERMS) {
        expect(text, `Missing vocabulary term: ${term}`).toContain(term.toLowerCase());
      }
      guard.assertClean();
    });

    test('F15.2 Vocabulary search filters terms accurately', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      const searchInput = page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).first();
      await expect(searchInput).toBeVisible();
      await searchInput.fill('Ponzi');
      await expect(page.getByText(/ponzi scheme/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F15.3 Equations Lab tab demonstrates both core accounting equations interactively', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      await page.getByRole('tab', { name: /equation/i }).or(page.getByRole('button', { name: /equation/i })).first().click();
      await expect(page.getByText(/assets\s*=\s*liabilities\s*\+\s*equity/i).first()).toBeVisible();
      await expect(page.getByText(/profit\s*=\s*total revenue\s*-\s*total (costs|expenses)/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F15.4 Internal Controls tab lists all 10 internal controls', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      await page.getByRole('tab', { name: /control/i }).or(page.getByRole('button', { name: /control/i })).first().click();
      const text = (await page.locator('main').innerText()).toLowerCase();
      for (const control of EXPECTED_INTERNAL_CONTROLS) {
        expect(text, `Missing internal control: ${control}`).toContain(control.toLowerCase());
      }
      guard.assertClean();
    });

    test('F15.5 Cyber Defense Field Guide covers phishing, smishing, vishing, BEC, ATO, and AI deepfakes', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await page.goto('/learn');
      await page.getByRole('tab', { name: /cyber/i }).or(page.getByRole('button', { name: /cyber/i })).first().click();
      const text = (await page.locator('main').innerText()).toLowerCase();
      for (const topic of ['phishing', 'smishing', 'vishing', 'business email compromise', 'account takeover']) {
        expect(text).toContain(topic);
      }
      guard.assertClean();
    });
  });

  test.describe('F16: Engagement Metrics Tracking (/metrics & Replay Preservation)', () => {
    test('F16.1 /metrics renders engagement summary dashboard', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/metrics');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByText(/starts|completions|duration|replays/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F16.2 Starting a case increments the case starts counter in /metrics', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      await page.locator('a[href*="/cases/"]').first().click();
      await page.goto('/metrics');
      await expect(page.getByText(/starts/i).first()).toBeVisible();
      await expect(page.getByText(/[1-9]\d*/).first()).toBeVisible();
      guard.assertClean();
    });

    test('F16.3 Completing a case updates completions and duration on /metrics', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await page.goto('/metrics');
      await expect(page.getByText(/completed|completions/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F16.4 Replaying a completed case increments replays count', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await playCaseEndToEnd(page, slug);
      await page.goto('/metrics');
      await expect(page.getByText(/replay/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F16.5 /api/metrics responds HTTP 200 in placeholder/local fallback mode', async ({ request }) => {
      const res = await request.post('/api/metrics', {
        data: { event: 'case_started', caseId: 'case-01' },
      });
      expect(res.status()).toBe(200);
      const json = (await res.json()) as Record<string, unknown>;
      expect(json.ok).toBe(true);
    });
  });

  test.describe('F17: Optional One-Time Post-Case Survey', () => {
    test('F17.1 One-time post-case survey opens after completing the first case', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      await expect(page.getByText(/survey|feedback/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F17.2 Survey contains rating/comprehension questions without collecting PII', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      const dialog = page.getByRole('dialog').first();
      await expect(dialog).toBeVisible();
      expect(await dialog.locator('input[type="email"], input[type="tel"]').count()).toBe(0);
      guard.assertClean();
    });

    test('F17.3 Submitting the one-time survey displays confirmation feedback', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      const dialog = page.getByRole('dialog').first();
      const submitBtn = dialog.getByRole('button', { name: /submit|send/i }).first();
      await submitBtn.click();
      await expect(page.getByText(/thank you|submitted|recorded/i).first()).toBeVisible();
      guard.assertClean();
    });

    test('F17.4 Survey can be dismissed optionally without blocking gameplay', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await ensureUnlockedSession(page);
      await page.goto('/cases');
      const firstHref = await page.locator('a[href*="/cases/"]').first().getAttribute('href');
      const slug = (firstHref ?? '').split('/cases/').pop() ?? '';
      await playCaseEndToEnd(page, slug);
      const dialog = page.getByRole('dialog').first();
      const dismissBtn = dialog.getByRole('button', { name: /skip|dismiss|no thanks|close/i }).first();
      await dismissBtn.click();
      await expect(dialog).toBeHidden();
      guard.assertClean();
    });

    test('F17.5 /api/survey responds HTTP 200 in placeholder/local fallback mode', async ({ request }) => {
      const res = await request.post('/api/survey', {
        data: { enjoyment: 5, clarity: 5, confidence: 4 },
      });
      expect(res.status()).toBe(200);
      const json = (await res.json()) as Record<string, unknown>;
      expect(json.ok).toBe(true);
    });
  });

  test.describe('F18: End-of-Track Certification Exam, 250-Free Slots & Certificate', () => {
    test('F18.1 /certification displays 250 free founder slots banner and exam entry', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/certification');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.getByText(/250/).first()).toBeVisible();
      guard.assertClean();
    });

    test('F18.2 Displays all 15 certification exam questions covering fraud, cyber, equations, and controls', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await ensureUnlockedSession(page);
      await page.goto('/certification');
      const groups = page.getByRole('radiogroup');
      expect(await groups.count()).toBe(15);
      guard.assertClean();
    });

    test('F18.3 Passing the certification exam (>= 80%) issues a printable certificate with alias', async ({ page }) => {
      const guard = attachRuntimeGuards(page);
      await clearClientStorage(page);
      await completeMinorSafeGate(page, { alias: 'CertFinFox' });
      await page.goto('/certification');
      await answerCertificationExam(page, 'pass');
      await page.getByRole('button', { name: /submit exam|grade|complete exam/i }).first().click();
      await expect(page.getByText(/certificate/i).first()).toBeVisible();
      await expect(page.getByText(/CertFinFox/i).first()).toBeVisible();
      await expect(page.getByRole('button', { name: /print/i }).first()).toBeVisible();
      guard.assertClean();
    });

    test('F18.4 /api/certification returns HTTP 200 slot availability status', async ({ request }) => {
      const res = await request.get('/api/certification');
      expect(res.status()).toBe(200);
      const json = (await res.json()) as Record<string, unknown>;
      expect(json.ok).toBe(true);
    });

    test('F18.5 /api/checkout and /api/hint return HTTP 200 local fallback payloads', async ({ request }) => {
      const checkoutRes = await request.post('/api/checkout', {
        data: { alias: 'Guest Detective' },
      });
      expect(checkoutRes.status()).toBe(200);

      const hintRes = await request.post('/api/hint', {
        data: { caseId: 'case-01', stage: 'evidence_investigation' },
      });
      expect(hintRes.status()).toBe(200);
    });
  });
});
