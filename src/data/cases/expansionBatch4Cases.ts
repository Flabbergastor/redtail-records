import type { CaseDefinition } from '@/types';

export const EXPANSION_BATCH_4_CASES: CaseDefinition[] = [
  {
    id: 'case-43',
    caseNumber: 43,
    slug: 'case-43',
    title: 'Case #43: The Pre-Approval Biotech Insider Leak',
    difficulty: 3,
    fraudPillar: 'investment',
    fraudSubTypes: ['Insider Trading', 'Material Non-Public Information Leak'],
    cyberVectors: ['ai_impersonation'],
    targetTimeSec: 480,
    basePoints: 720,
    briefing: {
      hook: 'Forty-eight hours before Pacific Biotech Holdings announced surprise FDA Phase-3 approval, a relative of the lead clinical biostatistician bought $85,000 in short-dated out-of-the-money call options—backed by an AI-cloned analyst voice memo meant to fake a public research tip.',
      victimOrOrgName: 'Pacific Biotech Holdings (Fictional)',
      roleContext: 'Senior Forensic Investigator — Market Surveillance & Insider Desk',
      objective:
        'Cross-reference the encrypted chat logs, options brokerage ledger, and HR clearance file to prove insider tipping and separate the AI-cloned cover story from the real leak.',
      finnickTip:
        'Short-dated out-of-the-money options expiring the same week as an unannounced FDA decision are a classic statistical fingerprint of insider trading.',
    },
    documents: [
      {
        id: 'c43-doc-1',
        caseId: 'case-43',
        docType: 'communication',
        title: 'Encrypted Chat Export & Synthetic Analyst Voice Cover',
        issuedDate: '2026-11-02',
        issuer: 'Pacific Biotech Forensics Mirror (Fictional)',
        summary:
          'Captures lead biostatistician Dr. Marcus Chen leaking unblinded Phase-3 trial p-values to his cousin Derek Chen, plus an AI-cloned analyst audio clip staged as an alibi.',
        isCrucial: true,
        crossRefIds: ['c43-doc-2', 'c43-doc-3'],
        vocabTermIds: ['insider_trading', 'audit_trail', 'internal_controls'],
        redFlags: [
          {
            id: 'c43-flag-1',
            label: 'Unblinded Phase-3 FDA approval metrics leaked 48 hours pre-release',
            explanation:
              'Sharing unblinded clinical endpoint pass rates before public disclosure is illegal tipping of material non-public information (MNPI).',
            severity: 'high',
            points: 35,
            fieldRef: 'bodySegments[1]',
          },
          {
            id: 'c43-flag-2',
            label: 'AI-cloned Wall Street analyst voice note fabricated as a cover alibi',
            explanation:
              'Synthetic voice audio of a public biotech analyst was attached to falsely claim the options bet relied on public commentary rather than the private leak.',
            severity: 'high',
            points: 30,
            fieldRef: 'bodySegments[3]',
          },
        ],
        payload: {
          channel: 'Chat',
          fromDisplay: 'Dr. Marcus Chen (Fictional)',
          fromAddressOrNumber: 'mchen.signal@pacificbiotech.example',
          toAddressOrNumber: 'dchen.private@fastmail.example',
          timestamp: '2026-11-02 21:14 EST',
          subject: 'Ephemeral Thread: PBIOT-304 Trial Readout',
          bodySegments: [
            { text: 'Keep this off corporate Slack and delete after reading. ' },
            {
              text: 'Unblinded PBIOT-304 primary endpoint hit p < 0.001 and FDA fast-track sign-off drops Thursday at 08:00 AM. ',
              redFlagId: 'c43-flag-1',
            },
            { text: 'Load Friday $45 calls tomorrow morning before the halt. ' },
            {
              text: 'Play the attached AI-cloned analyst voice clip on your broker call if compliance ever asks why you bought.',
              redFlagId: 'c43-flag-2',
            },
          ],
          attachmentNames: ['analyst_voice_clone_alibi.wav'],
        },
      },
      {
        id: 'c43-doc-2',
        caseId: 'case-43',
        docType: 'transaction_history',
        title: 'Options Brokerage Trade Ledger — Derek Chen',
        issuedDate: '2026-11-05',
        issuer: 'ClearStream Retail Brokerage (Fictional)',
        summary:
          'Shows an $85,000 overnight funding deposit and immediate purchase of short-dated out-of-the-money PBIOT call options 46 hours before the FDA press release.',
        isCrucial: true,
        crossRefIds: ['c43-doc-1'],
        vocabTermIds: ['insider_trading', 'transaction', 'audit_trail'],
        redFlags: [
          {
            id: 'c43-flag-3',
            label: '$85,000 concentrated in 3-day out-of-the-money call options',
            explanation:
              'Account had never traded biotech options before; buying $85,000 of 3-day OTM calls right after the chat leak shows pre-announcement certainty.',
            severity: 'high',
            points: 35,
            fieldRef: 'rows[1]',
          },
        ],
        payload: {
          accountId: 'CS-OPT-43910',
          ledgerName: 'Derek Chen (Fictional) — Margin & Options Ledger',
          currency: 'USD',
          rows: [
            {
              id: 'c43-tx-1',
              timestamp: '2026-11-03 08:42 EST',
              merchantOrParty: 'Derek Chen Personal Checking -> ClearStream',
              channel: 'Wire',
              amount: 85000,
              status: 'Cleared',
              referenceCode: 'WIR-4301-IN',
            },
            {
              id: 'c43-tx-2',
              timestamp: '2026-11-03 09:35 EST',
              merchantOrParty: 'BUY 850x PBIOT Nov-06 $45 Call @ $1.00 (Spot $31.20)',
              channel: 'Portal',
              amount: 85000,
              status: 'Flagged',
              referenceCode: 'OPT-4302-CALL',
              flagId: 'c43-flag-3',
            },
            {
              id: 'c43-tx-3',
              timestamp: '2026-11-05 09:40 EST',
              merchantOrParty: 'SELL 850x PBIOT Nov-06 $45 Call @ $14.20 (Post-FDA)',
              channel: 'Portal',
              amount: 1207000,
              status: 'Flagged',
              referenceCode: 'OPT-4309-EXIT',
            },
          ],
        },
      },
      {
        id: 'c43-doc-3',
        caseId: 'case-43',
        docType: 'employee_record',
        title: 'Employee NDA & MNPI Clearance File — Dr. Marcus Chen',
        issuedDate: '2026-11-05',
        issuer: 'Pacific Biotech Holdings HR & Legal (Fictional)',
        summary:
          'Confirms Dr. Marcus Chen held Level-4 Unblinded Biostatistics access and signed a strict trading & tipping blackout acknowledgment.',
        isCrucial: false,
        crossRefIds: ['c43-doc-1'],
        vocabTermIds: ['insider_trading', 'internal_controls'],
        redFlags: [],
        payload: {
          employeeId: 'EMP-PB-0419',
          fullName: 'Dr. Marcus Chen (Fictional)',
          title: 'Director of Clinical Biostatistics',
          department: 'Biometrics & FDA Submissions',
          hireDate: '2022-04-11',
          employmentStatus: 'Active',
          managerName: 'Dr. Hannah Alvarez (Fictional VP Clinical)',
          workEmail: 'm.chen@pacificbiotech.example',
          bankAccountLast4: '8821',
          clearanceLevel: 'Level-4 MNPI Unblinded Phase-3 Readout (Blackout Active)',
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c43-doc-1',
      docBId: 'c43-doc-2',
      prompt:
        'Cross-reference the encrypted chat timestamp and option strike instructions against Derek Chen’s ClearStream options ledger.',
      mismatchField: 'Timing & strike match between private MNPI leak and $85,000 call sweep vs. fake public-research alibi',
      explanation:
        'The Nov 2 21:14 chat specifically named the Nov 6 $45 calls and Thursday 08:00 AM FDA release—matching the $85,000 purchase at 09:35 AM the very next morning.',
      mismatchOptions: [
        {
          id: 'c43-opt-1',
          label: 'Nov 2 MNPI leak naming Friday $45 calls precedes Nov 3 $85,000 call purchase despite staged AI voice alibi',
        },
        {
          id: 'c43-opt-2',
          label: 'Brokerage account currency listed in USD instead of EUR',
        },
        {
          id: 'c43-opt-3',
          label: 'Employee hire date in 2022 precedes the 2026 FDA filing',
        },
      ],
      correctMismatchOptionId: 'c43-opt-1',
    },
    timelineEvents: [
      {
        id: 'c43-tl-1',
        timestampIso: '2026-11-02T21:14:00Z',
        displayTime: 'Nov 2, 9:14 PM',
        label: 'Dr. Marcus Chen leaks unblinded Phase-3 FDA approval data and AI voice cover clip',
        sourceDocId: 'c43-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c43-tl-2',
        timestampIso: '2026-11-03T09:35:00Z',
        displayTime: 'Nov 3, 9:35 AM',
        label: 'Derek Chen wires $85,000 and buys 850 short-dated $45 OTM call options',
        sourceDocId: 'c43-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c43-tl-3',
        timestampIso: '2026-11-05T09:40:00Z',
        displayTime: 'Nov 5, 9:40 AM',
        label: 'FDA approval triggers stock surge; options exited for $1,207,000 gross',
        sourceDocId: 'c43-doc-2',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c43-ip-1',
        timestamp: '2026-11-02 20:50 EST',
        usernameOrAccount: 'm.chen@pacificbiotech.example',
        ipAddress: '10.42.18.9',
        claimedLocation: 'San Diego Lab Campus',
        deviceSummary: 'Corporate Biometrics Workstation',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Authorized access to unblinded Phase-3 readout folder during blackout.',
      },
      {
        id: 'c43-ip-2',
        timestamp: '2026-11-02 21:10 EST',
        usernameOrAccount: 'm.chen_personal_bridge',
        ipAddress: '198.51.100.74',
        claimedLocation: 'Residential Fiber — La Jolla',
        deviceSummary: 'Personal Mobile + AI Voice Synthesis App',
        status: 'MFA Bypassed',
        isMalicious: true,
        threatIntelNote: 'Generated synthetic analyst voice clip and transmitted MNPI via off-channel chat.',
      },
    ],
    crucialEvidenceIds: ['c43-doc-1', 'c43-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Pacific Biotech suffered a ransomware outage that delayed the FDA filing.',
          },
          {
            id: 'b',
            text: 'A clinical biostatistician leaked confidential Phase-3 FDA approval results to a relative who bought $85,000 in short-dated out-of-the-money calls 48 hours early.',
          },
          {
            id: 'c',
            text: 'A Wall Street analyst publicly upgraded Pacific Biotech two days before trial completion.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'The encrypted chat and brokerage ledger prove Dr. Marcus Chen tipped his relative Derek Chen ahead of the public FDA announcement.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'The insider bypassed corporate communication monitoring via ephemeral chat and staged an AI-cloned analyst voice memo to disguise the trade rationale.',
          },
          {
            id: 'b',
            text: 'The brokerage accidentally executed an old limit order from 2024.',
          },
          {
            id: 'c',
            text: 'Hackers guessed the FDA press release URL by brute force.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Off-channel messaging evaded company Slack surveillance while synthetic voice audio was prepared as a false compliance excuse.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'Only the employee hire date from 2022.',
          },
          {
            id: 'b',
            text: 'The FDA press release font formatting.',
          },
          {
            id: 'c',
            text: 'The Nov 2 encrypted chat naming the exact $45 Friday calls paired with Derek Chen’s $85,000 purchase the next morning.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Matching the exact strike, expiration, timing, and unblinded p-value data directly ties the trade to the leak.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'Dr. Marcus Chen (tipper) and his relative Derek Chen (trader) using off-channel chat and an AI-cloned voice alibi.',
          },
          {
            id: 'b',
            text: 'ClearStream Retail Brokerage compliance officers.',
          },
          {
            id: 'c',
            text: 'Dr. Hannah Alvarez, VP Clinical.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Dr. Marcus Chen had Level-4 MNPI access and tipped Derek Chen, who executed the $85,000 options sweep.',
      },
    ],
    recommendedControlIds: ['access_restrictions', 'regular_audits', 'separation_of_duties'],
    postCaseBreakdown: {
      whatOccurred:
        'Illegal insider tipping and options trading on confidential Phase-3 FDA approval results, netting over $1.12M in illicit gains.',
      howItWorks:
        'An insider with pre-release clinical data leaks timing and strike targets over encrypted chat to a relative, then stages AI-cloned analyst commentary to mimic independent research.',
      businessPrevention:
        'Enforce strict MNPI data segmentation, DLP monitoring on unblinded trial folders, mandatory blackout trade pre-clearance for employees and household/related parties, and routine pre-announcement options surveillance.',
      onlineUserPrevention:
        'Never trade on confidential tips from insiders regardless of how they are packaged, and verify any supposed analyst voice clips directly through official brokerage research portals.',
    },
  },
  {
    id: 'case-44',
    caseNumber: 44,
    slug: 'case-44',
    title: 'Case #44: Quarter-End Channel-Stuffing Side Letters',
    difficulty: 3,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Channel Stuffing', 'Premature Revenue Recognition'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 495,
    basePoints: 740,
    briefing: {
      hook: 'Lumina Smart Appliances hit its Q4 revenue target on December 29 thanks to a $310,000 distributor shipment—yet the pallets never left an overflow holding dock and an undisclosed side letter promised 100% refunds in January.',
      victimOrOrgName: 'Lumina Smart Appliances (Fictional)',
      roleContext: 'Senior Revenue & Forensic Accounting Auditor',
      objective:
        'Audit the Q4 Balance Sheet, freight dock log, and sales director email side-letter to prove channel stuffing and compute the $310,000 accounting equation discrepancy.',
      finnickTip:
        'Booking reversible shipments as permanent Accounts Receivable without recording the matching refund liability leaves Assets out of balance with Liabilities + Equity!',
    },
    documents: [
      {
        id: 'c44-doc-1',
        caseId: 'case-44',
        docType: 'financial_statement',
        title: 'Lumina Q4 Draft Balance Sheet & Receivable Schedule',
        issuedDate: '2026-12-31',
        issuer: 'Lumina Smart Appliances Controller Desk (Fictional)',
        summary:
          'Reports $1,150,000 in Total Assets (including $310,000 booked Dec 29 distributor receivables) against $490,000 Liabilities and $350,000 Equity—out of balance by $310,000.',
        isCrucial: true,
        crossRefIds: ['c44-doc-2', 'c44-doc-3'],
        vocabTermIds: ['channel_stuffing', 'accounts_receivable', 'balance_sheet', 'assets'],
        redFlags: [
          {
            id: 'c44-flag-1',
            label: '$310,000 Dec 29 distributor receivable booked without return-refund liability',
            explanation:
              'Recognizing $310,000 in Q4 Accounts Receivable despite an unconditional January return guarantee inflates Assets while omitting the matching refund liability.',
            severity: 'high',
            points: 35,
            fieldRef: 'lineItems[1]',
          },
        ],
        payload: {
          statementType: 'Balance Sheet',
          entityName: 'Lumina Smart Appliances (Fictional)',
          periodLabel: 'As of December 31, 2026',
          lineItems: [
            { label: 'Cash, Inventory & Verified Receivables', category: 'Asset', amount: 840000 },
            {
              label: 'Dec 29 Apex Distributors Receivable (Side-Letter Stuffed)',
              category: 'Asset',
              amount: 310000,
              note: 'Booked Dec 29; unconditional return guarantee omitted',
              flagId: 'c44-flag-1',
            },
            { label: 'Reported Accounts Payable & Accrued Debt', category: 'Liability', amount: 490000 },
            { label: 'Verified Stockholders Equity (Excl. Unadjusted Stuffing)', category: 'Equity', amount: 350000 },
          ],
          totals: {
            assets: 1150000,
            liabilities: 490000,
            equity: 350000,
          },
        },
      },
      {
        id: 'c44-doc-2',
        caseId: 'case-44',
        docType: 'delivery_record',
        title: 'Year-End Freight & Overflow Staging Dock Log',
        issuedDate: '2026-12-29',
        issuer: 'Lumina Midwest Warehouse (Fictional)',
        summary:
          'Shows 620 smart-oven units ($310,000) moved only to a third-party hold bay marked "Do not unpack — pending January return authorization."',
        isCrucial: false,
        crossRefIds: ['c44-doc-1', 'c44-doc-3'],
        vocabTermIds: ['channel_stuffing', 'audit_trail'],
        redFlags: [
          {
            id: 'c44-flag-2',
            label: 'Shipped units staged in Hold-Only Overflow Bay pending Jan return',
            explanation:
              'Goods never entered the distributor’s retail inventory and were flagged for January return pickup before quarter-end.',
            severity: 'medium',
            points: 25,
            fieldRef: 'itemsDelivered[0]',
          },
        ],
        payload: {
          deliveryId: 'DEL-Q4-8829',
          poNumber: 'PO-APEX-1229',
          carrier: 'Midwest Hold & Drayage (Fictional)',
          shippedDate: '2026-12-29',
          receivedDate: '2026-12-29',
          receivedBy: 'Overflow Staging Clerk (Bay 4)',
          warehouseLocation: 'Hold-Only Overflow Bay 4 — Columbus Hub',
          itemsDelivered: [
            {
              description: 'Lumina ProChef Smart Oven (620 units @ $500)',
              qtyOrdered: 620,
              qtyReceived: 620,
              conditionNote: 'Sealed shrink-wrap; DO NOT UNPACK — pending Jan 6 return authorization',
              flagId: 'c44-flag-2',
            },
          ],
        },
      },
      {
        id: 'c44-doc-3',
        caseId: 'case-44',
        docType: 'communication',
        title: 'Secret Distributor Side-Letter Email',
        issuedDate: '2026-12-28',
        issuer: 'Lumina Regional Sales Office (Fictional)',
        summary:
          'Email from Regional Sales Director Victor Halstead guaranteeing Apex Distributors 100% unconditional full-refund returns on Jan 6 if they accept the Dec 29 invoice.',
        isCrucial: true,
        crossRefIds: ['c44-doc-1', 'c44-doc-2'],
        vocabTermIds: ['channel_stuffing', 'revenue', 'internal_controls'],
        redFlags: [
          {
            id: 'c44-flag-3',
            label: 'Secret side letter grants unconditional January full-refund right',
            explanation:
              'Under accrual revenue rules, a sale with an undisclosed unconditional right of return cannot be recognized as permanent Q4 revenue.',
            severity: 'high',
            points: 35,
            fieldRef: 'bodySegments[1]',
          },
        ],
        payload: {
          channel: 'Email',
          fromDisplay: 'Victor Halstead (Fictional Regional Sales Director)',
          fromAddressOrNumber: 'v.halstead@luminasmart.example',
          toAddressOrNumber: 'buying@apexdistributors.example',
          timestamp: '2026-12-28 16:40 EST',
          subject: 'Private Addendum — Dec 29 Q4 Volume Agreement (Do Not Copy Finance)',
          bodySegments: [
            { text: 'Thanks for helping us close our Q4 regional bonus threshold. ' },
            {
              text: 'Per this private side letter, Apex owes zero cash and holds an unconditional 100% full-refund return right starting January 6 on the $310,000 Dec 29 shipment. ',
              redFlagId: 'c44-flag-3',
            },
            { text: 'Keep the pallets shrink-wrapped in Bay 4 and we will issue a full credit memo next week.' },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c44-doc-1',
      docBId: 'c44-doc-3',
      prompt:
        'Cross-reference the Q4 Balance Sheet’s $310,000 permanent receivable against the Dec 28 Sales Director email.',
      mismatchField: 'Permanent Q4 receivable booking vs. secret unconditional January return guarantee',
      explanation:
        'Finance recorded $310,000 as a permanent Q4 receivable while the sales director secretly promised zero cash payment and full January return.',
      mismatchOptions: [
        {
          id: 'c44-opt-1',
          label: 'Q4 Balance Sheet books $310,000 permanent sale while secret side letter guarantees 100% Jan refund',
        },
        {
          id: 'c44-opt-2',
          label: 'Warehouse location is in Columbus rather than Chicago',
        },
      ],
      correctMismatchOptionId: 'c44-opt-1',
    },
    timelineEvents: [
      {
        id: 'c44-tl-1',
        timestampIso: '2026-12-28T16:40:00Z',
        displayTime: 'Dec 28, 4:40 PM',
        label: 'Sales director emails secret side letter promising 100% Jan refund',
        sourceDocId: 'c44-doc-3',
        correctOrderIndex: 0,
      },
      {
        id: 'c44-tl-2',
        timestampIso: '2026-12-29T14:10:00Z',
        displayTime: 'Dec 29, 2:10 PM',
        label: '620 smart ovens ($310,000) moved to Hold-Only Overflow Bay 4',
        sourceDocId: 'c44-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c44-tl-3',
        timestampIso: '2026-12-31T18:00:00Z',
        displayTime: 'Dec 31, 6:00 PM',
        label: 'Q4 Balance Sheet books $310k receivable without refund liability, creating a $310k imbalance',
        sourceDocId: 'c44-doc-1',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c44-ip-1',
        timestamp: '2026-12-28 16:38 EST',
        usernameOrAccount: 'v.halstead@luminasmart.example',
        ipAddress: '172.20.14.55',
        claimedLocation: 'Regional Sales Office',
        deviceSummary: 'Sales Director Laptop',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Sent off-ERP side-letter PDF bypassing Finance contract repository.',
      },
      {
        id: 'c44-ip-2',
        timestamp: '2026-12-31 17:45 EST',
        usernameOrAccount: 'controller_close@luminasmart.example',
        ipAddress: '10.18.4.22',
        claimedLocation: 'HQ Finance Floor',
        deviceSummary: 'ERP Close Terminal',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Booked Dec 29 invoice from ERP without visibility into hidden email addendum.',
      },
    ],
    equationCheck: {
      equationType: 'accounting',
      prompt:
        'Test Lumina’s Q4 Balance Sheet: Assets ($1,150,000) vs Liabilities ($490,000) + Equity ($350,000). Enter the dollar imbalance caused by the stuffed $310,000 receivable.',
      prefill: { assets: 1150000, liabilities: 490000, equity: 350000 },
      expectedDiscrepancy: 310000,
    },
    crucialEvidenceIds: ['c44-doc-1', 'c44-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Lumina’s regional sales director stuffed $310,000 in Dec 29 distributor shipments into Q4 revenue using secret January full-refund side letters.',
          },
          {
            id: 'b',
            text: 'A freight truck broke down and delayed a routine Q1 appliance shipment.',
          },
          {
            id: 'c',
            text: 'Apex Distributors overpaid an invoice by $310,000 due to a bank glitch.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Booking shipments with secret unconditional return guarantees artificially inflates quarter-end revenue and receivables.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'Finance relied solely on warehouse dock receipts while Sales withheld the private email addendum granting zero-risk returns.',
          },
          {
            id: 'b',
            text: 'An external hacker altered ERP tax rates on December 31.',
          },
          {
            id: 'c',
            text: 'The warehouse miscounted 620 ovens as 6,200.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Side-letter agreements kept outside the contract repository prevented Finance from deferring revenue or recording return reserves.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'The shrink-wrap packaging color on the pallets.',
          },
          {
            id: 'b',
            text: 'The Dec 28 side-letter email promising a 100% Jan 6 refund, the Hold-Only Bay 4 dock note, and the $310,000 Balance Sheet imbalance.',
          },
          {
            id: 'c',
            text: 'The controller login at 5:45 PM on December 31 alone.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Together, the side letter, staging dock hold note, and $310,000 accounting discrepancy confirm channel stuffing.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'Lumina’s HQ warehouse dock clerk.',
          },
          {
            id: 'b',
            text: 'External phishing actors spoofing Columbus Hub.',
          },
          {
            id: 'c',
            text: 'Regional Sales Director Victor Halstead (colluding with Apex Distributors to hit Q4 bonus targets).',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Victor Halstead authored the secret side letter specifically to clear his Q4 regional bonus threshold.',
      },
    ],
    recommendedControlIds: ['separation_of_duties', 'accurate_recordkeeping', 'regular_audits'],
    postCaseBreakdown: {
      whatOccurred:
        'Quarter-end channel stuffing of $310,000 in smart appliances disguised as permanent Q4 sales through undisclosed side letters.',
      howItWorks:
        'Sales leaders push excess inventory to distributors right before quarter-end and privately guarantee full refunds in the new year, inflating current-period revenue and receivables.',
      businessPrevention:
        'Require all customer agreements and return rights in a centralized ERP contract portal, require Finance sign-off on quarter-end shipments, and audit early-Q1 credit memos.',
      onlineUserPrevention:
        'Investors and analysts should check spikes in quarter-end Accounts Receivable, Days Sales Outstanding (DSO), and January sales-return reversals before trusting headline revenue beats.',
    },
  },
  {
    id: 'case-45',
    caseNumber: 45,
    slug: 'case-45',
    title: 'Case #45: The Hijacked Home-Closing Escrow Wire',
    difficulty: 3,
    fraudPillar: 'investment',
    fraudSubTypes: ['Real Estate Escrow Fraud', 'Business Email Compromise'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 480,
    basePoints: 750,
    briefing: {
      hook: 'Three hours before Elena and Marcus Vance were set to sign closing papers on their first home, an email claiming to be from their title agent sent "updated escrow wire instructions" for their $145,000 down payment.',
      victimOrOrgName: 'Elena & Marcus Vance (Fictional Homebuyers)',
      roleContext: 'Senior Cyber-Financial Crimes Investigator',
      objective:
        'Inspect the closing email domain, the revised wire sheet, and the verified title company record before the $145,000 down payment vanishes into a mule account.',
      finnickTip:
        'Compare the sender domain character-by-character against the official title company record—attackers love double letters like "tiitle" vs "title"!',
    },
    documents: [
      {
        id: 'c45-doc-1',
        caseId: 'case-45',
        docType: 'communication',
        title: 'Urgent "Updated Escrow Wire" Email — 3 Hours Pre-Closing',
        issuedDate: '2026-10-16',
        issuer: 'Spoofed Title Agent Mailbox (Fictional)',
        summary:
          'Sent from a lookalike domain (harborview-tiitle.example) instructing the Vances to redirect their $145,000 down payment immediately.',
        isCrucial: true,
        crossRefIds: ['c45-doc-2', 'c45-doc-3'],
        vocabTermIds: ['bec', 'escrow', 'phishing'],
        redFlags: [
          {
            id: 'c45-flag-1',
            label: 'Typosquatted sender domain harborview-tiitle.example (double "i")',
            explanation:
              'Official Harborview Title uses harborview-title.example; the attacker registered a lookalike domain with an extra "i" after monitoring the closing thread.',
            severity: 'high',
            points: 35,
            fieldRef: 'fromAddressOrNumber',
          },
          {
            id: 'c45-flag-2',
            label: 'Last-minute wire redirect 3 hours before closing citing "audit freeze"',
            explanation:
              'Artificial urgency and sudden bank-account swaps right before real estate closing are hallmarks of escrow BEC.',
            severity: 'high',
            points: 30,
            fieldRef: 'bodySegments[1]',
          },
        ],
        payload: {
          channel: 'Email',
          fromDisplay: 'Sandra Morales — Harborview Title (Spoofed)',
          fromAddressOrNumber: 'smorales@harborview-tiitle.example',
          toAddressOrNumber: 'elena.marcus.vance@mailhome.example',
          timestamp: '2026-10-16 11:02 EST',
          subject: 'URGENT: Updated Escrow Wire Instructions for 2:00 PM Closing',
          bodySegments: [
            { text: 'Hi Elena & Marcus — we are all set for your 2:00 PM closing today. ' },
            {
              text: 'Due to a routine midday custodian audit freeze, please disregard our earlier escrow bank details and wire your $145,000 down payment immediately using the attached revised wire sheet so closing is not delayed.',
              redFlagId: 'c45-flag-2',
            },
          ],
          attachmentNames: ['Revised_Closing_Wire_145k.pdf'],
          links: [
            {
              displayText: 'https://harborview-title.example/closing-portal',
              actualHref: 'https://harborview-tiitle.example/wire-redirect',
              redFlagId: 'c45-flag-1',
            },
          ],
        },
      },
      {
        id: 'c45-doc-2',
        caseId: 'case-45',
        docType: 'invoice',
        title: 'Revised Closing Settlement Wire Sheet ($145,000)',
        issuedDate: '2026-10-16',
        issuer: 'Spoofed Escrow Settlement Desk (Fictional)',
        summary:
          'Demands $145,000 wire to an unverified routing/account (****-7742) that does not match Harborview Title’s verified escrow trust account.',
        isCrucial: true,
        crossRefIds: ['c45-doc-1', 'c45-doc-3'],
        vocabTermIds: ['escrow', 'bec', 'invoice'],
        redFlags: [
          {
            id: 'c45-flag-3',
            label: 'Diverted bank account ****-7742 and routing 121000358 mismatch verified escrow',
            explanation:
              'Official Harborview escrow funds route exclusively to trust account ****-3190 at First Meridian Escrow Bank.',
            severity: 'high',
            points: 35,
            fieldRef: 'bankAccountMasked',
          },
        ],
        payload: {
          invoiceNumber: 'INV-ESC-4509',
          vendorId: 'VND-ESCROW-FAKE',
          vendorName: 'Harborview Clearing Trust (Redirected)',
          billTo: 'Elena & Marcus Vance (Fictional Homebuyers)',
          issueDate: '2026-10-16',
          dueDate: '2026-10-16',
          paymentTerms: 'Same-Day Wire Before 1:30 PM EST',
          bankRoutingNumber: '121000358 (Attacker Mule Routing)',
          bankAccountMasked: '****-7742',
          lineItems: [
            {
              description: 'Home Purchase Down Payment & Closing Cash to Close',
              qty: 1,
              unitPrice: 145000,
              total: 145000,
              flagId: 'c45-flag-3',
            },
          ],
          subtotal: 145000,
          tax: 0,
          totalAmount: 145000,
        },
      },
      {
        id: 'c45-doc-3',
        caseId: 'case-45',
        docType: 'vendor_record',
        title: 'Verified Title & Escrow Registry — Harborview Title LLC',
        issuedDate: '2026-09-20',
        issuer: 'State Title Association & Lender Onboarding (Fictional)',
        summary:
          'Confirms official domain harborview-title.example, verified escrow trust account ****-3190, and strict no-email-change wire policy.',
        isCrucial: false,
        crossRefIds: ['c45-doc-1', 'c45-doc-2'],
        vocabTermIds: ['escrow', 'vendor', 'internal_controls'],
        redFlags: [],
        payload: {
          vendorId: 'VND-HT-3190',
          legalName: 'Harborview Title & Escrow LLC (Fictional)',
          contactName: 'Sandra Morales (Licensed Closer)',
          contactEmail: 'smorales@harborview-title.example',
          phoneFictional: '555-014-8820',
          addressFictional: '410 Commerce Plaza, Suite 300 (Fictional)',
          taxIdMasked: '**-***4419',
          bankRoutingNumber: '021000021 (Official Escrow Trust)',
          bankAccountMasked: '****-3190',
          onboardedDate: '2020-05-14',
          verifiedBy: 'Lender Closing Compliance Desk',
          riskNotes: 'POLICY: Wire instructions NEVER change by email; call known number 555-014-8820 to verify.',
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c45-doc-2',
      docBId: 'c45-doc-3',
      prompt:
        'Compare the Revised Closing Wire Sheet bank account and sender email against Harborview Title’s verified registry record.',
      mismatchField: 'Escrow account ****-7742 & domain harborview-tiitle.example vs verified ****-3190 & harborview-title.example',
      explanation:
        'Both the sender domain (double "i") and escrow account (****-7742) fail to match Harborview Title’s official registry (****-3190).',
      mismatchOptions: [
        {
          id: 'c45-opt-1',
          label: 'Revised wire sheet routes $145,000 to ****-7742 from harborview-tiitle.example instead of verified ****-3190',
        },
        {
          id: 'c45-opt-2',
          label: 'Closing scheduled at 2:00 PM instead of 10:00 AM',
        },
      ],
      correctMismatchOptionId: 'c45-opt-1',
    },
    timelineEvents: [
      {
        id: 'c45-tl-1',
        timestampIso: '2026-10-16T02:18:00Z',
        displayTime: 'Oct 16, 2:18 AM',
        label: 'Attacker accesses compromised title agent inbox to read closing schedule and set mail rule',
        sourceDocId: 'c45-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c45-tl-2',
        timestampIso: '2026-10-16T11:02:00Z',
        displayTime: 'Oct 16, 11:02 AM',
        label: 'Lookalike domain harborview-tiitle.example emails urgent wire redirect 3 hours before closing',
        sourceDocId: 'c45-doc-1',
        correctOrderIndex: 1,
      },
      {
        id: 'c45-tl-3',
        timestampIso: '2026-10-16T11:25:00Z',
        displayTime: 'Oct 16, 11:25 AM',
        label: 'Vances spot double-"i" domain and verify account ****-3190 by phone before wiring $145,000',
        sourceDocId: 'c45-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c45-ip-1',
        timestamp: '2026-10-16 02:18 EST',
        usernameOrAccount: 'smorales@harborview-title.example',
        ipAddress: '203.0.113.144',
        claimedLocation: 'Unrecognized Overseas VPN',
        deviceSummary: 'IMAP Mail Sync Client',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Compromised title agent mailbox via credential stuffing; read Vance closing packet.',
      },
      {
        id: 'c45-ip-2',
        timestamp: '2026-10-16 09:05 EST',
        usernameOrAccount: 'smorales@harborview-title.example',
        ipAddress: '10.64.22.19',
        claimedLocation: 'Harborview Title Office',
        deviceSummary: 'Closer Workstation',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Legitimate closer morning login unaware of hidden lookalike domain dispatch.',
      },
    ],
    crucialEvidenceIds: ['c45-doc-1', 'c45-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Harborview Title legally switched banks mid-morning because of an audit.',
          },
          {
            id: 'b',
            text: 'An attacker hijacked the closing thread via a lookalike domain to divert a $145,000 home-closing down payment away from the real escrow bank.',
          },
          {
            id: 'c',
            text: 'The mortgage lender canceled the Vance home purchase.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Business email compromise targeted the closing window to redirect the $145,000 escrow wire to a mule account.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'The attacker breached the title agent’s inbox to learn closing timing, then emailed spoofed wire instructions from harborview-tiitle.example.',
          },
          {
            id: 'b',
            text: 'The buyers accidentally mistyped their own bank routing number.',
          },
          {
            id: 'c',
            text: 'A real estate broker altered the paper deed at the county office.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Inbox reconnaissance gave the attacker exact closing details, making the typosquatted email appear authentic.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'The property closing time of 2:00 PM.',
          },
          {
            id: 'b',
            text: 'The tax ID format on the title registry.',
          },
          {
            id: 'c',
            text: 'The lookalike domain harborview-tiitle.example, the mismatched wire account ****-7742 vs verified ****-3190, and the 2:18 AM malicious IMAP login.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'All three artifacts independently prove the wire redirect was spoofed outside Harborview Title.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'External BEC attackers operating from 203.0.113.144 and impersonating closer Sandra Morales.',
          },
          {
            id: 'b',
            text: 'Sandra Morales, Licensed Closer.',
          },
          {
            id: 'c',
            text: 'Elena and Marcus Vance.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'An external BEC actor compromised Sandra Morales’s inbox and registered the lookalike domain.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'payment_approval', 'access_restrictions'],
    postCaseBreakdown: {
      whatOccurred:
        'A $145,000 real estate closing escrow wire hijacking attempt executed via Business Email Compromise three hours before settlement.',
      howItWorks:
        'Fraudsters compromise a title agent or realtor inbox, monitor closing dates, and send urgent "updated wire instructions" from a typosquatted lookalike domain right before funds move.',
      businessPrevention:
        'Enforce phishing-resistant MFA on title agency email, use secure encrypted closing portals instead of PDF attachments, and print standing wire-verification warnings on every contract.',
      onlineUserPrevention:
        'Never trust last-minute wire changes sent by email; always call your title officer using a phone number independently verified at the start of escrow before sending any down payment.',
    },
  },
  {
    id: 'case-46',
    caseNumber: 46,
    slug: 'case-46',
    title: 'Case #46: Altered Payees & Tampered Vendor Checks',
    difficulty: 3,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Check Tampering', 'Bank Reconciliation Manipulation'],
    cyberVectors: ['account_takeover'],
    targetTimeSec: 500,
    basePoints: 760,
    briefing: {
      hook: 'Oakbrook Dental Group’s managing partner signed two routine vendor checks—$1,800 for a dental lab and $1,700 for supplies—yet $23,300 cleared the bank across those two check numbers while the monthly reconciliation looked clean.',
      victimOrOrgName: 'Oakbrook Dental Group (Fictional)',
      roleContext: 'Senior Forensic Bookkeeping Auditor',
      objective:
        'Compare the cleared bank statement against the original vendor invoice and the bookkeeper’s reconciliation ledger to expose $19,800 in check tampering.',
      finnickTip:
        'When the same person who prepares checks also performs the monthly bank reconciliation, they can alter check amounts after signature and bury the difference in "timing holds."',
    },
    documents: [
      {
        id: 'c46-doc-1',
        caseId: 'case-46',
        docType: 'bank_statement',
        title: 'Oakbrook Dental Operating Bank Statement — October',
        issuedDate: '2026-10-31',
        issuer: 'Prairie Commerce Bank (Fictional)',
        summary:
          'Shows Check #4102 clearing for $11,800 (raised by $10,000) and Check #4109 clearing for $11,500 (raised by $9,800), both paid to R. Mercer Consulting—$19,800 diverted.',
        isCrucial: true,
        crossRefIds: ['c46-doc-2', 'c46-doc-3'],
        vocabTermIds: ['check_tampering', 'bank_reconciliation', 'embezzlement'],
        redFlags: [
          {
            id: 'c46-flag-1',
            label: 'Check #4102 cleared for $11,800 to R. Mercer Consulting (+$10,000 altered)',
            explanation:
              'Partner signed Check #4102 for $1,800 to Crestline Dental Lab, but the cleared image shows the payee altered and a "1" prepended to make $11,800.',
            severity: 'high',
            points: 35,
            fieldRef: 'entries[1]',
          },
          {
            id: 'c46-flag-2',
            label: 'Check #4109 cleared for $11,500 to R. Mercer Consulting (+$9,800 altered)',
            explanation:
              'Approved supply payment was $1,700, meaning $9,800 was added to Check #4109—bringing total check-tampering diversion to $19,800 across 2 checks.',
            severity: 'high',
            points: 35,
            fieldRef: 'entries[2]',
          },
        ],
        payload: {
          bankName: 'Prairie Commerce Bank (Fictional)',
          accountHolder: 'Oakbrook Dental Group (Fictional)',
          accountNumberMasked: '****-5518',
          routingNumber: '071000013 (Fictional)',
          periodStart: '2026-10-01',
          periodEnd: '2026-10-31',
          openingBalance: 94000,
          closingBalance: 70700,
          entries: [
            {
              id: 'c46-bs-1',
              date: '2026-10-02',
              description: 'PATIENT INSURANCE ACH BATCH',
              type: 'credit',
              amount: 0,
              balanceAfter: 94000,
            },
            {
              id: 'c46-bs-2',
              date: '2026-10-12',
              description: 'CLEARED CHECK #4102 — PAYEE: R. MERCER CONSULTING',
              type: 'debit',
              amount: 11800,
              balanceAfter: 82200,
              flagId: 'c46-flag-1',
            },
            {
              id: 'c46-bs-3',
              date: '2026-10-24',
              description: 'CLEARED CHECK #4109 — PAYEE: R. MERCER CONSULTING',
              type: 'debit',
              amount: 11500,
              balanceAfter: 70700,
              flagId: 'c46-flag-2',
            },
          ],
        },
      },
      {
        id: 'c46-doc-2',
        caseId: 'case-46',
        docType: 'invoice',
        title: 'Crestline Dental Lab Original Invoice (#INV-LAB-1800)',
        issuedDate: '2026-10-08',
        issuer: 'Crestline Dental Lab (Fictional)',
        summary:
          'Verified crown & bridge lab bill totaling exactly $1,800, authorized for Check #4102.',
        isCrucial: true,
        crossRefIds: ['c46-doc-1', 'c46-doc-3'],
        vocabTermIds: ['check_tampering', 'invoice', 'accounts_payable'],
        redFlags: [],
        payload: {
          invoiceNumber: 'INV-LAB-1800',
          vendorId: 'VND-LAB-09',
          vendorName: 'Crestline Dental Lab (Fictional)',
          billTo: 'Oakbrook Dental Group (Fictional)',
          issueDate: '2026-10-08',
          dueDate: '2026-10-22',
          paymentTerms: 'Net 14',
          bankRoutingNumber: '071000505 (Fictional Lab Bank)',
          bankAccountMasked: '****-2044',
          lineItems: [
            {
              description: 'Zirconia Crown & Implant Prosthetics Batch (Check #4102)',
              qty: 6,
              unitPrice: 300,
              total: 1800,
            },
          ],
          subtotal: 1800,
          tax: 0,
          totalAmount: 1800,
        },
      },
      {
        id: 'c46-doc-3',
        caseId: 'case-46',
        docType: 'expense_report',
        title: 'Bookkeeper October Check Register & Reconciliation Sheet',
        issuedDate: '2026-10-31',
        issuer: 'Rachel Mercer, Office Bookkeeper (Fictional)',
        summary:
          'Falsely records Check #4102 as $1,800 to Crestline Lab and Check #4109 as $1,700 to Midwest Supply while hiding the $19,800 bank gap.',
        isCrucial: false,
        crossRefIds: ['c46-doc-1', 'c46-doc-2'],
        vocabTermIds: ['segregation_of_duties', 'bank_reconciliation', 'check_tampering'],
        redFlags: [
          {
            id: 'c46-flag-3',
            label: 'Bookkeeper ledger masks $19,800 check variance as "Bank Processing Hold"',
            explanation:
              'Recording $1,800 and $1,700 in the internal register while burying the $19,800 excess in a fake clearing hold concealed the check tampering.',
            severity: 'high',
            points: 30,
            fieldRef: 'lineItems[2]',
          },
        ],
        payload: {
          reportId: 'REC-OAK-2026-10',
          employeeId: 'EMP-OAK-004',
          employeeName: 'Rachel Mercer (Fictional)',
          department: 'Office Bookkeeping',
          submissionDate: '2026-10-31',
          managerReviewer: 'Self-Reconciled (No Partner Review)',
          lineItems: [
            {
              date: '2026-10-12',
              category: 'Dental Lab',
              description: 'Check #4102 — Crestline Dental Lab',
              amount: 1800,
              businessPurpose: 'Crown prosthetics invoice INV-LAB-1800',
            },
            {
              date: '2026-10-24',
              category: 'Clinical Supplies',
              description: 'Check #4109 — Midwest Dental Supply',
              amount: 1700,
              businessPurpose: 'Monthly composite & gloves restock',
            },
            {
              date: '2026-10-31',
              category: 'Reconciliation Adjustment',
              description: 'Bank Processing Timing Hold (Unverified Offset)',
              amount: 19800,
              businessPurpose: 'Temporary bank balance plug pending month-end rollover',
              flagId: 'c46-flag-3',
            },
          ],
          totalClaimed: 23300,
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c46-doc-1',
      docBId: 'c46-doc-2',
      prompt:
        'Cross-reference cleared Check #4102 on Prairie Commerce Bank Statement against Crestline Dental Lab’s original invoice.',
      mismatchField: 'Cleared $11,800 to R. Mercer Consulting vs. $1,800 authorized to Crestline Dental Lab',
      explanation:
        'Check #4102 was authorized for $1,800 to Crestline Dental Lab, but cleared for $11,800 to R. Mercer Consulting (+$10,000, plus +$9,800 on Check #4109 = $19,800 total).',
      mismatchOptions: [
        {
          id: 'c46-opt-1',
          label: 'Check #4102 cleared for $11,800 to R. Mercer Consulting instead of $1,800 to Crestline Dental Lab',
        },
        {
          id: 'c46-opt-2',
          label: 'Invoice payment terms listed as Net 14',
        },
      ],
      correctMismatchOptionId: 'c46-opt-1',
    },
    timelineEvents: [
      {
        id: 'c46-tl-1',
        timestampIso: '2026-10-08T10:00:00Z',
        displayTime: 'Oct 8, 10:00 AM',
        label: 'Crestline Dental Lab bills $1,800; partner signs Check #4102',
        sourceDocId: 'c46-doc-2',
        correctOrderIndex: 0,
      },
      {
        id: 'c46-tl-2',
        timestampIso: '2026-10-12T13:20:00Z',
        displayTime: 'Oct 12, 1:20 PM',
        label: 'Tampered Check #4102 clears bank for $11,800 payable to R. Mercer Consulting',
        sourceDocId: 'c46-doc-1',
        correctOrderIndex: 1,
      },
      {
        id: 'c46-tl-3',
        timestampIso: '2026-10-24T14:05:00Z',
        displayTime: 'Oct 24, 2:05 PM',
        label: 'Tampered Check #4109 ($1,700 raised to $11,500) clears for $9,800 excess',
        sourceDocId: 'c46-doc-1',
        correctOrderIndex: 2,
      },
      {
        id: 'c46-tl-4',
        timestampIso: '2026-10-31T16:50:00Z',
        displayTime: 'Oct 31, 4:50 PM',
        label: 'Bookkeeper conceals $19,800 total variance under "Bank Processing Timing Hold"',
        sourceDocId: 'c46-doc-3',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c46-ip-1',
        timestamp: '2026-10-31 16:40 EST',
        usernameOrAccount: 'r.mercer@oakbrookdental.example',
        ipAddress: '10.30.12.41',
        claimedLocation: 'Oakbrook Front Office',
        deviceSummary: 'Bookkeeping PC',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Modified internal check register and self-approved October bank reconciliation.',
      },
      {
        id: 'c46-ip-2',
        timestamp: '2026-10-31 22:15 EST',
        usernameOrAccount: 'dr_patel_partner@oakbrookdental.example',
        ipAddress: '192.0.2.88',
        claimedLocation: 'Unfamiliar Proxy Node',
        deviceSummary: 'Headless Browser Session',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Bookkeeper reused partner bank-portal credentials to suppress Positive Pay check-image alerts.',
      },
    ],
    crucialEvidenceIds: ['c46-doc-1', 'c46-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Oakbrook Dental Group’s bookkeeper altered two signed checks (#4102 and #4109), diverting $19,800 to her consulting entity and hiding it in reconciliations.',
          },
          {
            id: 'b',
            text: 'Crestline Dental Lab accidentally double-billed Oakbrook Dental.',
          },
          {
            id: 'c',
            text: 'Prairie Commerce Bank charged $19,800 in wire fees.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Check #4102 was raised from $1,800 to $11,800 (+$10,000) and Check #4109 from $1,700 to $11,500 (+$9,800), totaling $19,800.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'The vendor changed its name mid-month.',
          },
          {
            id: 'b',
            text: 'The bookkeeper altered payees/amounts after partner signature, hijacked the partner’s bank alert login, and self-reconciled using a fake timing hold.',
          },
          {
            id: 'c',
            text: 'A supply shipment was lost in transit.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Lack of segregation of duties let Rachel Mercer prepare checks, suppress Positive Pay alerts, and falsify month-end reconciliations.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'The opening bank balance of $94,000.',
          },
          {
            id: 'b',
            text: 'The dental clinic’s office street address.',
          },
          {
            id: 'c',
            text: 'Cleared checks to R. Mercer Consulting ($11,800 and $11,500) contradicting the $1,800 lab invoice and the $19,800 reconciliation plug.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Comparing bank check payees/amounts to original invoices and the reconciliation plug reveals the $19,800 theft.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'Crestline Dental Lab billing staff.',
          },
          {
            id: 'b',
            text: 'Office bookkeeper Rachel Mercer (via payee R. Mercer Consulting).',
          },
          {
            id: 'c',
            text: 'Midwest Dental Supply drivers.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Both altered checks cleared to R. Mercer Consulting and were masked by Rachel Mercer’s self-reconciliation.',
      },
    ],
    recommendedControlIds: ['separation_of_duties', 'bank_reconciliation', 'payment_approval'],
    postCaseBreakdown: {
      whatOccurred:
        'Check tampering totaling $19,800 across two altered vendor checks, concealed through falsified bank reconciliations.',
      howItWorks:
        'An employee with check custody alters payee names and dollar figures after partner signature, then hides the extra bank debits as "timing holds" when reconciling the monthly statement.',
      businessPrevention:
        'Separate check signing from bank reconciliation, require partners to review cleared check images directly in the bank portal, enable Positive Pay, and transition to dual-approval ACH.',
      onlineUserPrevention:
        'Protect business banking credentials with dedicated MFA tokens that bookkeepers cannot access, and never ignore small "reconciliation plug" entries.',
    },
  },
  {
    id: 'case-47',
    caseNumber: 47,
    slug: 'case-47',
    title: 'Case #47: The Circular Wash-Trading Art Valuation',
    difficulty: 3,
    fraudPillar: 'investment',
    fraudSubTypes: ['Wash Trading', 'Appraisal Manipulation'],
    cyberVectors: ['phishing_smishing_vishing'],
    targetTimeSec: 510,
    basePoints: 780,
    briefing: {
      hook: 'GalleryChain Collectibles Fund marketed fractional digital fine-art units at a "verified $420,000 Net Asset Value" via SMS pitch blasts—but exchange logs reveal 11 rapid trades bouncing among 4 linked wallets in 48 hours.',
      victimOrOrgName: 'GalleryChain Collectibles Fund (Fictional)',
      roleContext: 'Senior Digital Asset & Market Manipulation Investigator',
      objective:
        'Analyze the exchange wallet ledger, the NAV appraisal statement, and the promotional smishing alert to uncover circular wash trading.',
      finnickTip:
        'When the same 4 wallets trade an asset back and forth 11 times in 48 hours at escalating prices before dumping onto retail buyers, nobody real is buying—it is pure wash trading!',
    },
    documents: [
      {
        id: 'c47-doc-1',
        caseId: 'case-47',
        docType: 'transaction_history',
        title: 'Digital Art Exchange Order & Wallet Cluster Ledger',
        issuedDate: '2026-11-12',
        issuer: 'ArtBlock Exchange Forensics Feed (Fictional)',
        summary:
          'Documents 11 circular self-trades across 4 linked insider wallets (W-01 through W-04) in 48 hours, stepping the reference price from $38,000 to $420,000 before retail unit sales.',
        isCrucial: true,
        crossRefIds: ['c47-doc-2', 'c47-doc-3'],
        vocabTermIds: ['wash_trading', 'audit_trail', 'transaction'],
        redFlags: [
          {
            id: 'c47-flag-1',
            label: '11 circular trades across 4 linked wallets in 48h escalating price to $420,000',
            explanation:
              'Wallets W-01 to W-04 share funding gas sources and traded the exact same token batch 11 times with zero change in beneficial ownership.',
            severity: 'high',
            points: 40,
            fieldRef: 'rows[1]',
          },
          {
            id: 'c47-flag-2',
            label: 'Immediate retail unit dump right after $420,000 print',
            explanation:
              'Once the fake $420,000 benchmark print posted, insiders sold fractional fund units to external retail investors.',
            severity: 'high',
            points: 30,
            fieldRef: 'rows[3]',
          },
        ],
        payload: {
          accountId: 'ARTBLK-CLUSTER-47',
          ledgerName: 'GalleryChain Tokenized Print #09 — 48h Trade History',
          currency: 'USD',
          rows: [
            {
              id: 'c47-tx-1',
              timestamp: '2026-11-10 10:00 EST',
              merchantOrParty: 'Wallet W-01 -> Wallet W-02 (Trade #1 of 11)',
              channel: 'Portal',
              amount: 38000,
              status: 'Cleared',
              referenceCode: 'WASH-4701',
            },
            {
              id: 'c47-tx-2',
              timestamp: '2026-11-11 19:20 EST',
              merchantOrParty: 'Wallets W-02/W-03/W-04 -> W-01 (Trades #2–#10)',
              channel: 'Portal',
              amount: 345000,
              status: 'Flagged',
              referenceCode: 'WASH-4709',
              flagId: 'c47-flag-1',
            },
            {
              id: 'c47-tx-3',
              timestamp: '2026-11-12 09:45 EST',
              merchantOrParty: 'Wallet W-04 -> Wallet W-01 (Trade #11 Peak Print)',
              channel: 'Portal',
              amount: 420000,
              status: 'Flagged',
              referenceCode: 'WASH-4711',
            },
            {
              id: 'c47-tx-4',
              timestamp: '2026-11-12 13:15 EST',
              merchantOrParty: 'Insider Cluster -> 18 Retail Unit Buyers (Exit Dump)',
              channel: 'ACH',
              amount: 312000,
              status: 'Flagged',
              referenceCode: 'DUMP-4712',
              flagId: 'c47-flag-2',
            },
          ],
        },
      },
      {
        id: 'c47-doc-2',
        caseId: 'case-47',
        docType: 'financial_statement',
        title: 'GalleryChain NAV Appraisal Summary',
        issuedDate: '2026-11-12',
        issuer: 'GalleryChain Fund Administration (Fictional)',
        summary:
          'Marks the fund’s digital art holdings at $420,000 Net Asset Value citing "active 48-hour secondary market price discovery" while hiding insider wallet ownership.',
        isCrucial: true,
        crossRefIds: ['c47-doc-1'],
        vocabTermIds: ['wash_trading', 'financial_statements', 'assets'],
        redFlags: [
          {
            id: 'c47-flag-3',
            label: '$420,000 NAV valuation relies solely on self-dealt 48-hour insider trades',
            explanation:
              'Using wash-trade prices as an arm’s-length market valuation fabricates artificial Net Asset Value.',
            severity: 'high',
            points: 35,
            fieldRef: 'lineItems[0]',
          },
        ],
        payload: {
          statementType: 'Balance Sheet',
          entityName: 'GalleryChain Collectibles Fund (Fictional)',
          periodLabel: 'Special Mid-Month NAV Appraisal — Nov 12, 2026',
          lineItems: [
            {
              label: 'Digital Fine-Art Holdings (Marked to 48h Peak Trade)',
              category: 'Asset',
              amount: 420000,
              note: 'Cites 11 trades on ArtBlock Exchange; omits wallet linkage',
              flagId: 'c47-flag-3',
            },
            { label: 'Retail Subscription Payable / Admin Fee Reserve', category: 'Liability', amount: 25000 },
            { label: 'Reported Fund Partner & Unit Equity', category: 'Equity', amount: 395000 },
          ],
          totals: {
            assets: 420000,
            liabilities: 25000,
            equity: 395000,
          },
        },
      },
      {
        id: 'c47-doc-3',
        caseId: 'case-47',
        docType: 'communication',
        title: 'Retail Smishing Promo & Insider Discord Log',
        issuedDate: '2026-11-12',
        issuer: 'GalleryChain Marketing Relay (Fictional)',
        summary:
          'SMS blast sent to scraped retail phone lists touting the manufactured $420,000 appraisal with a credential-harvesting subscription link.',
        isCrucial: false,
        crossRefIds: ['c47-doc-1', 'c47-doc-2'],
        vocabTermIds: ['smishing', 'wash_trading', 'phishing'],
        redFlags: [
          {
            id: 'c47-flag-4',
            label: 'Smishing urgency link pitching fake "$420k Blue-Chip NAV surge"',
            explanation:
              'Promotional SMS directs retail buyers to an unverified portal right as insiders dump fractional shares.',
            severity: 'medium',
            points: 20,
            fieldRef: 'links[0]',
          },
        ],
        payload: {
          channel: 'SMS',
          fromDisplay: 'GalleryChain Alerts',
          fromAddressOrNumber: '+1-555-019-4700',
          toAddressOrNumber: 'Retail Investor SMS List (1,400 Recipients)',
          timestamp: '2026-11-12 11:30 EST',
          bodySegments: [
            {
              text: 'GALLERYCHAIN ALERT: Independent market volume just pushed Print #09 NAV to $420,000 (+1,000% in 48h)! Claim remaining fractional units before 2 PM: ',
            },
          ],
          links: [
            {
              displayText: 'https://gallerychain.example/nav-report',
              actualHref: 'https://gallerychain-promo-drop.example/buy-units',
              redFlagId: 'c47-flag-4',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c47-doc-1',
      docBId: 'c47-doc-2',
      prompt:
        'Cross-reference the GalleryChain NAV Appraisal ($420,000) against the 48-hour ArtBlock Exchange wallet trade ledger.',
      mismatchField: 'Claimed arm’s-length $420,000 market appraisal vs. 11 circular insider wash trades',
      explanation:
        'The appraisal presents $420,000 as genuine market price discovery, whereas all 11 trades cycled among 4 linked insider wallets.',
      mismatchOptions: [
        {
          id: 'c47-opt-1',
          label: '$420,000 NAV appraisal treats 11 circular trades across 4 linked insider wallets as real market demand',
        },
        {
          id: 'c47-opt-2',
          label: 'The NAV appraisal is dated November 12 instead of November 1',
        },
      ],
      correctMismatchOptionId: 'c47-opt-1',
    },
    timelineEvents: [
      {
        id: 'c47-tl-1',
        timestampIso: '2026-11-10T10:00:00Z',
        displayTime: 'Nov 10, 10:00 AM',
        label: 'First circular trade among linked insider wallets starts at $38,000',
        sourceDocId: 'c47-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c47-tl-2',
        timestampIso: '2026-11-12T09:45:00Z',
        displayTime: 'Nov 12, 9:45 AM',
        label: '11th wash trade prints $420,000; NAV Appraisal published immediately',
        sourceDocId: 'c47-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c47-tl-3',
        timestampIso: '2026-11-12T11:30:00Z',
        displayTime: 'Nov 12, 11:30 AM',
        label: 'Smishing blast lures retail buyers while insiders dump $312,000 in units',
        sourceDocId: 'c47-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c47-ip-1',
        timestamp: '2026-11-11 19:15 EST',
        usernameOrAccount: 'gc_market_maker_bot',
        ipAddress: '198.51.100.201',
        claimedLocation: 'Colocated Trading Node',
        deviceSummary: 'Automated Wash-Trade Script (W-01..W-04)',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Single IP executed trades for all 4 supposedly independent wallets.',
      },
      {
        id: 'c47-ip-2',
        timestamp: '2026-11-12 11:28 EST',
        usernameOrAccount: 'admin_nav@gallerychain.example',
        ipAddress: '172.18.9.14',
        claimedLocation: 'GalleryChain Ops Desk',
        deviceSummary: 'Fund Admin Laptop',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Uploaded $420,000 NAV report and triggered SMS promotional blast.',
      },
    ],
    crucialEvidenceIds: ['c47-doc-1', 'c47-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Museum collectors legitimately bid up digital fine art by 1,000% over a weekend.',
          },
          {
            id: 'b',
            text: 'ArtBlock Exchange suffered a decimal rounding bug during maintenance.',
          },
          {
            id: 'c',
            text: 'Fund insiders wash-traded digital art shares 11 times across 4 linked wallets in 48 hours to fake a $420,000 NAV and dump units onto retail buyers.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'All 11 escalating trades came from 4 linked insider wallets controlled from the same script before dumping units onto retail investors.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'An automated script cycled trades between 4 related wallets at rising prices, then management cited the peak print as NAV and blasted retail SMS promos.',
          },
          {
            id: 'b',
            text: 'A third-party auction house wired $420,000 in physical cash.',
          },
          {
            id: 'c',
            text: 'Retail investors coordinated a spontaneous social-media rally.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Self-dealing across linked wallets manufactured illusory liquidity and price discovery.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'The $25,000 admin fee reserve line.',
          },
          {
            id: 'b',
            text: 'The 11 circular trades across W-01..W-04 from IP 198.51.100.201, the NAV report relying on that print, and the immediate $312k retail exit dump.',
          },
          {
            id: 'c',
            text: 'The fund’s incorporation year.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Shared IP execution across 4 wallets plus immediate insider exit sales proves wash trading.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'ArtBlock Exchange automated clearinghouse.',
          },
          {
            id: 'b',
            text: 'The 18 retail buyers.',
          },
          {
            id: 'c',
            text: 'GalleryChain Collectibles Fund insiders controlling wallets W-01 through W-04 and the fund admin account.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Fund insiders orchestrated both the circular wallet trades and the promotional retail dump.',
      },
    ],
    recommendedControlIds: ['regular_audits', 'accurate_recordkeeping', 'access_restrictions'],
    postCaseBreakdown: {
      whatOccurred:
        'Circular wash trading across 4 linked wallets manufactured a fake $420,000 art fund NAV to dump overpriced fractional units on retail buyers.',
      howItWorks:
        'Insiders buy and sell the same illiquid digital asset between wallets they control at ever-higher prices, then use the artificial chart and an independent-sounding appraisal to lure outside buyers.',
      businessPrevention:
        'Require independent third-party valuation excluding related-party wallets, implement wash-trade graph detection on trading venues, and mandate lockups on insider-held fund units.',
      onlineUserPrevention:
        'Inspect on-chain wallet concentration and unique buyer counts before investing in illiquid collectibles, and treat unsolicited SMS "1,000% surge" alerts as high-risk pump-and-dump traps.',
    },
  },
  {
    id: 'case-48',
    caseNumber: 48,
    slug: 'case-48',
    title: 'Case #48: The Diverted Youth STEM Grant Shell',
    difficulty: 3,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Shell Company Billing Scheme', 'Conflict of Interest'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 510,
    basePoints: 790,
    briefing: {
      hook: 'BrightFuture Youth STEM Foundation disbursed $68,000 in public education grant funds to "Apex Learning Tech LLC" for 40 robotics kits and coding labs—yet local schools received zero laptops or workshops.',
      victimOrOrgName: 'BrightFuture Youth STEM Foundation (Fictional)',
      roleContext: 'Senior Grant Compliance & Procurement Auditor',
      objective:
        'Inspect the vendor onboarding file, the $68,000 invoice, and the foundation’s bank statement to prove a related-party shell company diversion.',
      finnickTip:
        'Check vendor incorporation dates, addresses, and emergency contacts—a 2-day-old vendor using a residential PO Box and a director’s sibling is a textbook shell-billing scheme!',
    },
    documents: [
      {
        id: 'c48-doc-1',
        caseId: 'case-48',
        docType: 'vendor_record',
        title: 'Vendor Onboarding Profile — Apex Learning Tech LLC',
        issuedDate: '2026-10-01',
        issuer: 'BrightFuture Procurement Portal (Fictional)',
        summary:
          'Shows Apex Learning Tech LLC was formed just 2 days before invoicing $68,000, lists a residential PO Box, and names Program Director Jordan Blake’s sibling as owner.',
        isCrucial: true,
        crossRefIds: ['c48-doc-2', 'c48-doc-3'],
        vocabTermIds: ['vendor', 'billing_scheme', 'segregation_of_duties'],
        redFlags: [
          {
            id: 'c48-flag-1',
            label: 'Vendor created 2 days before $68k grant payout; self-approved by Program Director',
            explanation:
              'Shell entity was registered September 29 and fast-tracked into the vendor master file on October 1 by Jordan Blake without procurement committee review.',
            severity: 'high',
            points: 35,
            fieldRef: 'onboardedDate',
          },
          {
            id: 'c48-flag-2',
            label: 'Owner contact shares sibling surname/address with Program Director',
            explanation:
              'Undisclosed family relationship (Taylor Blake) plus PO Box address confirms a related-party shell vendor.',
            severity: 'high',
            points: 35,
            fieldRef: 'riskNotes',
          },
        ],
        payload: {
          vendorId: 'VND-APEX-48',
          legalName: 'Apex Learning Tech LLC (Fictional)',
          contactName: 'Taylor Blake (Sibling of Program Director)',
          contactEmail: 'billing@apexlearning-shell.example',
          phoneFictional: '555-013-6800',
          addressFictional: 'PO Box 412, Oakridge Mall Drop (Fictional)',
          taxIdMasked: '**-***9012',
          bankRoutingNumber: '061000104 (Fictional)',
          bankAccountMasked: '****-8304',
          onboardedDate: '2026-10-01',
          verifiedBy: 'Jordan Blake (Self-Approved Override)',
          riskNotes:
            'State registry incorporated 2026-09-29 (2 days old); registered agent address matches J. Blake sibling residential mail drop.',
          fieldFlags: {
            onboardedDate: 'c48-flag-1',
            riskNotes: 'c48-flag-2',
          },
        },
      },
      {
        id: 'c48-doc-2',
        caseId: 'case-48',
        docType: 'invoice',
        title: 'Grant Vendor Invoice #INV-STEM-680 ($68,000)',
        issuedDate: '2026-10-02',
        issuer: 'Apex Learning Tech LLC (Fictional)',
        summary:
          'Bills $68,000 for 40 robotics kits and 12-week youth coding classroom labs with zero serial numbers, school site names, or delivery signatures.',
        isCrucial: true,
        crossRefIds: ['c48-doc-1', 'c48-doc-3'],
        vocabTermIds: ['billing_scheme', 'invoice', 'accounts_payable'],
        redFlags: [
          {
            id: 'c48-flag-3',
            label: '$68,000 lump-sum invoice with zero serial numbers or school delivery receipts',
            explanation:
              'Vague hardware and workshop descriptions paid upfront without any school principal receipt or asset tag log indicate phantom billing.',
            severity: 'high',
            points: 30,
            fieldRef: 'lineItems[0]',
          },
        ],
        payload: {
          invoiceNumber: 'INV-STEM-680',
          vendorId: 'VND-APEX-48',
          vendorName: 'Apex Learning Tech LLC (Fictional)',
          billTo: 'BrightFuture Youth STEM Foundation (Fictional)',
          issueDate: '2026-10-02',
          dueDate: '2026-10-03',
          paymentTerms: 'Immediate Grant Wire (No PO Required)',
          bankRoutingNumber: '061000104 (Fictional)',
          bankAccountMasked: '****-8304',
          lineItems: [
            {
              description: '40 Youth Robotics & Laptop Kits + 12-Week Classroom Labs (No Serials / No Site Log)',
              qty: 1,
              unitPrice: 68000,
              total: 68000,
              flagId: 'c48-flag-3',
            },
          ],
          subtotal: 68000,
          tax: 0,
          totalAmount: 68000,
        },
      },
      {
        id: 'c48-doc-3',
        caseId: 'case-48',
        docType: 'bank_statement',
        title: 'BrightFuture Grant Escrow Account Statement',
        issuedDate: '2026-10-15',
        issuer: 'Civic Trust Bank (Fictional)',
        summary:
          'Confirms the $68,000 wire cleared on October 3 to Apex Learning Tech LLC, draining the STEM workshop grant balance.',
        isCrucial: false,
        crossRefIds: ['c48-doc-1', 'c48-doc-2'],
        vocabTermIds: ['cash_flow', 'audit_trail', 'bank_reconciliation'],
        redFlags: [],
        payload: {
          bankName: 'Civic Trust Bank (Fictional)',
          accountHolder: 'BrightFuture Youth STEM Foundation (Fictional)',
          accountNumberMasked: '****-6102',
          routingNumber: '061000227 (Fictional)',
          periodStart: '2026-10-01',
          periodEnd: '2026-10-15',
          openingBalance: 72500,
          closingBalance: 4500,
          entries: [
            {
              id: 'c48-bs-1',
              date: '2026-10-03',
              description: 'OUTGOING WIRE — APEX LEARNING TECH LLC (INV-STEM-680)',
              type: 'debit',
              amount: 68000,
              balanceAfter: 4500,
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c48-doc-1',
      docBId: 'c48-doc-2',
      prompt:
        'Cross-reference Apex Learning Tech LLC’s vendor onboarding profile against its $68,000 grant invoice.',
      mismatchField: '2-day-old sibling-owned shell company vs. $68,000 deliverable invoice without delivery proof',
      explanation:
        'Apex Learning Tech LLC was incorporated 2 days before billing $68,000, approved solely by Jordan Blake for his sibling Taylor Blake, with zero equipment delivered.',
      mismatchOptions: [
        {
          id: 'c48-opt-1',
          label: '2-day-old shell owned by director’s sibling billed $68,000 with zero serial numbers or school receipts',
        },
        {
          id: 'c48-opt-2',
          label: 'Bank routing number starts with 061000104',
        },
      ],
      correctMismatchOptionId: 'c48-opt-1',
    },
    timelineEvents: [
      {
        id: 'c48-tl-1',
        timestampIso: '2026-09-29T11:00:00Z',
        displayTime: 'Sep 29, 11:00 AM',
        label: 'Sibling Taylor Blake registers Apex Learning Tech LLC using PO Box mail drop',
        sourceDocId: 'c48-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c48-tl-2',
        timestampIso: '2026-10-01T15:10:00Z',
        displayTime: 'Oct 1, 3:10 PM',
        label: 'Program Director Jordan Blake overrides procurement review to onboard Apex',
        sourceDocId: 'c48-doc-1',
        correctOrderIndex: 1,
      },
      {
        id: 'c48-tl-3',
        timestampIso: '2026-10-03T10:25:00Z',
        displayTime: 'Oct 3, 10:25 AM',
        label: '$68,000 STEM grant wire clears to Apex despite zero delivered laptops or classrooms',
        sourceDocId: 'c48-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c48-ip-1',
        timestamp: '2026-10-01 15:08 EST',
        usernameOrAccount: 'j.blake@brightfuturestem.example',
        ipAddress: '10.55.3.18',
        claimedLocation: 'Foundation Program Office',
        deviceSummary: 'Director MacBook',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Used admin override to bypass dual vendor verification for Apex Learning Tech LLC.',
      },
      {
        id: 'c48-ip-2',
        timestamp: '2026-10-02 20:14 EST',
        usernameOrAccount: 'ap_clerk_queue@brightfuturestem.example',
        ipAddress: '172.24.88.12',
        claimedLocation: 'Shared Home Wi-Fi (Oakridge)',
        deviceSummary: 'Submitted Invoice PDF from Vendor Portal',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Vendor invoice upload originated from the exact same residential subnet as Director Jordan Blake.',
      },
    ],
    crucialEvidenceIds: ['c48-doc-1', 'c48-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'A robotics manufacturer ran out of chips and delayed delivery until November.',
          },
          {
            id: 'b',
            text: 'A foundation program director diverted $68,000 of public STEM grant money to a 2-day-old shell company secretly owned by his sibling, delivering zero classrooms or laptops.',
          },
          {
            id: 'c',
            text: 'Civic Trust Bank misrouted a school district payroll deposit.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Jordan Blake routed $68,000 to Apex Learning Tech LLC, a newly formed shell controlled by his sibling Taylor Blake.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'Jordan Blake bypassed vendor verification controls, self-approved the shell entity, and pushed through a $68,000 immediate wire without purchase orders or delivery proof.',
          },
          {
            id: 'b',
            text: 'A rival nonprofit hacked the state grant website.',
          },
          {
            id: 'c',
            text: 'Schools accidentally rejected the shipment at the loading dock.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Single-person override of vendor onboarding and invoice approval allowed phantom billing to clear.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'The opening grant account balance of $72,500.',
          },
          {
            id: 'b',
            text: 'The Civic Trust Bank routing prefix.',
          },
          {
            id: 'c',
            text: 'Apex’s 2-day incorporation age, PO Box drop, sibling owner Taylor Blake, self-approved onboarding, and the $68,000 invoice lacking serials or school receipts.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Every vendor, invoice, and IP indicator points to a related-party phantom billing scheme.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'Program Director Jordan Blake and sibling Taylor Blake (Apex Learning Tech LLC).',
          },
          {
            id: 'b',
            text: 'Civic Trust Bank wire operations.',
          },
          {
            id: 'c',
            text: 'BrightFuture’s volunteer classroom teachers.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Jordan Blake enabled the vendor and invoice override while sibling Taylor Blake controlled the shell bank account.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'separation_of_duties', 'invoice_verification'],
    postCaseBreakdown: {
      whatOccurred:
        'A $68,000 public STEM grant billing scheme using a 2-day-old sibling-owned shell company for phantom laptops and classrooms.',
      howItWorks:
        'An insider registers a shell LLC through a relative or PO Box, overrides vendor background checks, and submits lump-sum invoices with no serial numbers or delivery sign-offs.',
      businessPrevention:
        'Mandate independent vendor vetting (secretary-of-state age checks, physical address verification, conflict-of-interest disclosures) and three-way matching before releasing grant wires.',
      onlineUserPrevention:
        'When donating to or auditing nonprofits, verify independent grant delivery reports, equipment asset tags, and public Form 990 related-party disclosures.',
    },
  },
  {
    id: 'case-49',
    caseNumber: 49,
    slug: 'case-49',
    title: 'Case #49: The Cloned Brokerage & Deepfake Bond Officer',
    difficulty: 3,
    fraudPillar: 'investment',
    fraudSubTypes: ['Cloned Brokerage Impersonation', 'Deepfake AI Investment Scam'],
    cyberVectors: ['ai_impersonation'],
    targetTimeSec: 525,
    basePoints: 810,
    briefing: {
      hook: 'Impersonators cloned the website of licensed firm Crestwood Municipal Securities and staged a live deepfake video compliance call pitching "9.5% tax-free municipal bonds"—trying to trap physician Dr. Priya Subramanian into wiring $75,000.',
      victimOrOrgName: 'Dr. Priya Subramanian (Fictional Physician Investor)',
      roleContext: 'Senior Cyber-Investment & AI Fraud Investigator',
      objective:
        'Audit the deepfake compliance call transcript, the FINRA BrokerCheck comparison, and the third-party wire invoice to expose the $75,000 bond trap.',
      finnickTip:
        'Tax-free municipal bonds do not pay 9.5% risk-free yields, and real licensed brokerages never ask you to wire bond money to an unrelated third-party LLC!',
    },
    documents: [
      {
        id: 'c49-doc-1',
        caseId: 'case-49',
        docType: 'communication',
        title: 'Deepfake Video Compliance Call & Cloned Portal Invite',
        issuedDate: '2026-11-18',
        issuer: 'Recorded Video Bridge & Email Relay (Fictional)',
        summary:
          'Captures an AI-synthesized video call impersonating Senior Bond Officer Arthur Vance pitching impossible 9.5% tax-free municipal bonds via a cloned domain.',
        isCrucial: true,
        crossRefIds: ['c49-doc-2', 'c49-doc-3'],
        vocabTermIds: ['vishing', 'phishing', 'account_takeover'],
        redFlags: [
          {
            id: 'c49-flag-1',
            label: 'Live video avatar showed lip-sync lag and refused side-profile verification',
            explanation:
              'Real-time deepfake video faces frequently glitch when asked to wave a hand across the face or turn sideways, and audio lagged behind mouth frames.',
            severity: 'high',
            points: 35,
            fieldRef: 'bodySegments[1]',
          },
          {
            id: 'c49-flag-2',
            label: 'Impossible 9.5% guaranteed tax-free municipal bond yield & cloned URL',
            explanation:
              'Investment-grade tax-free municipal bonds yield ~3.8%–4.2%; promising 9.5% risk-free via crestw00d-muni-secure.example is classic bait.',
            severity: 'high',
            points: 35,
            fieldRef: 'links[0]',
          },
        ],
        payload: {
          channel: 'Voice Transcript',
          fromDisplay: 'Arthur Vance — Deepfake Bond Officer (Impersonator)',
          fromAddressOrNumber: 'avance@crestw00d-muni-secure.example',
          toAddressOrNumber: 'p.subramanian.md@medclinic.example',
          timestamp: '2026-11-18 14:20 EST',
          subject: 'Private Institutional Municipal Bond Allocation Call',
          bodySegments: [
            {
              text: '[Transcript 00:14] "Dr. Subramanian, Crestwood Municipal is releasing a private 9.5% tax-free municipal bond tranche exclusively to physicians today." ',
            },
            {
              text: '[Forensic Video Note 01:08] Caller’s face froze briefly with 400ms lip-sync lag when Dr. Subramanian asked him to hold up a printed FINRA ID badge; caller immediately blamed "corporate VPN latency" and demanded a $75,000 wire before 4 PM.',
              redFlagId: 'c49-flag-1',
            },
          ],
          links: [
            {
              displayText: 'https://crestwoodmuni.example/bond-portal',
              actualHref: 'https://crestw00d-muni-secure.example/allocate',
              redFlagId: 'c49-flag-2',
            },
          ],
        },
      },
      {
        id: 'c49-doc-2',
        caseId: 'case-49',
        docType: 'vendor_record',
        title: 'FINRA BrokerCheck vs. Cloned Domain WHOIS Audit',
        issuedDate: '2026-11-18',
        issuer: 'Securities Registry & Threat Intel (Fictional)',
        summary:
          'Contrasts real FINRA firm Crestwood Municipal Securities (crestwoodmuni.example, founded 2004, ~4.0% yields) against the 9-day-old cloned site crestw00d-muni-secure.example.',
        isCrucial: true,
        crossRefIds: ['c49-doc-1', 'c49-doc-3'],
        vocabTermIds: ['vendor', 'audit_trail', 'internal_controls'],
        redFlags: [
          {
            id: 'c49-flag-3',
            label: 'Cloned domain crestw00d-muni-secure.example registered 9 days ago',
            explanation:
              'Lookalike domain replaces "oo" with "00" and has zero affiliation with the real FINRA-licensed brokerage.',
            severity: 'high',
            points: 30,
            fieldRef: 'riskNotes',
          },
        ],
        payload: {
          vendorId: 'FINRA-CRD-4900',
          legalName: 'Crestwood Municipal Securities LLC (Fictional Real Firm)',
          contactName: 'Arthur Vance (Real Compliance Desk)',
          contactEmail: 'compliance@crestwoodmuni.example',
          phoneFictional: '555-018-4900',
          addressFictional: '200 State Street, Floor 18, Boston (Fictional)',
          taxIdMasked: '**-***7701',
          bankRoutingNumber: '011000015 (SIPC Custodian Only)',
          bankAccountMasked: '****-9020',
          onboardedDate: '2004-06-15',
          verifiedBy: 'FINRA BrokerCheck Official Record',
          riskNotes:
            'WARNING: Cloned site crestw00d-muni-secure.example registered 2026-11-09 (9 days ago); real muni yields are 3.8%–4.2%, NEVER 9.5%.',
          fieldFlags: {
            riskNotes: 'c49-flag-3',
          },
        },
      },
      {
        id: 'c49-doc-3',
        caseId: 'case-49',
        docType: 'invoice',
        title: 'Municipal Bond Allocation Wire Notice ($75,000)',
        issuedDate: '2026-11-18',
        issuer: 'Cloned Bond Desk (Fictional)',
        summary:
          'Directs Dr. Subramanian to wire $75,000 to an unrelated shell LLC ("Pacific Clearing Escrow Ltd") rather than a SIPC-insured brokerage custodian.',
        isCrucial: false,
        crossRefIds: ['c49-doc-1', 'c49-doc-2'],
        vocabTermIds: ['escrow', 'invoice', 'money_mule'],
        redFlags: [
          {
            id: 'c49-flag-4',
            label: 'Wire beneficiary is unrelated LLC instead of SIPC brokerage custodian',
            explanation:
              'Licensed brokerages hold client bond funds in segregated SIPC custodian accounts, never third-party shell LLCs.',
            severity: 'high',
            points: 30,
            fieldRef: 'bankAccountMasked',
          },
        ],
        payload: {
          invoiceNumber: 'MUNI-95-7500',
          vendorId: 'CLONE-MULE-49',
          vendorName: 'Pacific Clearing Escrow Ltd (Unrelated Beneficiary)',
          billTo: 'Dr. Priya Subramanian (Fictional Physician Investor)',
          issueDate: '2026-11-18',
          dueDate: '2026-11-18',
          paymentTerms: 'Same-Day Wire Before 4:00 PM EST',
          bankRoutingNumber: '122000247 (Third-Party Shell Bank)',
          bankAccountMasked: '****-6631',
          lineItems: [
            {
              description: '9.5% Tax-Free Municipal Bond Tranche Allocation (Non-Existent Issue)',
              qty: 1,
              unitPrice: 75000,
              total: 75000,
              flagId: 'c49-flag-4',
            },
          ],
          subtotal: 75000,
          tax: 0,
          totalAmount: 75000,
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c49-doc-1',
      docBId: 'c49-doc-2',
      prompt:
        'Cross-reference the video call domain and 9.5% municipal bond pitch against the official FINRA BrokerCheck registry.',
      mismatchField: 'Cloned domain crestw00d-muni-secure.example & 9.5% yield vs. real crestwoodmuni.example & ~4% yields',
      explanation:
        'The video caller used a 9-day-old zero-substituted domain (crestw00d) and pitched an impossible 9.5% tax-free municipal yield.',
      mismatchOptions: [
        {
          id: 'c49-opt-1',
          label: '9-day-old cloned domain (crestw00d) & 9.5% yield contradict 2004 FINRA record (crestwoodmuni.example) & 4% yields',
        },
        {
          id: 'c49-opt-2',
          label: 'The call occurred at 2:20 PM EST on a Wednesday',
        },
      ],
      correctMismatchOptionId: 'c49-opt-1',
    },
    timelineEvents: [
      {
        id: 'c49-tl-1',
        timestampIso: '2026-11-09T09:00:00Z',
        displayTime: 'Nov 9, 9:00 AM',
        label: 'Impersonators register lookalike domain crestw00d-muni-secure.example and clone site HTML',
        sourceDocId: 'c49-doc-2',
        correctOrderIndex: 0,
      },
      {
        id: 'c49-tl-2',
        timestampIso: '2026-11-18T14:20:00Z',
        displayTime: 'Nov 18, 2:20 PM',
        label: 'Deepfake video call impersonates Arthur Vance pitching 9.5% tax-free bonds',
        sourceDocId: 'c49-doc-1',
        correctOrderIndex: 1,
      },
      {
        id: 'c49-tl-3',
        timestampIso: '2026-11-18T14:45:00Z',
        displayTime: 'Nov 18, 2:45 PM',
        label: '$75,000 wire notice issued to unrelated shell Pacific Clearing Escrow Ltd',
        sourceDocId: 'c49-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c49-ip-1',
        timestamp: '2026-11-18 14:18 EST',
        usernameOrAccount: 'deepfake_bridge_host',
        ipAddress: '192.0.2.155',
        claimedLocation: 'Offshore GPU Render Node',
        deviceSummary: 'Real-Time Face-Swap Video Relay',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Streamed synthetic video likeness scraped from real Crestwood executive keynote.',
      },
      {
        id: 'c49-ip-2',
        timestamp: '2026-11-18 15:05 EST',
        usernameOrAccount: 'compliance@crestwoodmuni.example',
        ipAddress: '10.80.12.7',
        claimedLocation: 'Boston HQ (Real Firm)',
        deviceSummary: 'FINRA Compliance Desk',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Real Crestwood compliance team confirmed zero 9.5% bond offering and issued fraud alert.',
      },
    ],
    crucialEvidenceIds: ['c49-doc-1', 'c49-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Crestwood Municipal Securities launched a special 9.5% physician-only tax-free bond.',
          },
          {
            id: 'b',
            text: 'Impersonators cloned a licensed municipal brokerage website and ran a deepfake video compliance call to trap Dr. Subramanian into a $75,000 bogus bond wire.',
          },
          {
            id: 'c',
            text: 'FINRA suspended municipal bond trading across Boston.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Scammers combined a cloned brokerage site with a deepfake video executive to pitch non-existent 9.5% bonds.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'Attackers registered a zero-substituted domain (crestw00d), cloned public branding, streamed a deepfake video officer, and directed the wire to a shell LLC.',
          },
          {
            id: 'b',
            text: 'The real brokerage accidentally double-typed its own website address.',
          },
          {
            id: 'c',
            text: 'A local bank branch printed the wrong bond yield on paper.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Deepfake video confidence + lookalike domain + off-custodian wire beneficiary formed the three-part trap.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'The Boston office street number.',
          },
          {
            id: 'b',
            text: 'The doctor’s clinic email domain.',
          },
          {
            id: 'c',
            text: 'The 9-day-old crestw00d domain, 400ms deepfake video lag when challenged, impossible 9.5% muni yield, and unrelated LLC wire beneficiary.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Domain age, deepfake video artifacts, impossible yield, and off-custodian beneficiary prove impersonation.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'External deepfake investment scammers operating the crestw00d clone and Pacific Clearing Escrow shell.',
          },
          {
            id: 'b',
            text: 'The real Arthur Vance at Crestwood Municipal Securities.',
          },
          {
            id: 'c',
            text: 'FINRA BrokerCheck administrators.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'Real Crestwood Municipal Securities confirmed the offering was fraudulent and had no connection to the cloned domain.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'payment_approval', 'access_restrictions'],
    postCaseBreakdown: {
      whatOccurred:
        'A $75,000 cloned-brokerage and deepfake video investment scam pitching non-existent 9.5% tax-free municipal bonds.',
      howItWorks:
        'Scammers clone a legitimate FINRA firm’s website using lookalike characters (00 for oo), stage live AI face-swap video calls using public executive footage, and collect wires through shell LLCs.',
      businessPrevention:
        'Monitor newly registered lookalike domains, watermark executive video appearances, and publish clear SIPC custodian-only wire instructions on official BrokerCheck profiles.',
      onlineUserPrevention:
        'Verify any brokerage firm independently via FINRA BrokerCheck, distrust guaranteed yields far above Treasury/municipal benchmarks, and never wire investment funds to an unrelated third-party LLC.',
    },
  },
  {
    id: 'case-50',
    caseNumber: 50,
    slug: 'case-50',
    title: 'Case #50: The Year-End Round-Trip Shell Layering Audit',
    difficulty: 3,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Round-Trip Financing', 'Financial Statement Manipulation'],
    cyberVectors: ['account_takeover'],
    targetTimeSec: 540,
    basePoints: 850,
    briefing: {
      hook: 'Capstone Forensic Audit: On December 30, Vanguard Meridian Logistics Group bounced $600,000 through three interlocking offshore shell vendors to erase overdue receivables and inflate year-end cash Assets—leaving the Consolidated Balance Sheet out of balance by $600,000!',
      victimOrOrgName: 'Vanguard Meridian Logistics Group (Fictional)',
      roleContext: 'Lead Forensic Partner — Capstone Year-End Audit Desk',
      objective:
        'Trace the 4-document trail across the Balance Sheet, Dec 30 wire loop, offshore vendor registry, and executive override chat, and verify the $600,000 accounting equation discrepancy.',
      finnickTip:
        'Follow the same $600,000 dollar amount across all three shell companies in one afternoon—round-trip cash loops create zero real economic value and throw Assets out of balance with Liabilities + Equity!',
    },
    documents: [
      {
        id: 'c50-doc-1',
        caseId: 'case-50',
        docType: 'financial_statement',
        title: 'Consolidated Year-End Balance Sheet (FY2026)',
        issuedDate: '2026-12-31',
        issuer: 'Vanguard Meridian Holding Treasury (Fictional)',
        summary:
          'Reports Total Assets of $2,400,000 (inflated by the $600,000 round-trip cash/asset entry) against Liabilities of $1,100,000 and Equity of $700,000—out of balance by $600,000.',
        isCrucial: true,
        crossRefIds: ['c50-doc-2', 'c50-doc-3', 'c50-doc-4'],
        vocabTermIds: ['balance_sheet', 'assets', 'liabilities', 'equity'],
        redFlags: [
          {
            id: 'c50-flag-1',
            label: 'Consolidated Assets ($2,400,000) exceed Liabilities + Equity ($1,800,000) by $600,000',
            explanation:
              'Double-counting the $600,000 Dec 30 round-trip inflow as new cash without reversing the underlying intercompany funding obligation breaks Assets = Liabilities + Equity by $600,000.',
            severity: 'high',
            points: 40,
            fieldRef: 'lineItems[1]',
          },
        ],
        payload: {
          statementType: 'Balance Sheet',
          entityName: 'Vanguard Meridian Logistics Group (Fictional)',
          periodLabel: 'Consolidated FY2026 Closing — Dec 31, 2026',
          lineItems: [
            { label: 'Verified Operating Cash, Fleet & Terminals', category: 'Asset', amount: 1800000 },
            {
              label: 'Dec 30 "Receivable Settlement" Cash Injection (Round-Trip)',
              category: 'Asset',
              amount: 600000,
              note: 'Funded by same-day 3-shell wire loop; uneliminated intercompany plug',
              flagId: 'c50-flag-1',
            },
            { label: 'Total Consolidated Liabilities (Debt & Payables)', category: 'Liability', amount: 1100000 },
            { label: 'Total Stockholders Equity', category: 'Equity', amount: 700000 },
          ],
          totals: {
            assets: 2400000,
            liabilities: 1100000,
            equity: 700000,
          },
        },
      },
      {
        id: 'c50-doc-2',
        caseId: 'case-50',
        docType: 'transaction_history',
        title: 'Dec 30 Treasury & Intercompany Shell Wire Ledger',
        issuedDate: '2026-12-30',
        issuer: 'Global Clearing Wire Log (Fictional)',
        summary:
          'Traces $600,000 leaving Vanguard Meridian at 1:05 PM, hopping through Aurelia Freight, Boreal Maritime, and Caspian Trade, and returning to Vanguard Meridian at 4:12 PM.',
        isCrucial: true,
        crossRefIds: ['c50-doc-1', 'c50-doc-3'],
        vocabTermIds: ['transaction', 'audit_trail', 'cash_flow'],
        redFlags: [
          {
            id: 'c50-flag-2',
            label: '$600,000 circular wire loop across 3 offshore shells within 3 hours',
            explanation:
              'Exact $600,000 principal moved through 3 intermediary shells and returned the same afternoon disguised as overdue customer receivable collections.',
            severity: 'high',
            points: 40,
            fieldRef: 'rows[3]',
          },
        ],
        payload: {
          accountId: 'VM-TREASURY-001',
          ledgerName: 'Vanguard Meridian Holding — Dec 30 Treasury Wires',
          currency: 'USD',
          rows: [
            {
              id: 'c50-tx-1',
              timestamp: '2026-12-30 13:05 EST',
              merchantOrParty: 'Vanguard Meridian -> Aurelia Freight Holding (Shell 1)',
              channel: 'Wire',
              amount: 600000,
              status: 'Cleared',
              referenceCode: 'RND-5001-OUT',
            },
            {
              id: 'c50-tx-2',
              timestamp: '2026-12-30 14:18 EST',
              merchantOrParty: 'Aurelia Freight -> Boreal Maritime Ltd (Shell 2)',
              channel: 'Wire',
              amount: 600000,
              status: 'Cleared',
              referenceCode: 'RND-5002-HOP',
            },
            {
              id: 'c50-tx-3',
              timestamp: '2026-12-30 15:22 EST',
              merchantOrParty: 'Boreal Maritime -> Caspian Trade Services (Shell 3)',
              channel: 'Wire',
              amount: 600000,
              status: 'Cleared',
              referenceCode: 'RND-5003-HOP',
            },
            {
              id: 'c50-tx-4',
              timestamp: '2026-12-30 16:12 EST',
              merchantOrParty: 'Caspian Trade -> Vanguard Meridian ("AR Settlement")',
              channel: 'Wire',
              amount: 600000,
              status: 'Flagged',
              referenceCode: 'RND-5004-IN',
              flagId: 'c50-flag-2',
            },
          ],
        },
      },
      {
        id: 'c50-doc-3',
        caseId: 'case-50',
        docType: 'vendor_record',
        title: 'Offshore Shell Vendor Registry Audit (3 Interlocking Entities)',
        issuedDate: '2026-12-31',
        issuer: 'Corporate Beneficial Ownership Desk (Fictional)',
        summary:
          'Reveals Aurelia Freight, Boreal Maritime, and Caspian Trade share one offshore registered agent suite, zero ships or warehouses, and common executive beneficial links.',
        isCrucial: false,
        crossRefIds: ['c50-doc-2'],
        vocabTermIds: ['vendor', 'internal_controls', 'audit_trail'],
        redFlags: [
          {
            id: 'c50-flag-3',
            label: 'All 3 offshore vendors share identical shell agent address and zero assets',
            explanation:
              'Interlocking shell entities controlled behind the same offshore nominee serve strictly as layering conduits.',
            severity: 'medium',
            points: 25,
            fieldRef: 'riskNotes',
          },
        ],
        payload: {
          vendorId: 'SHELL-CLUSTER-50',
          legalName: 'Aurelia Freight / Boreal Maritime / Caspian Trade (Fictional Shells)',
          contactName: 'Offshore Nominee Agent #77 (Shared Proxy)',
          contactEmail: 'admin@offshore-registry-cluster.example',
          phoneFictional: '555-019-5000',
          addressFictional: 'Suite 9B, Harbor Trust Annex (Shared 3-Shell Drop) (Fictional)',
          taxIdMasked: 'FOREIGN-EXEMPT',
          bankRoutingNumber: '026009593 (Correspondent Clearing)',
          bankAccountMasked: '****-5011 / -5022 / -5033',
          onboardedDate: '2026-12-18',
          verifiedBy: 'CFO Executive Bypass',
          riskNotes:
            'Zero physical vessels, trucks, or staff; all 3 entities onboarded Dec 18 under same nominee suite and linked to holding company executives.',
          fieldFlags: {
            riskNotes: 'c50-flag-3',
          },
        },
      },
      {
        id: 'c50-doc-4',
        caseId: 'case-50',
        docType: 'communication',
        title: 'Executive Treasury Override Chat & Auditor Portal Tampering',
        issuedDate: '2026-12-30',
        issuer: 'Encrypted Executive Chat Export (Fictional)',
        summary:
          'Holding company CFO orders the controller to push the $600k Dec 30 clearing loop before 5 PM and masks the outbound leg inside the hijacked external auditor portal.',
        isCrucial: false,
        crossRefIds: ['c50-doc-1', 'c50-doc-2'],
        vocabTermIds: ['account_takeover', 'accounts_receivable', 'internal_controls'],
        redFlags: [
          {
            id: 'c50-flag-4',
            label: 'CFO directs $600k round-trip loop and suppresses outbound audit visibility',
            explanation:
              'Deliberate executive override combined with hijacking the external auditor’s portal view proves intentional financial statement fraud.',
            severity: 'high',
            points: 30,
            fieldRef: 'bodySegments[1]',
          },
        ],
        payload: {
          channel: 'Chat',
          fromDisplay: 'R. Sterling (Fictional Holding CFO)',
          fromAddressOrNumber: 'r.sterling@vanguardmeridian.example',
          toAddressOrNumber: 'controller@vanguardmeridian.example',
          timestamp: '2026-12-30 12:48 EST',
          subject: 'Year-End Cash & AR Snapshot',
          bodySegments: [
            { text: 'Bank covenant test hits at 5:00 PM tomorrow. ' },
            {
              text: 'Fire the $600,000 wire through Aurelia -> Boreal -> Caspian right now so it lands back as settled receivables before close, and use the auditor’s hijacked portal token to hide the outbound leg from the FY2026 export.',
              redFlagId: 'c50-flag-4',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c50-doc-1',
      docBId: 'c50-doc-2',
      prompt:
        'Cross-reference the Consolidated Balance Sheet ($2,400,000 Assets vs $1,100,000 Liabilities + $700,000 Equity) against the Dec 30 Treasury Wire Ledger.',
      mismatchField: 'Inflated $600,000 Balance Sheet cash/asset entry vs. circular $600,000 3-shell wire loop',
      explanation:
        'The $600,000 "AR Settlement" cash line was self-funded by Vanguard Meridian’s own 1:05 PM outbound wire through 3 shell vendors, throwing Assets out of balance by $600,000.',
      mismatchOptions: [
        {
          id: 'c50-opt-1',
          label: 'Dec 30 $600,000 3-shell round-trip loop matches the exact $600,000 Balance Sheet imbalance',
        },
        {
          id: 'c50-opt-2',
          label: 'Treasury account currency is USD',
        },
        {
          id: 'c50-opt-3',
          label: 'Verified operating assets total $1,800,000',
        },
      ],
      correctMismatchOptionId: 'c50-opt-1',
    },
    timelineEvents: [
      {
        id: 'c50-tl-1',
        timestampIso: '2026-12-30T12:48:00Z',
        displayTime: 'Dec 30, 12:48 PM',
        label: 'Holding CFO instructs controller to run $600k round-trip shell loop before 5 PM',
        sourceDocId: 'c50-doc-4',
        correctOrderIndex: 0,
      },
      {
        id: 'c50-tl-2',
        timestampIso: '2026-12-30T13:05:00Z',
        displayTime: 'Dec 30, 1:05 PM',
        label: '$600,000 leaves Vanguard Meridian into Aurelia -> Boreal -> Caspian shells',
        sourceDocId: 'c50-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c50-tl-3',
        timestampIso: '2026-12-30T16:12:00Z',
        displayTime: 'Dec 30, 4:12 PM',
        label: '$600,000 returns from Caspian Trade booked as "Overdue Receivable Settlement"',
        sourceDocId: 'c50-doc-2',
        correctOrderIndex: 2,
      },
      {
        id: 'c50-tl-4',
        timestampIso: '2026-12-31T17:00:00Z',
        displayTime: 'Dec 31, 5:00 PM',
        label: 'Consolidated Balance Sheet closes with $2,400,000 Assets out of balance by $600,000',
        sourceDocId: 'c50-doc-1',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c50-ip-1',
        timestamp: '2026-12-30 12:45 EST',
        usernameOrAccount: 'r.sterling@vanguardmeridian.example',
        ipAddress: '10.95.2.10',
        claimedLocation: 'Executive Treasury Suite',
        deviceSummary: 'CFO Workstation',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Initiated $600,000 Aurelia Freight wire override.',
      },
      {
        id: 'c50-ip-2',
        timestamp: '2026-12-30 16:30 EST',
        usernameOrAccount: 'ext_auditor_readonly@vanguardmeridian.example',
        ipAddress: '203.0.113.99',
        claimedLocation: 'Unauthorized Spoofed Proxy',
        deviceSummary: 'API Export Tampering Script',
        status: 'MFA Bypassed',
        isMalicious: true,
        threatIntelNote: 'Hijacked external auditor portal session to strip outbound shell wires from audit feed.',
      },
    ],
    equationCheck: {
      equationType: 'accounting',
      prompt:
        'Audit Vanguard Meridian’s FY2026 Consolidated Balance Sheet: Assets ($2,400,000) vs Liabilities ($1,100,000) + Equity ($700,000). Enter the exact dollar discrepancy.',
      prefill: { assets: 2400000, liabilities: 1100000, equity: 700000 },
      expectedDiscrepancy: 600000,
    },
    crucialEvidenceIds: ['c50-doc-1', 'c50-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Three shipping customers paid off overdue logistics invoices on December 30.',
          },
          {
            id: 'b',
            text: 'Holding company executives bounced $600,000 through 3 interlocking offshore shells on Dec 30 to erase overdue receivables and inflate cash Assets, creating a $600,000 Balance Sheet imbalance.',
          },
          {
            id: 'c',
            text: 'A currency conversion error overstated fleet assets by $60,000.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'The $600,000 Dec 30 wire loop cycled the company’s own cash back into Assets while leaving Liabilities + Equity at $1,800,000.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'An external shipping port doubled harbor tariffs overnight.',
          },
          {
            id: 'b',
            text: 'The payroll system accidentally duplicated December bonuses.',
          },
          {
            id: 'c',
            text: 'Executives onboarded 3 linked offshore shell vendors under CFO bypass, routed $600,000 through all three in 3 hours, and hijacked the auditor portal to hide the outbound wire.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Shell layering combined with executive overrides and auditor portal tampering obscured the round-trip transaction.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'The $600,000 Balance Sheet gap ($2.4M vs $1.8M), the 3-hour Dec 30 wire chain across 3 shared-address shells, and the CFO override chat.',
          },
          {
            id: 'b',
            text: 'The verified $1,800,000 operating assets line alone.',
          },
          {
            id: 'c',
            text: 'The company’s logistics industry classification.',
          },
        ],
        correctOptionId: 'a',
        explanation:
          'All four documents and the $600,000 accounting equation discrepancy corroborate the round-trip scheme.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'Independent third-party ocean freight carriers.',
          },
          {
            id: 'b',
            text: 'Holding CFO R. Sterling and colluding treasury/controller insiders using 3 offshore shell entities and hijacked auditor portal access.',
          },
          {
            id: 'c',
            text: 'The external CPA audit team.',
          },
        ],
        correctOptionId: 'b',
        explanation:
          'Holding company executives orchestrated both the 3-shell wire loop and the auditor portal tampering.',
      },
    ],
    recommendedControlIds: ['regular_audits', 'bank_reconciliation', 'separation_of_duties'],
    postCaseBreakdown: {
      whatOccurred:
        'A $600,000 year-end round-trip shell layering fraud designed to mask overdue receivables, inflate cash Assets, and pass bank covenant tests.',
      howItWorks:
        'Executives wire company cash through a chain of controlled offshore shell companies on Dec 30 so it returns hours later labeled as customer collections, distorting Assets against Liabilities + Equity.',
      businessPrevention:
        'Enforce independent board audit committees, prohibit CFO overrides on vendor onboarding, require direct bank-feed access for external auditors, and scrutinize all Dec 28–31 round-number wires.',
      onlineUserPrevention:
        'When reviewing corporate financials, always verify that Assets equal Liabilities + Equity, watch for sudden year-end receivable drops paired with unverified "settlements," and check related-party footnotes.',
    },
  },
];
