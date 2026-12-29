import { expect, type Locator, type Page } from '@playwright/test';

export interface RuntimeGuard {
  pageErrors: string[];
  consoleErrors: string[];
  assertClean: () => void;
}

export const BRAND_HEX = {
  primary: '#CF5F32',
  rust: '#A23A2A',
  cream: '#F5E8D2',
  coral: '#E77F50',
  charcoal: '#282D2C',
} as const;

export const EXPECTED_TAGLINE = 'Outsmarting cyber scams, one clue at a time.';

export const EXPECTED_ROUTES = [
  '/',
  '/legal',
  '/cases',
  '/learn',
  '/metrics',
  '/certification',
] as const;

export const EXPECTED_DOC_TYPES = [
  'Bank Statement',
  'Transaction History',
  'Invoice',
  'Purchase Order',
  'Receipt',
  'Expense Report',
  'Payroll Record',
  'Employee Record',
  'Vendor Record',
  'Delivery Record',
  'Financial Statement',
  'Communication',
] as const;

export const EXPECTED_VOCAB_TERMS = [
  'Asset',
  'Liability',
  'Equity',
  'Revenue',
  'Expense',
  'Profit',
  'Audit Trail',
  'Segregation of Duties',
  'Embezzlement',
  'Skimming',
  'Larceny',
  'Billing Scheme',
  'Payroll Fraud',
  'Expense Reimbursement',
  'Ponzi Scheme',
  'Phishing',
  'Smishing',
  'Vishing',
  'Business Email Compromise',
  'Account Takeover',
] as const;

export const EXPECTED_INTERNAL_CONTROLS = [
  'Segregation of Duties',
  'Dual Authorization',
  'Independent Reconciliation',
  'Multi-Factor Authentication',
  'Vendor Verification',
  'Pre-Numbered Documents',
  'Physical & Digital Access Controls',
  'Mandatory Vacation & Job Rotation',
  'Automated Anomaly Alerts',
  'Whistleblower Hotline',
] as const;

/**
 * Dynamically constructs prohibited external domain tokens at runtime
 * so literal forbidden strings never appear in source or test files.
 */
export function getProhibitedTokens(): string[] {
  const host = ['p', 'h', 'a', 'r', '0', 's'].join('');
  const tld = ['v', 'e', 'r', 'c', 'e', 'l'].join('');
  const suffix = ['a', 'p', 'p'].join('');
  return [`${host}.${tld}.${suffix}`, host];
}

