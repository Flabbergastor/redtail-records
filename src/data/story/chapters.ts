export interface StoryChapter {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  finnickBrief: string;
  caseIds: string[];
  requiredPreviousCleared: number;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'chapter-1',
    chapterNumber: 1,
    title: 'Chapter 1: The Campus Phishing Ring',
    subtitle: 'Protect student bank accounts from lookalike alerts & fake checks.',
    finnickBrief:
      'Freshmen across Oakridge University are getting hit by spoofed texts, $1 card tests, and fake remote job checks. Follow the digital bait back to its source.',
    caseIds: ['case-01', 'case-02', 'case-03', 'case-04'],
    requiredPreviousCleared: 0,
  },
  {
    id: 'chapter-2',
    chapterNumber: 2,
    title: 'Chapter 2: The Phantom Ledger',
    subtitle: 'Uncover inside shell invoices, ghost payrolls, and stolen cash.',
    finnickBrief:
      'The stolen campus money leads to a cluster of crooked office vendors and falsified books. Interview the suspects and match receipts against delivery docks.',
    caseIds: ['case-06', 'case-07', 'case-08', 'case-09', 'case-10'],
    requiredPreviousCleared: 2,
  },
  {
    id: 'chapter-3',
    chapterNumber: 3,
    title: 'Chapter 3: The Syndicate Mastermind',
    subtitle: 'Dismantle Ponzi funds, AI deepfakes, and executive wire scams.',
    finnickBrief:
      'At the top sits Adrian Blackwood’s multi-pillar syndicate—faking investor yields, cloning CFO voices, and laundering shell transfers through proxy IPs.',
    caseIds: ['case-11', 'case-12', 'case-14', 'case-15', 'case-18'],
    requiredPreviousCleared: 5,
  },
  {
    id: 'chapter-4',
    chapterNumber: 4,
    title: 'Chapter 4: The Valuation & Shell Syndicate',
    subtitle: 'Audit inflated M&A multiples, escrow hijacks, and year-end layering.',
    finnickBrief:
      'Now the trail widens into corporate M&A decks and global shell networks—from inflated 2.4x HealthTech valuations and fake EBITDA add-backs to hijacked home closings and $600K round-trip transfers.',
    caseIds: ['case-30', 'case-40', 'case-41', 'case-42', 'case-45', 'case-50'],
    requiredPreviousCleared: 8,
  },
];
