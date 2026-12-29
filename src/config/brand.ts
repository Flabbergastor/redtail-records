export const BRAND_NAME = 'Redtail Records';
export const BRAND_TAGLINE = 'Outsmarting cyber scams, one clue at a time.';
export const MASCOT_NAME = 'Finnick the Fennec Fox';
export const LOGO_PATH = '/brand/redtail-logo.jpg';
export const LOGO_ALT = 'Redtail Records mascot Finnick the Fennec Fox emblem';

export const BRAND_COLORS = {
  primaryBurntOrange: '#CF5F32',
  secondaryDeepRust: '#A23A2A',
  surfaceWarmCream: '#F5E8D2',
  highlightWarmCoral: '#E77F50',
  inkDeepCharcoal: '#282D2C',
  surfacePaper: '#FFFDF9',
  surfaceSlate: '#343A39',
  semanticVerified: '#2E6F40',
} as const;

export const AGE_CONFIRMATION_STATEMENT =
  'I confirm that I am at least 13 years old. (Students under 13 should not create an independent account and should only participate through an educator- or parent-administered classroom setup.)';

export const AGE_CONFIRMATION_CHECKBOX_LABEL = 'I confirm.';

export const LEGAL_DISCLAIMERS = {
  educationalNotice:
    'Redtail Records is an interactive educational simulation built for students aged 13 and older (high school, college, and educator-supervised classrooms) to learn financial literacy and cyber-scam defense.',
  fictionalDataNotice:
    '100% Fictional Data: All detective cases, money amounts, victims, suspects, bank names, business/corporation names, email addresses, IP addresses, and card or account numbers are completely fake.',
  coincidentalNameNotice:
    'Any victim, employee, or organization name appearing in a case that matches a real person or user name is purely coincidental.',
  accountPrivacyNotice:
    'Account Privacy & Data Minimization: Creating an account requires your full name (for certificates), username, email address, and password. We never ask for your phone number, street address, Social Security number, or real banking information.',
} as const;