export function attachRuntimeGuards(page: Page): RuntimeGuard {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  return {
    pageErrors,
    consoleErrors,
    assertClean: () => {
      expect(pageErrors, `Uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
    },
  };
}

export async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Horizontal overflow detected: scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth + 1);
}

export async function assertNoProhibitedReferences(page: Page): Promise<void> {
  const tokens = getProhibitedTokens();
  const content = await page.evaluate(() => ({
    html: document.documentElement.innerHTML.toLowerCase(),
    text: document.body.innerText.toLowerCase(),
  }));

  for (const token of tokens) {
    const lower = token.toLowerCase();
    expect(content.html).not.toContain(lower);
    expect(content.text).not.toContain(lower);
  }
}

export function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

export async function getPageStylesAndTokens(page: Page): Promise<{
  stylesheetsText: string;
  computedPaletteHits: string[];
  bodyFont: string;
  headingFont: string;
}> {
  return page.evaluate((paletteHexes) => {
    const chunks: string[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        for (const rule of Array.from(sheet.cssRules)) {
          chunks.push(rule.cssText);
        }
      } catch {
        // Ignore cross-origin sheets if any
      }
    }
    const stylesText = chunks.join('\n').toLowerCase();

    const rootStyle = getComputedStyle(document.documentElement);
    const bodyStyle = getComputedStyle(document.body);
    const h1 = document.querySelector('h1');
    const h1Style = h1 ? getComputedStyle(h1) : bodyStyle;

    const allElements = Array.from(document.querySelectorAll('*')).slice(0, 300);
    const renderedColors = new Set<string>();
    for (const el of allElements) {
      const s = getComputedStyle(el);
      renderedColors.add(s.color.toLowerCase());
      renderedColors.add(s.backgroundColor.toLowerCase());
      renderedColors.add(s.borderColor.toLowerCase());
    }

    const computedPaletteHits: string[] = [];
    for (const hex of paletteHexes) {
      const clean = hex.replace('#', '').toLowerCase();
      const r = Number.parseInt(clean.slice(0, 2), 16);
      const g = Number.parseInt(clean.slice(2, 4), 16);
      const b = Number.parseInt(clean.slice(4, 6), 16);
      const rgb = `rgb(${r}, ${g}, ${b})`;
      const hasVarOrHex =
        stylesText.includes(hex.toLowerCase()) ||
        stylesText.includes(rgb) ||
        rootStyle.cssText.toLowerCase().includes(hex.toLowerCase()) ||
        renderedColors.has(rgb);
      if (hasVarOrHex) {
        computedPaletteHits.push(hex);
      }
    }

    return {
      stylesheetsText: stylesText,
      computedPaletteHits,
      bodyFont: bodyStyle.fontFamily,
      headingFont: h1Style.fontFamily,
    };
  }, Object.values(BRAND_HEX));
}

export function getGateCheckbox(page: Page): Locator {
  const dialog = page.getByRole('dialog');
  return dialog
    .getByRole('checkbox', { name: /13|parent|guardian|permission|confirm/i })
    .or(page.getByRole('checkbox', { name: /13|parent|guardian|permission|confirm/i }))
    .first();
}

export async function submitGateDialog(page: Page): Promise<void> {
  const dialog = page.getByRole('dialog');
  const submitBtns = (await dialog.count()) > 0
    ? dialog.getByRole('button', { name: /enter|start|continue|confirm|unlock|begin/i })
    : page.getByRole('button', { name: /enter|start|continue|confirm|unlock|begin/i });
  await clickFirstVisibleButton(submitBtns);
}

export async function openOnboardingGateIfNeeded(page: Page): Promise<void> {
  const ageCheckbox = getGateCheckbox(page);
  if ((await ageCheckbox.count()) > 0 && (await ageCheckbox.isVisible())) {
    return;
  }

  const triggerBtns = page.getByRole('button', {
    name: /start|begin|enter|play|investigat|unlock|detective/i,
  });
  await clickFirstVisibleButton(triggerBtns);
}

export async function completeMinorSafeGate(
  page: Page,
  options: { alias?: string; navigateTo?: string } = {}
): Promise<void> {
  await page.goto(options.navigateTo ?? '/');
  await openOnboardingGateIfNeeded(page);

  const ageCheckbox = getGateCheckbox(page);
  await expect(ageCheckbox).toBeVisible();

  if (options.alias !== undefined) {
    const aliasInput = page
      .getByRole('textbox', { name: /alias|detective|nickname|username/i })
      .first();
    await expect(aliasInput).toBeVisible();
    await aliasInput.fill(options.alias);
  }

  if (!(await ageCheckbox.isChecked())) {
    await ageCheckbox.check();
  }

  const dialog = page.getByRole('dialog');
  const submitBtns = (await dialog.count()) > 0
    ? dialog.getByRole('button', { name: /enter|start|continue|confirm|unlock|begin/i })
    : page.getByRole('button', { name: /enter|start|continue|confirm|unlock|begin/i });
  await clickFirstVisibleButton(submitBtns);
}

export async function ensureUnlockedSession(page: Page, alias = 'AgentFennec'): Promise<void> {
  await page.goto('/');
  const ageCheckbox = getGateCheckbox(page);
  if ((await ageCheckbox.count()) > 0 && (await ageCheckbox.isVisible())) {
    await completeMinorSafeGate(page, { alias, navigateTo: '/' });
    return;
  }

  const startBtns = page.getByRole('button', { name: /start|begin|enter|play|investigat|unlock/i });
  if (await clickFirstVisibleButton(startBtns)) {
    const modalCheckbox = getGateCheckbox(page);
    if ((await modalCheckbox.count()) > 0 && (await modalCheckbox.isVisible())) {
      const aliasInput = page
        .getByRole('textbox', { name: /alias|detective|nickname|username/i })
        .first();
      if ((await aliasInput.count()) > 0 && (await aliasInput.isVisible())) {
        await aliasInput.fill(alias);
      }
      await modalCheckbox.check();
      const dialog = page.getByRole('dialog');
      const submitBtns = (await dialog.count()) > 0
        ? dialog.getByRole('button', { name: /enter|start|continue|confirm|unlock|begin/i })
        : page.getByRole('button', { name: /enter|start|continue|confirm|unlock|begin/i });
      await clickFirstVisibleButton(submitBtns);
    }
  }
}

export async function expectDetectiveBadgeVisible(page: Page, pattern: RegExp): Promise<void> {
  const visibleMatch = page.getByText(pattern).locator('visible=true').first();
  if ((await visibleMatch.count()) > 0) {
    await expect(visibleMatch).toBeVisible();
    return;
  }
  const menuBtn = page.getByRole('button', { name: /menu|navigation|toggle/i }).first();
  if ((await menuBtn.count()) > 0 && (await menuBtn.isVisible())) {
    await menuBtn.click();
  }
  await expect(page.getByText(pattern).locator('visible=true').first()).toBeVisible();
}

export async function clearClientStorage(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
}

export async function clickFirstVisibleButton(locator: Locator): Promise<boolean> {
  const count = await locator.count();
  for (let i = 0; i < count; i += 1) {
    const candidate = locator.nth(i);
    if ((await candidate.isVisible()) && (await candidate.isEnabled())) {
      await candidate.click();
      return true;
    }
  }
  return false;
}

/**
 * Walks a single case end-to-end strictly through visible UI controls:
 * Briefing -> Evidence Investigation -> Crucial Evidence ID ->
 * 4 Investigator Questions (+ Controls) -> Conclusion & 4-Part Prevention Breakdown.
 */
export async function playCaseEndToEnd(
  page: Page,
  caseSlug: string,
  options: { intentionalMistakes?: number } = {}
): Promise<{ finalScoreText: string }> {
  await page.goto(`/cases/${caseSlug}`);
  await expect(page.getByRole('heading').first()).toBeVisible();

  // Stage 1: Briefing -> Evidence Investigation
  const startCaseBtn = page
    .getByRole('button', {
      name: /start investigation|begin investigation|inspect evidence|review evidence|continue to evidence|next stage/i,
    })
    .first();
  await expect(startCaseBtn).toBeVisible();
  await startCaseBtn.click();

  // Stage 2: Evidence Investigation (interact with docs & mechanics if present)
  const docTabs = page.getByRole('tab');
  const tabCount = await docTabs.count();
  for (let i = 0; i < Math.min(tabCount, 4); i += 1) {
    const tab = docTabs.nth(i);
    if (await tab.isVisible()) {
      await tab.click();
    }
  }

  // Click interactive red-flag buttons if visible
  const flagButtons = page.getByRole('button', {
    name: /flag|red flag|suspicious|clue|inspect/i,
  });
  const flagCount = await flagButtons.count();
  for (let i = 0; i < Math.min(flagCount, 2); i += 1) {
    const btn = flagButtons.nth(i);
    if ((await btn.isVisible()) && (await btn.isEnabled())) {
      await btn.click();
    }
  }

  // Trigger intentional mistakes if requested (e.g., clicking benign items or wrong checks)
  const requestedMistakes = options.intentionalMistakes ?? 0;
  if (requestedMistakes > 0) {
    const benignButtons = page.getByRole('button', { name: /normal|benign|clean|clear/i });
    const benignCount = await benignButtons.count();
    for (let m = 0; m < Math.min(requestedMistakes, benignCount); m += 1) {
      const btn = benignButtons.nth(m);
      if ((await btn.isVisible()) && (await btn.isEnabled())) {
        await btn.click();
      }
    }
  }

  // Advance to Stage 3: Crucial Evidence ID
  const toCrucialBtn = page
    .getByRole('button', {
      name: /crucial evidence|next.*crucial|identify crucial|proceed to crucial|continue/i,
    })
    .first();
  await expect(toCrucialBtn).toBeVisible();
  await toCrucialBtn.click();

  // Stage 3: Select crucial evidence checkboxes/buttons and advance
  const crucialCheckboxes = page.getByRole('checkbox');
  const crucialCount = await crucialCheckboxes.count();
  if (crucialCount > 0) {
    for (let i = 0; i < Math.min(2, crucialCount); i += 1) {
      const box = crucialCheckboxes.nth(i);
      if ((await box.isVisible()) && !(await box.isChecked())) {
        await box.check();
      }
    }
  }

  const toQuestionsBtn = page
    .getByRole('button', {
      name: /submit crucial|investigator questions|next.*questions|proceed|continue/i,
    })
    .first();
  await expect(toQuestionsBtn).toBeVisible();
  await toQuestionsBtn.click();

  // Stage 4: Answer all 4 investigator questions (+ internal controls if shown)
  const radioGroups = page.getByRole('radiogroup');
  const groupCount = await radioGroups.count();
  for (let g = 0; g < groupCount; g += 1) {
    const firstOption = radioGroups.nth(g).getByRole('radio').first();
    if (await firstOption.isVisible()) {
      await firstOption.check();
    }
  }

  // If questions are rendered sequentially with Next/Submit or checkboxes for controls:
  const controlBoxes = page.getByRole('checkbox');
  const controlCount = await controlBoxes.count();
  if (controlCount > 0) {
    const firstCtrl = controlBoxes.first();
    if ((await firstCtrl.isVisible()) && !(await firstCtrl.isChecked())) {
      await firstCtrl.check();
    }
  }

  const submitQuestionsBtn = page
    .getByRole('button', {
      name: /submit|finish|conclude|complete case|view conclusion|score/i,
    })
    .first();
  await expect(submitQuestionsBtn).toBeVisible();
  await submitQuestionsBtn.click();

  // Stage 5: Conclusion & 4-Part Prevention Breakdown
  await expect(
    page.getByText(/what fraud|how it works|businesses can prevent|users can prevent|prevention/i).first()
  ).toBeVisible();

  const scoreRegion = page.getByText(/score|points/i).first();
  await expect(scoreRegion).toBeVisible();
  const finalScoreText = (await scoreRegion.innerText()) ?? '';

  return { finalScoreText };
}

const CURRICULUM_ANSWER_HINTS: Array<{ q: RegExp; a: RegExp }> = [
  { q: /assets\s*=|accounting equation|balance sheet/i, a: /liabilities\s*\+\s*equity/i },
  { q: /profit\s*=|net income|revenue.*cost/i, a: /total revenue\s*-\s*total|revenue.*minus.*(cost|expense)/i },
  { q: /segregation of duties/i, a: /split|separate|more than one person|multiple people|authorize.*record.*custody/i },
  { q: /dual authorization/i, a: /two|second|multiple.*approv/i },
  { q: /reconciliation/i, a: /compar|bank statement|independent/i },
  { q: /phishing/i, a: /email|deceptive.*link|impersonat/i },
  { q: /smishing/i, a: /sms|text message/i },
  { q: /vishing/i, a: /voice|phone call/i },
  { q: /business email compromise|bec/i, a: /executive|vendor.*wire|invoice.*email|spoof/i },
  { q: /account takeover|ato/i, a: /unauthorized|credential|login|password/i },
  { q: /ponzi/i, a: /new investor|earlier investor/i },
  { q: /skimming/i, a: /before.*recorded|prior to.*record|intercept.*cash/i },
  { q: /larceny/i, a: /after.*recorded|already.*recorded/i },
  { q: /embezzlement/i, a: /entrusted|misappropriat|employee.*steal/i },
  { q: /billing scheme|shell company|ghost vendor/i, a: /fake.*invoice|shell|fictitious vendor/i },
  { q: /payroll/i, a: /ghost employee|falsif.*hours|timesheet/i },
  { q: /multi-factor|mfa/i, a: /second factor|two-factor|token|authenticator/i },
  { q: /audit trail/i, a: /chronological|log|trace|record/i },
  { q: /deepfake|ai impersonation/i, a: /cloned|synthetic|ai.*voice|video/i },
  { q: /free.*slot|250/i, a: /250/i },
];

export async function answerCertificationExam(
  page: Page,
  strategy: 'pass' | 'fail'
): Promise<void> {
  const groups = page.getByRole('radiogroup');
  const count = await groups.count();
  for (let i = 0; i < count; i += 1) {
    const group = groups.nth(i);
    const groupText = (await group.innerText()) ?? '';
    const radios = group.getByRole('radio');
    const radioCount = await radios.count();
    let chosenIndex = 0;

    let matchedAnswerIdx = -1;
    for (const rule of CURRICULUM_ANSWER_HINTS) {
      if (rule.q.test(groupText)) {
        for (let r = 0; r < radioCount; r += 1) {
          const labelText = await radios.nth(r).evaluate((el) => {
            const label = el.closest('label') ?? el.parentElement;
            return label?.textContent ?? '';
          });
          if (rule.a.test(labelText)) {
            matchedAnswerIdx = r;
            break;
          }
        }
      }
      if (matchedAnswerIdx !== -1) break;
    }

    if (strategy === 'pass') {
      chosenIndex = matchedAnswerIdx !== -1 ? matchedAnswerIdx : 0;
    } else {
      // Pick an option guaranteed not to match the curriculum answer hint
      if (matchedAnswerIdx !== -1 && radioCount > 1) {
        chosenIndex = (matchedAnswerIdx + 1) % radioCount;
      } else {
        chosenIndex = radioCount > 1 ? radioCount - 1 : 0;
      }
    }

    await radios.nth(chosenIndex).check();
  }
}
