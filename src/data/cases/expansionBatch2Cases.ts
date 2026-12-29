import type { CaseDefinition } from '@/types';

export const EXPANSION_BATCH_2_CASES: CaseDefinition[] = [
  // =========================================================================
  // CASE 27 — Tier 1 | Personal Finance | Fake Tech-Support Antivirus Renewal
  // =========================================================================
  {
    id: 'case-27',
    caseNumber: 27,
    slug: 'case-27',
    title: 'Case #27: The Fake Tech-Support Antivirus Renewal',
    difficulty: 1,
    fraudPillar: 'personal_finance',
    fraudSubTypes: ['Tech Support Vishing', 'Gift Card Over-Refund Scam'],
    cyberVectors: ['ai_impersonation'],
    targetTimeSec: 360,
    basePoints: 450,
    briefing: {
      hook: 'Retired teacher Evelyn Harper saw a loud full-screen browser warning claiming her antivirus expired, then stayed on the phone with a "security refund specialist" who walked her into buying $1,500 in retail gift cards.',
      victimOrOrgName: 'Evelyn Harper (Fictional Retired Teacher)',
      roleContext: 'Junior Fraud Sleuth — Elder & Consumer Protection Desk',
      objective:
        'Audit the tech-support call transcript, store gift-card receipt, bank statement, and remote-session IP log to expose the fake "over-refund" theater.',
      finnickTip:
        'Real tech companies never ask for retail gift cards—and check the bank statement to see if any "refund" ever actually arrived!',
    },
    documents: [
      {
        id: 'c27-doc-1',
        caseId: 'case-27',
        docType: 'communication',
        title: 'Pop-Up Alert & Vishing Call Transcript',
        issuedDate: '2026-11-04',
        issuer: 'ShieldGuard Support Desk (Spoofed)',
        summary: 'Transcript of the browser warning phone call directing Evelyn to buy gift cards.',
        isCrucial: true,
        crossRefIds: ['c27-doc-2', 'c27-doc-3'],
        vocabTermIds: ['vishing', 'account_takeover'],
        redFlags: [
          {
            id: 'c27-flag-1',
            label: 'Unverified remote-access request + fake "over-refund" HTML screen',
            explanation:
              'Scammers edit local browser HTML during a remote screen-share to make it look like they accidentally refunded $1,850 instead of $350.',
            severity: 'high',
            points: 30,
            fieldRef: 'bodySegments[1]',
          },
          {
            id: 'c27-flag-2',
            label: 'Demand to repay $1,500 using retail gift card PINs',
            explanation:
              'No legitimate bank or software vendor collects refunds or settlements through untraceable store gift cards.',
            severity: 'high',
            points: 30,
            fieldRef: 'bodySegments[3]',
          },
        ],
        payload: {
          channel: 'Voice Transcript',
          fromDisplay: 'Agent Marcus — ShieldGuard Billing (Spoofed)',
          fromAddressOrNumber: '+1-800-555-0194 (Spoofed VoIP)',
          toAddressOrNumber: 'Evelyn Harper (+1-555-0142)',
          timestamp: '2026-11-04 13:18 EST',
          subject: 'Urgent Antivirus Auto-Renewal Refund Case #SG-4490',
          bodySegments: [
            {
              text: 'Caller: "Ma’am, our system auto-billed $350 for ShieldGuard Pro. Open our support portal so I can issue your cancellation refund." ',
            },
            {
              text: 'Caller: "Oh no! My finger slipped during remote access and I accidentally wired $1,850 into your checking screen—look at your balance!"',
              redFlagId: 'c27-flag-1',
            },
            {
              text: ' Evelyn: "I see $1,850 added on my screen, how do I send the extra $1,500 back?" ',
            },
            {
              text: 'Caller: "Do not call the bank—my job is on the line. Drive to CornerMart right now, buy three $500 Game & Retail gift cards, and read me the scratch-off PINs."',
              redFlagId: 'c27-flag-2',
            },
          ],
          links: [
            {
              displayText: 'https://shieldguard-help.example/remote',
              actualHref: 'http://remote-assist-drop.example/session',
              redFlagId: 'c27-flag-1',
            },
          ],
        },
      },
      {
        id: 'c27-doc-2',
        caseId: 'case-27',
        docType: 'receipt',
        title: 'CornerMart Prepaid Gift Card Receipt',
        issuedDate: '2026-11-04',
        issuer: 'CornerMart Store #118 (Fictional)',
        summary: 'Point-of-sale receipt for three $500 prepaid gift cards purchased with debit.',
        isCrucial: true,
        crossRefIds: ['c27-doc-1', 'c27-doc-3'],
        vocabTermIds: ['receipt', 'transaction'],
        redFlags: [
          {
            id: 'c27-flag-3',
            label: 'Three maximum-value ($500) gift cards bought in one urgent trip',
            explanation:
              'High-value multi-card purchases are the hallmark of gift-card coercion scams because card PINs liquidate instantly.',
            severity: 'high',
            points: 25,
            fieldRef: 'items[0]',
          },
        ],
        payload: {
          receiptNumber: 'CM-884201',
          merchantName: 'CornerMart Superstore (Fictional)',
          merchantDomainOrAddress: '410 Maple Ave, Springfield',
          timestamp: '2026-11-04 14:05 EST',
          paymentMethod: 'Debit Card',
          last4: '6190',
          items: [
            {
              name: 'ApexPlay Digital Gift Card ($500 x 3)',
              price: 1500,
              flagId: 'c27-flag-3',
            },
            {
              name: 'Reusable Canvas Tote Bag',
              price: 2.5,
            },
          ],
          totalPaid: 1502.5,
          authorizationCode: 'AUTH-77219',
        },
      },
      {
        id: 'c27-doc-3',
        caseId: 'case-27',
        docType: 'bank_statement',
        title: 'Heartland Savings & Checking Statement',
        issuedDate: '2026-11-05',
        issuer: 'Heartland Community Credit Union (Fictional)',
        summary: 'Official bank ledger confirming zero incoming refund credit before the $1,502.50 debit.',
        isCrucial: true,
        crossRefIds: ['c27-doc-1', 'c27-doc-2'],
        vocabTermIds: ['bank_reconciliation', 'assets'],
        redFlags: [
          {
            id: 'c27-flag-4',
            label: 'Zero $1,850 incoming refund deposit on official bank ledger',
            explanation:
              'The supposed "$1,850 over-refund" existed only on the tampered browser screen, while the $1,502.50 debit is real money gone.',
            severity: 'high',
            points: 30,
            fieldRef: 'entries[2]',
          },
        ],
        payload: {
          bankName: 'Heartland Community Credit Union (Fictional)',
          accountHolder: 'Evelyn Harper',
          accountNumberMasked: '****-6190',
          routingNumber: '071000013 (Fictional)',
          periodStart: '2026-11-01',
          periodEnd: '2026-11-05',
          openingBalance: 4200,
          closingBalance: 2635.5,
          entries: [
            {
              id: 'c27-bs-1',
              date: '2026-11-02',
              description: 'Springfield Pharmacy — Prescription',
              type: 'debit',
              amount: 62,
              balanceAfter: 4138,
            },
            {
              id: 'c27-bs-2',
              date: '2026-11-04',
              description: 'NO CREDIT POSTED — ShieldGuard Refund ($0.00)',
              type: 'credit',
              amount: 0,
              balanceAfter: 4138,
              flagId: 'c27-flag-4',
            },
            {
              id: 'c27-bs-3',
              date: '2026-11-04',
              description: 'CORNERMART #118 DEBIT PURCHASE',
              type: 'debit',
              amount: 1502.5,
              balanceAfter: 2635.5,
              flagId: 'c27-flag-4',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c27-doc-1',
      docBId: 'c27-doc-3',
      prompt:
        'Compare the caller’s "$1,850 over-refund" claim in the transcript with Evelyn’s official bank statement.',
      mismatchField: 'Missing $1,850 refund credit on official bank ledger',
      explanation:
        'The scammer claimed $1,850 had been wired into Evelyn’s account, but the official Heartland Credit Union statement shows $0.00 refunded while $1,502.50 left via debit.',
      mismatchOptions: [
        { id: 'c27-opt-1', label: '$62.00 Springfield Pharmacy prescription' },
        { id: 'c27-opt-2', label: 'Claimed $1,850 refund vs. $0.00 posted on bank ledger' },
        { id: 'c27-opt-3', label: '$2.50 reusable canvas tote bag fee' },
      ],
      correctMismatchOptionId: 'c27-opt-2',
    },
    timelineEvents: [
      {
        id: 'c27-tl-1',
        timestampIso: '2026-11-04T13:12:00Z',
        displayTime: 'Nov 4, 1:12 PM',
        label: 'Full-screen fake antivirus pop-up freezes Evelyn’s browser',
        sourceDocId: 'c27-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c27-tl-2',
        timestampIso: '2026-11-04T13:25:00Z',
        displayTime: 'Nov 4, 1:25 PM',
        label: 'Remote support tool connects and displays fake $1,850 over-refund HTML',
        sourceDocId: 'c27-doc-1',
        correctOrderIndex: 1,
      },
      {
        id: 'c27-tl-3',
        timestampIso: '2026-11-04T14:05:00Z',
        displayTime: 'Nov 4, 2:05 PM',
        label: 'Evelyn buys $1,500 in gift cards at CornerMart and reads PINs on phone',
        sourceDocId: 'c27-doc-2',
        correctOrderIndex: 2,
      },
      {
        id: 'c27-tl-4',
        timestampIso: '2026-11-05T08:30:00Z',
        displayTime: 'Nov 5, 8:30 AM',
        label: 'Bank statement confirms $0.00 refund arrived and $1,502.50 was debited',
        sourceDocId: 'c27-doc-3',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c27-ip-1',
        timestamp: '2026-11-04 09:40 EST',
        usernameOrAccount: 'eharper_home',
        ipAddress: '10.14.22.8',
        claimedLocation: 'Springfield Home Fiber',
        deviceSummary: 'Windows 11 Desktop — Edge',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Normal morning banking check by account owner.',
      },
      {
        id: 'c27-ip-2',
        timestamp: '2026-11-04 13:21 EST',
        usernameOrAccount: 'remote_agent_sg',
        ipAddress: '198.51.100.77',
        claimedLocation: 'Offshore Call-Center Relay',
        deviceSummary: 'Remote Screen-Share Client v4.2',
        status: 'Success',
        isMalicious: true,
        threatIntelNote:
          'Unauthorized remote-access relay connected to blank the screen and edit local HTML balance text.',
      },
    ],
    crucialEvidenceIds: ['c27-doc-1', 'c27-doc-2', 'c27-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'CornerMart overcharged Evelyn for groceries by mistake.' },
          {
            id: 'b',
            text: 'Fake tech-support scammers staged an imaginary $1,850 over-refund and coerced Evelyn into sending $1,500 in gift cards.',
          },
          { id: 'c', text: 'Heartland Credit Union canceled Evelyn’s antivirus subscription.' },
        ],
        correctOptionId: 'b',
        explanation:
          'No refund ever entered her real bank account; the scammers used gift cards to extract $1,500.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'A fake browser pop-up led to a vishing call and remote screen-share where the caller altered page HTML to fake a deposit.',
          },
          { id: 'b', text: 'A thief stole Evelyn’s debit card out of her mailbox.' },
          { id: 'c', text: 'Evelyn accidentally typed an extra zero on a paper check.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Combining a scareware pop-up, voice coaching, and HTML inspection theater creates the illusion of an accidental over-refund.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'The $62.00 Springfield Pharmacy charge on November 2.' },
          { id: 'b', text: 'Evelyn’s morning Edge login from 10.14.22.8.' },
          {
            id: 'c',
            text: 'The call transcript demanding gift card PINs, the $1,500 CornerMart gift card receipt, and $0.00 refund on the bank statement.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Cross-referencing the call transcript and receipt against the $0.00 bank credit proves the over-refund was fabricated.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'The CornerMart cashier who sold the tote bag.' },
          {
            id: 'b',
            text: 'An external tech-support vishing syndicate operating via spoofed VoIP and remote IP 198.51.100.77.',
          },
          { id: 'c', text: 'Springfield Pharmacy’s billing processor.' },
        ],
        correctOptionId: 'b',
        explanation:
          'The external VoIP caller and remote-session relay at 198.51.100.77 orchestrated the entire scam.',
      },
    ],
    recommendedControlIds: ['access_restrictions', 'bank_reconciliation'],
    postCaseBreakdown: {
      whatOccurred:
        'Evelyn lost $1,500 in a classic tech-support refund scam after callers faked an $1,850 deposit on her screen.',
      howItWorks:
        'Scareware browser pop-ups mimic OS warnings and supply a fake support number. Once granted remote desktop access, scammers blank the screen or edit webpage HTML to show an inflated deposit, then guilt the victim into "returning" the difference with untraceable gift cards.',
      businessPrevention:
        'Retailers place fraud warning signage and POS velocity limits on high-value gift card purchases, while browsers block known tech-support scareware domains.',
      onlineUserPrevention:
        'Close fullscreen browser warnings with Ctrl+W or Force Quit, never grant remote access to unsolicited callers, and never buy gift cards to repay anyone.',
    },
  },

  // =========================================================================
  // CASE 28 — Tier 1 | Investment | The Overpriced Gold Vault Certificate
  // =========================================================================
  {
    id: 'case-28',
    caseNumber: 28,
    slug: 'case-28',
    title: 'Case #28: The Overpriced Gold Vault Certificate',
    difficulty: 1,
    fraudPillar: 'investment',
    fraudSubTypes: ['Precious Metals Markup Fraud', 'Unregistered Vault Certificate'],
    cyberVectors: ['phishing_smishing_vishing'],
    targetTimeSec: 380,
    basePoints: 475,
    briefing: {
      hook: 'Young saver Owen Park answered an urgent retirement-protection ad and wired $5,800 for "IRA Gold Certificates" that supposedly hold 1.6 oz of bullion—yet spot gold value is only $4,000 and no vault serials exist.',
      victimOrOrgName: 'Owen Park (Fictional Young Saver)',
      roleContext: 'Junior Fraud Sleuth — Retail Investment & Commodity Desk',
      objective:
        'Examine the dealer invoice, payment receipt, and vendor compliance profile to uncover the 45% hidden markup and missing bullion vault verification.',
      finnickTip:
        'Compare the spot bullion value ($4,000) against the $5,800 invoice total, and check whether the "vault depository" holds an actual license!',
    },
    documents: [
      {
        id: 'c28-doc-1',
        caseId: 'case-28',
        docType: 'invoice',
        title: 'Sovereign Peak Bullion Invoice #SP-904',
        issuedDate: '2026-11-08',
        issuer: 'Sovereign Peak Metals LLC (Fictional)',
        summary: 'Invoice charging $5,800 for unallocated "IRA Gold Vault Certificates".',
        isCrucial: true,
        crossRefIds: ['c28-doc-2', 'c28-doc-3'],
        vocabTermIds: ['invoice', 'assets'],
        redFlags: [
          {
            id: 'c28-flag-1',
            label: '45% hidden spread markup ($1,800 fee above $4,000 spot value)',
            explanation:
              'Legitimate bullion dealers charge 2%–5% over spot price; a 45% markup ($5,800 vs. $4,000 spot) traps investors in an immediate huge loss.',
            severity: 'high',
            points: 35,
            fieldRef: 'lineItems[0]',
          },
          {
            id: 'c28-flag-2',
            label: 'No gold bar serial numbers or custodian vault receipt listed',
            explanation:
              'Unallocated paper certificates with no bar serials or regulated custodian ID cannot prove any physical gold was ever purchased.',
            severity: 'high',
            points: 30,
            fieldRef: 'lineItems[1]',
          },
        ],
        payload: {
          invoiceNumber: 'SP-904',
          vendorId: 'VND-SP-904',
          vendorName: 'Sovereign Peak Metals LLC (Fictional)',
          billTo: 'Owen Park (Self-Directed Savings)',
          issueDate: '2026-11-08',
          dueDate: '2026-11-08',
          paymentTerms: 'Immediate Wire Only — Non-Refundable',
          bankRoutingNumber: '021000021 (Fictional)',
          bankAccountMasked: '****-8834',
          lineItems: [
            {
              description:
                '1.60 oz Gold Spot Equivalent ($2,500/oz spot = $4,000 bullion) — Exclusive Collector Certificate',
              qty: 1,
              unitPrice: 5450,
              total: 5450,
              flagId: 'c28-flag-1',
            },
            {
              description: 'Insured Federal Bullion Depository #8841 Paper Storage Fee (No Serial Listed)',
              qty: 1,
              unitPrice: 350,
              total: 350,
              flagId: 'c28-flag-2',
            },
          ],
          subtotal: 5800,
          tax: 0,
          totalAmount: 5800,
        },
      },
      {
        id: 'c28-doc-2',
        caseId: 'case-28',
        docType: 'receipt',
        title: 'Outgoing Wire Confirmation Receipt',
        issuedDate: '2026-11-08',
        issuer: 'Metro Online Bank (Fictional)',
        summary: 'Confirmation of $5,800 wire sent after high-pressure phone pitch.',
        isCrucial: false,
        crossRefIds: ['c28-doc-1'],
        vocabTermIds: ['receipt', 'transaction'],
        redFlags: [],
        payload: {
          receiptNumber: 'WIR-55102',
          merchantName: 'Sovereign Peak Metals LLC (Fictional)',
          merchantDomainOrAddress: 'sales@sovereign-peak-gold.example',
          timestamp: '2026-11-08 16:45 EST',
          paymentMethod: 'Domestic Wire Transfer',
          last4: '2041',
          items: [
            {
              name: 'IRA Gold Vault Certificate Purchase (Inv #SP-904)',
              price: 5800,
            },
          ],
          totalPaid: 5800,
          authorizationCode: 'FEDWIRE-99410',
        },
      },
      {
        id: 'c28-doc-3',
        caseId: 'case-28',
        docType: 'vendor_record',
        title: 'Dealer & Depository Registry Check',
        issuedDate: '2026-11-10',
        issuer: 'State Financial & Commodities Registry (Fictional)',
        summary: 'Compliance lookup revealing unlicensed vault claims and a virtual P.O. drop.',
        isCrucial: true,
        crossRefIds: ['c28-doc-1'],
        vocabTermIds: ['vendor', 'audit_trail'],
        redFlags: [
          {
            id: 'c28-flag-3',
            label: 'Depository #8841 does not exist; address is a strip-mall mail drop',
            explanation:
              'The dealer operates from a rented virtual mailbox and holds zero commodities broker or depository licenses.',
            severity: 'high',
            points: 35,
            fieldRef: 'riskNotes',
          },
        ],
        payload: {
          vendorId: 'VND-SP-904',
          legalName: 'Sovereign Peak Metals LLC (Fictional)',
          contactName: 'Derek Vance (Unlicensed Boiler-Room Agent)',
          contactEmail: 'compliance@sovereign-peak-gold.example',
          phoneFictional: '+1-888-555-0171',
          addressFictional: '902 Commerce Strip Ste 4B (Virtual Mail Drop)',
          taxIdMasked: '**-***7712',
          bankRoutingNumber: '021000021 (Fictional)',
          bankAccountMasked: '****-8834',
          onboardedDate: '2026-10-19',
          verifiedBy: 'Registry Investigator Desk',
          riskNotes:
            'WARNING: Depository #8841 is fabricated. No IRA custodian agreement or commodities license on file.',
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c28-doc-1',
      docBId: 'c28-doc-3',
      prompt:
        'Cross-check the Depository & Storage claims on Invoice #SP-904 against the State Registry Vendor Record.',
      mismatchField: 'Fabricated Depository #8841 & unlicensed mail-drop operator',
      explanation:
        'The invoice bills $350 for "Insured Federal Bullion Depository #8841", whereas the official registry confirms Depository #8841 does not exist and Sovereign Peak operates out of a strip-mall mail drop.',
      mismatchOptions: [
        { id: 'c28-opt-1', label: 'Fabricated Depository #8841 & unlicensed mail-drop operator' },
        { id: 'c28-opt-2', label: 'Invoice due date matching the issue date' },
        { id: 'c28-opt-3', label: 'Zero sales tax line item' },
      ],
      correctMismatchOptionId: 'c28-opt-1',
    },
    timelineEvents: [
      {
        id: 'c28-tl-1',
        timestampIso: '2026-10-19T10:00:00Z',
        displayTime: 'Oct 19, 10:00 AM',
        label: 'Sovereign Peak Metals LLC registers using a virtual mail drop',
        sourceDocId: 'c28-doc-3',
        correctOrderIndex: 0,
      },
      {
        id: 'c28-tl-2',
        timestampIso: '2026-11-08T15:30:00Z',
        displayTime: 'Nov 8, 3:30 PM',
        label: 'Boiler-room salesperson pressures Owen with fake crash alert and sends Invoice #SP-904',
        sourceDocId: 'c28-doc-1',
        correctOrderIndex: 1,
      },
      {
        id: 'c28-tl-3',
        timestampIso: '2026-11-08T16:45:00Z',
        displayTime: 'Nov 8, 4:45 PM',
        label: 'Owen wires $5,800 for $4,000 worth of unverified paper certificates',
        sourceDocId: 'c28-doc-2',
        correctOrderIndex: 2,
      },
      {
        id: 'c28-tl-4',
        timestampIso: '2026-11-10T11:15:00Z',
        displayTime: 'Nov 10, 11:15 AM',
        label: 'Registry check exposes nonexistent Depository #8841 and missing license',
        sourceDocId: 'c28-doc-3',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c28-ip-1',
        timestamp: '2026-11-08 15:10 EST',
        usernameOrAccount: 'opark_savings',
        ipAddress: '10.33.9.14',
        claimedLocation: 'Seattle Apartment Wi-Fi',
        deviceSummary: 'iPhone 16 — Mobile Browser',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Owen clicked a sponsored retirement-fear ad and submitted his phone number.',
      },
      {
        id: 'c28-ip-2',
        timestamp: '2026-11-08 15:28 EST',
        usernameOrAccount: 'boiler_portal_sp',
        ipAddress: '203.0.113.88',
        claimedLocation: 'Unregistered VoIP Marketing Hub',
        deviceSummary: 'Automated Dialer & Invoice Portal',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Generated Invoice #SP-904 with 45% hidden markup and fake depository ID.',
      },
    ],
    crucialEvidenceIds: ['c28-doc-1', 'c28-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Owen paid $5,800 for unverified "Gold Certificates" carrying a 45% hidden markup and zero real vault serials.',
          },
          { id: 'b', text: 'Owen bought 1.6 oz of gold directly from a licensed federal mint at spot price.' },
          { id: 'c', text: 'Metro Online Bank lost a $350 wire fee in transit.' },
        ],
        correctOptionId: 'a',
        explanation:
          'He paid $5,800 for $4,000 of stated gold equivalent with no bar serial numbers or real depository.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'An authorized IRA custodian adjusted quarterly gold spot prices.' },
          { id: 'b', text: 'Someone forged Owen’s signature on a paper check.' },
          {
            id: 'c',
            text: 'High-pressure fear sales tactics rushed Owen into wiring funds before checking spot prices or depository licensing.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Urgency and wire-only payment terms kept Owen from verifying the dealer or the 45% markup.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Owen’s iPhone login on his apartment Wi-Fi.' },
          {
            id: 'b',
            text: 'Invoice #SP-904 showing $5,800 vs. $4,000 spot gold and no serials, plus the registry record flagging Depository #8841 as fake.',
          },
          { id: 'c', text: 'The wire confirmation timestamp at 4:45 PM.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Invoice math and the official registry lookup prove both the 45% gouging markup and fake storage vault.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'Sovereign Peak Metals LLC, an unlicensed mail-drop precious-metals dealer.',
          },
          { id: 'b', text: 'Metro Online Bank’s wire compliance team.' },
          { id: 'c', text: 'Owen’s apartment internet provider.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Sovereign Peak Metals LLC issued the inflated invoice and fabricated Depository #8841.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'regular_audits'],
    postCaseBreakdown: {
      whatOccurred:
        'Owen wired $5,800 for paper "Gold Certificates" worth at most $4,000 at spot—backed by a fake depository ID and zero serial numbers.',
      howItWorks:
        'Predatory precious-metals dealers use fear-based ads to push "exclusive" gold IRAs or certificates, charging 30%–50% hidden markups and citing impressive-sounding vault numbers that do not exist.',
      businessPrevention:
        'Financial regulators and custodians require independent bullion bar serial audits, verified depository insurance, and clear fee-disclosure sheets showing the exact percentage spread over spot price.',
      onlineUserPrevention:
        'Always compare total price per ounce against live spot gold prices, insist on audited bar serial numbers with an approved custodian, and walk away from "wire today" high-pressure pitches.',
    },
  },

  // =========================================================================
  // CASE 29 — Tier 2 | Business Accounting | Split-Purchase Approval Bypass
  // =========================================================================
  {
    id: 'case-29',
    caseNumber: 29,
    slug: 'case-29',
    title: 'Case #29: Split-Purchase Approval Threshold Bypass',
    difficulty: 2,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Split-Purchase Policy Evasion', 'Unauthorized Capital Spend'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 400,
    basePoints: 500,
    briefing: {
      hook: 'Northstar Youth Science Museum requires dual-director sign-off for any spend at or above $2,500. Yet an unapproved $9,600 planetarium AV upgrade slipped through as four identical $2,400 same-day charges.',
      victimOrOrgName: 'Northstar Youth Science Museum (Fictional)',
      roleContext: 'Staff Forensic Auditor — Nonprofit Procurement & Controls',
      objective:
        'Inspect the purchase order log, vendor split-billing invoice, and events coordinator expense report to prove intentional threshold splitting.',
      finnickTip:
        'Four $2,400 charges on the same day to the same AV vendor equal $9,600—just $100 below the $2,500 dual-signature limit on each slice!',
    },
    documents: [
      {
        id: 'c29-doc-1',
        caseId: 'case-29',
        docType: 'purchase_order',
        title: 'Museum AV Upgrade Purchase Order #PO-412',
        issuedDate: '2026-11-11',
        issuer: 'Northstar Procurement Desk (Fictional)',
        summary: 'PO record showing a $9,600 AV upgrade request flagged "REJECTED — Needs Board Dual Sign-Off".',
        isCrucial: true,
        crossRefIds: ['c29-doc-2', 'c29-doc-3'],
        vocabTermIds: ['purchase_order', 'internal_controls'],
        redFlags: [
          {
            id: 'c29-flag-1',
            label: 'Single-signature cap ($2,500) exceeded by rejected $9,600 AV request',
            explanation:
              'The museum director explicitly denied single-signature approval for the $9,600 AV overhaul on Nov 11.',
            severity: 'high',
            points: 30,
            fieldRef: 'items[0]',
          },
        ],
        payload: {
          poNumber: 'PO-412 (DENIED / UNAPPROVED)',
          requestedBy: 'Tessa Lin — Events Coordinator',
          approvedBy: 'REJECTED — Requires Dual Director Sign-Off (>= $2,500)',
          department: 'Public Events & Planetarium',
          vendorName: 'LumenStage AV Solutions (Fictional)',
          orderDate: '2026-11-11',
          expectedDeliveryDate: '2026-11-18',
          items: [
            {
              sku: 'AV-PROJ-9600',
              description: '4K Planetarium Laser Projector & Mixing Console Bundle',
              qty: 1,
              unitPrice: 9600,
              total: 9600,
              flagId: 'c29-flag-1',
            },
          ],
          totalAuthorized: 0,
        },
      },
      {
        id: 'c29-doc-2',
        caseId: 'case-29',
        docType: 'invoice',
        title: 'LumenStage Consolidated Split-Invoice Log',
        issuedDate: '2026-11-12',
        issuer: 'LumenStage AV Solutions (Fictional)',
        summary: 'Vendor billing summary breaking the $9,600 AV bundle into four $2,400 same-day invoices.',
        isCrucial: true,
        crossRefIds: ['c29-doc-1', 'c29-doc-3'],
        vocabTermIds: ['invoice', 'billing_scheme'],
        redFlags: [
          {
            id: 'c29-flag-2',
            label: 'Four identical $2,400 same-day invoices for one $9,600 AV bundle',
            explanation:
              'Splitting a single $9,600 purchase into four $2,400 slices (each $100 under the $2,500 limit) bypasses automated dual-approval checks.',
            severity: 'high',
            points: 35,
            fieldRef: 'lineItems[0]',
          },
        ],
        payload: {
          invoiceNumber: 'LS-881-A/B/C/D',
          vendorId: 'VND-LUMEN-29',
          vendorName: 'LumenStage AV Solutions (Fictional)',
          billTo: 'Northstar Youth Science Museum — Events Dept',
          issueDate: '2026-11-12',
          dueDate: '2026-11-12',
          paymentTerms: 'Same-Day Card / Split Batch per Client Request',
          bankRoutingNumber: '121000358 (Fictional)',
          bankAccountMasked: '****-4019',
          lineItems: [
            {
              description: 'Inv #LS-881A: Planetarium AV Phase 1 (Split Batch 1/4)',
              qty: 1,
              unitPrice: 2400,
              total: 2400,
              flagId: 'c29-flag-2',
            },
            {
              description: 'Inv #LS-881B: Planetarium AV Phase 2 (Split Batch 2/4)',
              qty: 1,
              unitPrice: 2400,
              total: 2400,
              flagId: 'c29-flag-2',
            },
            {
              description: 'Inv #LS-881C: Planetarium AV Phase 3 (Split Batch 3/4)',
              qty: 1,
              unitPrice: 2400,
              total: 2400,
              flagId: 'c29-flag-2',
            },
            {
              description: 'Inv #LS-881D: Planetarium AV Phase 4 (Split Batch 4/4)',
              qty: 1,
              unitPrice: 2400,
              total: 2400,
              flagId: 'c29-flag-2',
            },
          ],
          subtotal: 9600,
          tax: 0,
          totalAmount: 9600,
        },
      },
      {
        id: 'c29-doc-3',
        caseId: 'case-29',
        docType: 'expense_report',
        title: 'Events Dept Card Reconciliation #ER-290',
        issuedDate: '2026-11-13',
        issuer: 'Northstar Expense Portal (Fictional)',
        summary: 'Self-approved P-card log listing four same-day $2,400 transactions.',
        isCrucial: true,
        crossRefIds: ['c29-doc-1', 'c29-doc-2'],
        vocabTermIds: ['expense_reimbursement', 'segregation_of_duties'],
        redFlags: [
          {
            id: 'c29-flag-3',
            label: 'Coordinator self-approved four consecutive $2,400 charges on Nov 12',
            explanation:
              'Using a department P-card on four split invoices allowed Tessa Lin to spend $9,600 without director sign-off.',
            severity: 'high',
            points: 30,
            fieldRef: 'lineItems[0]',
          },
        ],
        payload: {
          reportId: 'ER-290',
          employeeId: 'EMP-108',
          employeeName: 'Tessa Lin',
          department: 'Public Events & Planetarium',
          submissionDate: '2026-11-13',
          managerReviewer: 'Self-Approved Under $2,500 Policy Rule',
          lineItems: [
            {
              date: '2026-11-12',
              category: 'AV Supplies',
              description: 'LumenStage #LS-881A — AV Cable & Mounts',
              amount: 2400,
              receiptId: 'LS-881A',
              businessPurpose: 'Planetarium Night Event',
              flagId: 'c29-flag-3',
            },
            {
              date: '2026-11-12',
              category: 'AV Supplies',
              description: 'LumenStage #LS-881B — Optics Module',
              amount: 2400,
              receiptId: 'LS-881B',
              businessPurpose: 'Planetarium Night Event',
              flagId: 'c29-flag-3',
            },
            {
              date: '2026-11-12',
              category: 'AV Supplies',
              description: 'LumenStage #LS-881C — Audio Routing',
              amount: 2400,
              receiptId: 'LS-881C',
              businessPurpose: 'Planetarium Night Event',
              flagId: 'c29-flag-3',
            },
            {
              date: '2026-11-12',
              category: 'AV Supplies',
              description: 'LumenStage #LS-881D — Console Calibration',
              amount: 2400,
              receiptId: 'LS-881D',
              businessPurpose: 'Planetarium Night Event',
              flagId: 'c29-flag-3',
            },
          ],
          totalClaimed: 9600,
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c29-doc-1',
      docBId: 'c29-doc-2',
      prompt:
        'Compare the rejected $9,600 Purchase Order (#PO-412) with LumenStage’s four $2,400 same-day invoices.',
      mismatchField: 'Single denied $9,600 PO split into 4 x $2,400 invoices',
      explanation:
        'PO-412 was denied because $9,600 exceeded the $2,500 single-signer threshold; the very next day, the vendor issued four $2,400 split invoices totaling the exact $9,600.',
      mismatchOptions: [
        { id: 'c29-opt-1', label: 'Department name listed on the purchase order' },
        { id: 'c29-opt-2', label: 'Expected delivery date of November 18' },
        { id: 'c29-opt-3', label: 'Rejected $9,600 PO bypassed via four $2,400 same-day invoices' },
      ],
      correctMismatchOptionId: 'c29-opt-3',
    },
    timelineEvents: [
      {
        id: 'c29-tl-1',
        timestampIso: '2026-11-11T10:00:00Z',
        displayTime: 'Nov 11, 10:00 AM',
        label: 'PO-412 for $9,600 AV upgrade is rejected for lacking dual-director sign-off',
        sourceDocId: 'c29-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c29-tl-2',
        timestampIso: '2026-11-12T14:05:00Z',
        displayTime: 'Nov 12, 2:05 PM',
        label: 'LumenStage splits the $9,600 order into four $2,400 invoices (#LS-881A–D)',
        sourceDocId: 'c29-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c29-tl-3',
        timestampIso: '2026-11-12T14:22:00Z',
        displayTime: 'Nov 12, 2:22 PM',
        label: 'Four $2,400 P-card charges clear within 15 minutes under the $2,500 cap',
        sourceDocId: 'c29-doc-3',
        correctOrderIndex: 2,
      },
      {
        id: 'c29-tl-4',
        timestampIso: '2026-11-13T09:15:00Z',
        displayTime: 'Nov 13, 9:15 AM',
        label: 'Expense Report #ER-290 is filed with self-approval under the $2,500 rule',
        sourceDocId: 'c29-doc-3',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c29-ip-1',
        timestamp: '2026-11-11 10:04 EST',
        usernameOrAccount: 'director_northstar',
        ipAddress: '172.16.4.12',
        claimedLocation: 'Museum Admin Office',
        deviceSummary: 'MacBook Pro — Procurement Portal',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Museum director marked PO-412 as rejected pending board vote.',
      },
      {
        id: 'c29-ip-2',
        timestamp: '2026-11-12 14:18 EST',
        usernameOrAccount: 'tlin_events',
        ipAddress: '172.16.4.89',
        claimedLocation: 'Museum Events Desk',
        deviceSummary: 'Office Workstation — Expense Portal',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Coordinator processed four split $2,400 card payments to evade the $2,500 control.',
      },
    ],
    crucialEvidenceIds: ['c29-doc-1', 'c29-doc-2', 'c29-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'The museum board approved four separate planetarium upgrades.' },
          { id: 'b', text: 'LumenStage accidentally billed sales tax four times.' },
          {
            id: 'c',
            text: 'An unapproved $9,600 AV purchase was split into four $2,400 same-day invoices to bypass the $2,500 dual-signature rule.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Four $2,400 charges equal the exact $9,600 upgrade that had been rejected the previous day.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'An external hacker hijacked the museum bank login.' },
          {
            id: 'b',
            text: 'The coordinator asked the vendor to split one $9,600 bundle into four $2,400 invoices so each cleared under the $2,500 self-approval cap.',
          },
          { id: 'c', text: 'The director lost the paper purchase order.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Structuring transactions just beneath an authorization threshold defeats per-transaction controls.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'Denied PO-412 ($9,600), the four same-day $2,400 LumenStage invoices, and self-approved Expense Report #ER-290.',
          },
          { id: 'b', text: 'The vendor’s routing number ending in 358.' },
          { id: 'c', text: 'The museum director’s morning login from 172.16.4.12.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Together they prove the $9,600 spend was explicitly denied and then split into $2,400 slices.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'The museum’s external tax auditor.' },
          { id: 'b', text: 'A remote credential-stuffing botnet.' },
          {
            id: 'c',
            text: 'Events Coordinator Tessa Lin in collusion with LumenStage’s split-billing batch.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Tessa Lin requested the split batch and submitted Expense Report #ER-290 under self-approval.',
      },
    ],
    recommendedControlIds: ['payment_approval', 'separation_of_duties', 'expense_review'],
    postCaseBreakdown: {
      whatOccurred:
        'Northstar Youth Science Museum suffered an internal control bypass when a rejected $9,600 purchase was split into four $2,400 same-day payments.',
      howItWorks:
        'In split-purchase evasion (structuring), an employee breaks one big order into multiple sub-threshold invoices so automated accounting software routes each slice for self-approval instead of executive review.',
      businessPrevention:
        'Configure ERP/expense software to aggregate daily or weekly cumulative spend per vendor per employee, disable P-card self-approval, and flag consecutive identical-amount invoices.',
      onlineUserPrevention:
        'Managers reviewing expense logs should sort by vendor and date rather than only reviewing individual line items above policy limits.',
    },
  },

  // =========================================================================
  // CASE 30 — Tier 2 | Business Accounting | Hijacked Direct-Deposit HR Portal
  // =========================================================================
  {
    id: 'case-30',
    caseNumber: 30,
    slug: 'case-30',
    title: 'Case #30: The Hijacked Direct-Deposit HR Portal',
    difficulty: 2,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Payroll Diversion', 'HR Portal Account Takeover'],
    cyberVectors: ['account_takeover'],
    targetTimeSec: 400,
    basePoints: 525,
    briefing: {
      hook: 'Cascadia Roasters shift supervisor Marcus Delgado never received his $3,250 Friday paycheck. Someone hijacked his HR self-service login two days before payday and rerouted his direct deposit to an outside prepaid card.',
      victimOrOrgName: 'Cascadia Roasters Co. (Fictional)',
      roleContext: 'Forensic Payroll Analyst — HR & Identity Security Desk',
      objective:
        'Compare the HR employee master profile, Friday payroll batch, phishing email lure, and HR portal IP logs to trace the payroll diversion.',
      finnickTip:
        'Match the bank account last-4 on the Employee Record (`3319`) against the direct-deposit destination on the Payroll Record (`9904`)!',
    },
    documents: [
      {
        id: 'c30-doc-1',
        caseId: 'case-30',
        docType: 'employee_record',
        title: 'HR Master Profile — Marcus Delgado',
        issuedDate: '2026-11-01',
        issuer: 'Cascadia Roasters HRIS (Fictional)',
        summary: 'Verified employee onboarding profile showing Marcus’s authorized bank ending in 3319.',
        isCrucial: true,
        crossRefIds: ['c30-doc-2'],
        vocabTermIds: ['payroll', 'internal_controls'],
        redFlags: [],
        payload: {
          employeeId: 'EMP-304',
          fullName: 'Marcus Delgado',
          title: 'Roastery Shift Supervisor',
          department: 'Production & Roasting',
          hireDate: '2024-03-18',
          employmentStatus: 'Active',
          managerName: 'Elena Ortiz — Operations Director',
          workEmail: 'marcus.delgado@cascadia-roasters.example',
          bankAccountLast4: '3319',
          clearanceLevel: 'Supervisor Self-Service',
        },
      },
      {
        id: 'c30-doc-2',
        caseId: 'case-30',
        docType: 'payroll_record',
        title: 'Biweekly Payroll Batch #PR-2026-23',
        issuedDate: '2026-11-13',
        issuer: 'Cascadia Payroll Processing (Fictional)',
        summary: 'Friday payroll run showing Marcus’s $3,250 net/gross payout routed to an unfamiliar account.',
        isCrucial: true,
        crossRefIds: ['c30-doc-1', 'c30-doc-3'],
        vocabTermIds: ['payroll_fraud', 'account_takeover'],
        redFlags: [
          {
            id: 'c30-flag-1',
            label: 'Direct deposit switched to unfamiliar prepaid account ****-9904',
            explanation:
              'Marcus’s HR master record specifies checking ****-3319, yet payroll routed $3,250 to an out-of-state prepaid card ****-9904 modified on Nov 11.',
            severity: 'high',
            points: 35,
            fieldRef: 'entries[1]',
          },
        ],
        payload: {
          payPeriodStart: '2026-10-30',
          payPeriodEnd: '2026-11-12',
          batchId: 'PR-2026-23',
          approvedBy: 'Auto-Synced from HR Self-Service Portal',
          entries: [
            {
              employeeId: 'EMP-301',
              employeeName: 'Nadia Kim',
              role: 'Lead Roaster',
              hoursLogged: 80,
              hourlyOrSalaryRate: 36,
              grossPay: 2880,
              directDepositMasked: '****-5120',
              status: 'Paid',
            },
            {
              employeeId: 'EMP-304',
              employeeName: 'Marcus Delgado',
              role: 'Roastery Shift Supervisor',
              hoursLogged: 80,
              hourlyOrSalaryRate: 40.625,
              grossPay: 3250,
              directDepositMasked: '****-9904 (Changed Nov 11)',
              status: 'Diverted',
              flagId: 'c30-flag-1',
            },
          ],
        },
      },
      {
        id: 'c30-doc-3',
        caseId: 'case-30',
        docType: 'communication',
        title: 'Spoofed HR Benefits Update Email',
        issuedDate: '2026-11-11',
        issuer: 'Cascadia Benefits Team (Spoofed)',
        summary: 'Phishing email that harvested Marcus’s HR portal password and MFA token.',
        isCrucial: true,
        crossRefIds: ['c30-doc-2'],
        vocabTermIds: ['phishing', 'account_takeover'],
        redFlags: [
          {
            id: 'c30-flag-2',
            label: 'Lookalike HR domain (@cascadia-hr-benefits.example) & credential trap',
            explanation:
              'Real company emails come from @cascadia-roasters.example, not an external hyphenated domain.',
            severity: 'high',
            points: 30,
            fieldRef: 'fromAddressOrNumber',
          },
          {
            id: 'c30-flag-3',
            label: 'Credential-harvesting link disguised as payroll tax-form check',
            explanation:
              'Clicking the link handed Marcus’s HR portal session directly to the attacker 48 hours before payroll lock.',
            severity: 'high',
            points: 25,
            fieldRef: 'links[0]',
          },
        ],
        payload: {
          channel: 'Email',
          fromDisplay: 'Cascadia HR Payroll Portal',
          fromAddressOrNumber: 'hr-sync@cascadia-hr-benefits.example',
          toAddressOrNumber: 'marcus.delgado@cascadia-roasters.example',
          timestamp: '2026-11-11 08:15 PST',
          subject: 'MANDATORY: Confirm W-2 & Direct Deposit Before Payroll Cutoff',
          bodySegments: [
            { text: 'Hi Marcus, ' },
            {
              text: 'Sign in within 2 hours using the link below or your Friday paycheck will be delayed.',
              redFlagId: 'c30-flag-2',
            },
          ],
          links: [
            {
              displayText: 'https://cascadia-roasters.example/hr-portal',
              actualHref: 'http://cascadia-hr-benefits.example/sso-login',
              redFlagId: 'c30-flag-3',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c30-doc-1',
      docBId: 'c30-doc-2',
      prompt:
        'Compare Marcus Delgado’s authorized bank account on his Employee Record with his Payroll Batch destination.',
      mismatchField: 'Authorized bank ****-3319 vs. Diverted prepaid ****-9904',
      explanation:
        'Marcus’s HR master profile lists checking ****-3319, but Payroll Batch #PR-2026-23 sent $3,250 to prepaid account ****-9904 after a Nov 11 portal edit.',
      mismatchOptions: [
        { id: 'c30-opt-1', label: 'Employee ID EMP-304 matching across both records' },
        { id: 'c30-opt-2', label: 'Authorized bank ****-3319 vs. Diverted prepaid ****-9904' },
        { id: 'c30-opt-3', label: 'Nadia Kim’s 80 hours logged' },
      ],
      correctMismatchOptionId: 'c30-opt-2',
    },
    timelineEvents: [
      {
        id: 'c30-tl-1',
        timestampIso: '2026-11-11T16:15:00Z',
        displayTime: 'Nov 11, 8:15 AM PST',
        label: 'Phishing email from cascadia-hr-benefits.example lands in Marcus’s inbox',
        sourceDocId: 'c30-doc-3',
        correctOrderIndex: 0,
      },
      {
        id: 'c30-tl-2',
        timestampIso: '2026-11-11T19:40:00Z',
        displayTime: 'Nov 11, 11:40 AM PST',
        label: 'Attacker logs into HR portal from 203.0.113.55 and swaps direct deposit to ****-9904',
        sourceDocId: 'c30-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c30-tl-3',
        timestampIso: '2026-11-13T13:00:00Z',
        displayTime: 'Nov 13, 5:00 AM PST',
        label: 'Friday payroll batch #PR-2026-23 auto-wires $3,250 to prepaid card ****-9904',
        sourceDocId: 'c30-doc-2',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c30-ip-1',
        timestamp: '2026-11-10 14:20 PST',
        usernameOrAccount: 'mdelgado',
        ipAddress: '10.88.12.40',
        claimedLocation: 'Cascadia Roastery Floor Wi-Fi',
        deviceSummary: 'iPad — Employee Kiosk App',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Regular shift schedule check at the roastery.',
      },
      {
        id: 'c30-ip-2',
        timestamp: '2026-11-11 11:40 PST',
        usernameOrAccount: 'mdelgado',
        ipAddress: '203.0.113.55',
        claimedLocation: 'Anonymized Cloud VPS Node',
        deviceSummary: 'Linux Chrome Headless',
        status: 'MFA Bypassed',
        isMalicious: true,
        threatIntelNote: 'Hijacked session changed direct-deposit routing 48 hours before payroll cutoff.',
      },
    ],
    crucialEvidenceIds: ['c30-doc-1', 'c30-doc-2', 'c30-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'Marcus forgot to clock in for 80 hours during the pay period.' },
          {
            id: 'b',
            text: 'An attacker hijacked Marcus’s HR portal account and diverted his $3,250 paycheck to an outside prepaid card.',
          },
          { id: 'c', text: 'Nadia Kim received Marcus’s paycheck by mistake.' },
        ],
        correctOptionId: 'b',
        explanation:
          'His $3,250 paycheck was routed to ****-9904 instead of his real bank account ****-3319.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'Operations Director Elena Ortiz approved a paper check request.' },
          { id: 'b', text: 'The bank accidentally closed Marcus’s checking account.' },
          {
            id: 'c',
            text: 'A spoofed HR benefits email stole Marcus’s login, allowing an attacker to edit direct deposit without out-of-band confirmation.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Phishing + auto-syncing HR self-service bank changes without secondary verification allowed the silent diversion.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'Employee Record showing ****-3319 vs. Payroll Batch showing ****-9904, the spoofed HR email, and the 203.0.113.55 login.',
          },
          { id: 'b', text: 'Marcus’s hire date of March 18, 2024.' },
          { id: 'c', text: 'Nadia Kim’s hourly rate of $36.' },
        ],
        correctOptionId: 'a',
        explanation:
          'All three documents plus the VPS IP login link the phishing lure directly to the payroll routing swap.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Lead Roaster Nadia Kim.' },
          {
            id: 'b',
            text: 'An external phishing & account-takeover attacker operating from IP 203.0.113.55.',
          },
          { id: 'c', text: 'Cascadia’s roastery Wi-Fi router.' },
        ],
        correctOptionId: 'b',
        explanation:
          'The external attacker phished Marcus’s credentials and altered payroll routing from 203.0.113.55.',
      },
    ],
    recommendedControlIds: ['payroll_review', 'access_restrictions', 'payment_approval'],
    postCaseBreakdown: {
      whatOccurred:
        'An external attacker phished a shift supervisor’s HR portal credentials and diverted his $3,250 Friday paycheck to a prepaid account.',
      howItWorks:
        'Payroll-diversion attackers send lookalike HR emails right before payroll cutoff, harvest SSO credentials, and quietly swap direct-deposit routing numbers so money leaves before the employee notices on payday.',
      businessPrevention:
        'Require out-of-band phone or manager verification for any bank routing change, send automatic alerts to the employee’s old email/SMS upon edits, and enforce FIDO2 passkeys.',
      onlineUserPrevention:
        'Bookmark your company’s real HR portal instead of clicking email links, and enable instant deposit/profile-change notifications.',
    },
  },

  // =========================================================================
  // CASE 31 — Tier 2 | Personal Finance | The Storm-Relief Charity Clone Site
  // =========================================================================
  {
    id: 'case-31',
    caseNumber: 31,
    slug: 'case-31',
    title: 'Case #31: The Storm-Relief Charity Clone Site',
    difficulty: 2,
    fraudPillar: 'personal_finance',
    fraudSubTypes: ['Charity Clone Scam', 'Unauthorized Recurring Billing'],
    cyberVectors: ['phishing_smishing_vishing'],
    targetTimeSec: 390,
    basePoints: 500,
    briefing: {
      hook: 'After a coastal hurricane, donor Hannah Kowalski tapped a social link to give a one-time $50 gift. Instead, a typosquatted clone site locked her into $250/month recurring charges under a dissolved shell EIN.',
      victimOrOrgName: 'Hannah Kowalski (Fictional Donor)',
      roleContext: 'Consumer Fraud Analyst — Charity & Payment Integrity Desk',
      objective:
        'Audit the donation SMS link, tax receipt, and charity registry record to expose the typosquatted clone site and shell EIN.',
      finnickTip:
        'Compare the EIN and URL on Hannah’s receipt against the verified charity registry record—and watch for hidden recurring-subscription checkboxes!',
    },
    documents: [
      {
        id: 'c31-doc-1',
        caseId: 'case-31',
        docType: 'communication',
        title: 'Urgent Storm-Relief Donation SMS',
        issuedDate: '2026-11-14',
        issuer: 'Coastal Aid Relief (Spoofed)',
        summary: 'Text message linking to a typosquatted clone of a real disaster charity.',
        isCrucial: true,
        crossRefIds: ['c31-doc-2', 'c31-doc-3'],
        vocabTermIds: ['smishing', 'phishing'],
        redFlags: [
          {
            id: 'c31-flag-1',
            label: 'Typosquatted URL (coastalaid-rellef.example) mimicking real charity',
            explanation:
              'Notice the double "l" in "rellef" instead of "relief" and the non-official domain structure.',
            severity: 'high',
            points: 30,
            fieldRef: 'links[0]',
          },
        ],
        payload: {
          channel: 'SMS',
          fromDisplay: 'StormAlert Dispatch',
          fromAddressOrNumber: '+1-555-0188',
          toAddressOrNumber: 'Hannah Kowalski (+1-555-0133)',
          timestamp: '2026-11-14 18:22 EST',
          bodySegments: [
            {
              text: 'URGENT: Coastal Aid families need emergency water tonight! Match your $50 gift 3x in the next 15 minutes: ',
            },
          ],
          links: [
            {
              displayText: 'https://coastalaidrelief.example/donate',
              actualHref: 'http://coastalaid-rellef.example/quick-give',
              redFlagId: 'c31-flag-1',
            },
          ],
        },
      },
      {
        id: 'c31-doc-2',
        caseId: 'case-31',
        docType: 'receipt',
        title: 'Clone-Site Donation Receipt #CR-7021',
        issuedDate: '2026-11-14',
        issuer: 'Coastal Aid Rellef Fund (Fictional Clone)',
        summary: 'Receipt showing silent enrollment in a $250/month recurring charge and a suspicious EIN.',
        isCrucial: true,
        crossRefIds: ['c31-doc-1', 'c31-doc-3'],
        vocabTermIds: ['receipt', 'transaction'],
        redFlags: [
          {
            id: 'c31-flag-2',
            label: 'One-time $50 gift silently converted to $250/month recurring charge',
            explanation:
              'Pre-checked dark-pattern fine print charged $250 immediately and enrolled the card in monthly recurring billing.',
            severity: 'high',
            points: 30,
            fieldRef: 'items[0]',
          },
          {
            id: 'c31-flag-3',
            label: 'Receipt lists shell EIN 84-0001922 instead of official charity EIN',
            explanation:
              'Cross-checking the EIN proves the funds did not go to the real Coastal Aid Relief nonprofit.',
            severity: 'high',
            points: 30,
            fieldRef: 'merchantDomainOrAddress',
          },
        ],
        payload: {
          receiptNumber: 'CR-7021',
          merchantName: 'Coastal Aid Rellef Processing (Fictional)',
          merchantDomainOrAddress: 'coastalaid-rellef.example | EIN: 84-0001922',
          timestamp: '2026-11-14 18:29 EST',
          paymentMethod: 'Credit Card (Auto-Recurring Enabled)',
          last4: '7740',
          items: [
            {
              name: 'Monthly Sustainer Tier (Auto-Opt-In Recurring $250/mo)',
              price: 250,
              flagId: 'c31-flag-2',
            },
          ],
          totalPaid: 250,
          authorizationCode: 'AUTH-55091',
        },
      },
      {
        id: 'c31-doc-3',
        caseId: 'case-31',
        docType: 'vendor_record',
        title: 'Nonprofit Registry Comparison Record',
        issuedDate: '2026-11-15',
        issuer: 'National Charity Verification Bureau (Fictional)',
        summary: 'Official registry profile proving EIN 84-0001922 was dissolved and unrelated to Coastal Aid.',
        isCrucial: true,
        crossRefIds: ['c31-doc-2'],
        vocabTermIds: ['vendor', 'audit_trail'],
        redFlags: [
          {
            id: 'c31-flag-4',
            label: 'EIN 84-0001922 belongs to a dissolved shell entity, not Coastal Aid (EIN 52-9184401)',
            explanation:
              'The real Coastal Aid Relief Foundation uses EIN 52-9184401 and domain coastalaidrelief.example.',
            severity: 'high',
            points: 35,
            fieldRef: 'riskNotes',
          },
        ],
        payload: {
          vendorId: 'NP-REG-5291',
          legalName: 'Coastal Aid Relief Foundation (Official Nonprofit — Fictional)',
          contactName: 'Verification & Donor Care',
          contactEmail: 'verify@coastalaidrelief.example',
          phoneFictional: '+1-800-555-0112',
          addressFictional: '200 Harbor Plaza, Norfolk, VA',
          taxIdMasked: '52-9184401 (Active 501c3)',
          bankRoutingNumber: '051000017 (Fictional)',
          bankAccountMasked: '****-1180',
          onboardedDate: '2015-06-10',
          verifiedBy: 'National Charity Verification Bureau',
          riskNotes:
            'ALERT: Clone site coastalaid-rellef.example is misusing dissolved shell EIN 84-0001922.',
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c31-doc-2',
      docBId: 'c31-doc-3',
      prompt:
        'Compare the EIN and domain on Hannah’s Donation Receipt against the official Nonprofit Registry Record.',
      mismatchField: 'Dissolved shell EIN 84-0001922 vs. Official EIN 52-9184401',
      explanation:
        'Hannah’s receipt shows typosquatted domain coastalaid-rellef.example and dissolved shell EIN 84-0001922, whereas the legitimate charity uses coastalaidrelief.example and active EIN 52-9184401.',
      mismatchOptions: [
        { id: 'c31-opt-1', label: 'Dissolved shell EIN 84-0001922 vs. Official EIN 52-9184401' },
        { id: 'c31-opt-2', label: 'Card last 4 digits 7740' },
        { id: 'c31-opt-3', label: 'The 6:29 PM timestamp on November 14' },
      ],
      correctMismatchOptionId: 'c31-opt-1',
    },
    timelineEvents: [
      {
        id: 'c31-tl-1',
        timestampIso: '2026-11-14T23:22:00Z',
        displayTime: 'Nov 14, 6:22 PM',
        label: 'Smishing text with typosquatted coastalaid-rellef.example link arrives',
        sourceDocId: 'c31-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c31-tl-2',
        timestampIso: '2026-11-14T23:29:00Z',
        displayTime: 'Nov 14, 6:29 PM',
        label: 'Clone checkout charges $250/month recurring instead of $50 one-time',
        sourceDocId: 'c31-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c31-tl-3',
        timestampIso: '2026-11-15T14:00:00Z',
        displayTime: 'Nov 15, 9:00 AM',
        label: 'Charity bureau confirms EIN 84-0001922 is a dissolved shell entity',
        sourceDocId: 'c31-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c31-ip-1',
        timestamp: '2026-11-14 18:24 EST',
        usernameOrAccount: 'hkowalski_mobile',
        ipAddress: '10.42.19.63',
        claimedLocation: 'Boston Home Wi-Fi',
        deviceSummary: 'Android Phone — Chrome',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Donor opened the SMS link to make a $50 gift.',
      },
      {
        id: 'c31-ip-2',
        timestamp: '2026-11-14 18:25 EST',
        usernameOrAccount: 'clone_checkout_srv',
        ipAddress: '192.0.2.145',
        claimedLocation: 'Bulletproof Hosting — Typosquat Node',
        deviceSummary: 'Payment Gateway Scraper',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Hosted the cloned charity page and billed $250 recurring via dark-pattern form.',
      },
    ],
    crucialEvidenceIds: ['c31-doc-1', 'c31-doc-2', 'c31-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'A storm-relief charity clone site tricked Hannah into a $250/month recurring charge under a dissolved shell EIN.',
          },
          { id: 'b', text: 'Coastal Aid Relief accidentally doubled a $25 donation.' },
          { id: 'c', text: 'Hannah’s bank blocked a legitimate $50 charity gift.' },
        ],
        correctOptionId: 'a',
        explanation:
          'She intended to give $50 once, but the typosquatted clone site billed $250 recurring to a shell entity.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'Someone stole Hannah’s credit card at a storm shelter.' },
          {
            id: 'b',
            text: 'A smishing text pointed to a typosquatted domain (coastalaid-rellef.example) with hidden recurring-billing checkboxes.',
          },
          { id: 'c', text: 'The national charity bureau misprinted its own EIN.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Typosquatting + urgent disaster appeals + pre-checked recurring tiers trapped the donor.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Hannah’s Chrome login from 10.42.19.63.' },
          { id: 'b', text: 'The 6:22 PM delivery time of the text message.' },
          {
            id: 'c',
            text: 'The typosquatted link, Receipt #CR-7021 showing $250/mo + EIN 84-0001922, and the registry record confirming real EIN 52-9184401.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'The mismatched EIN, domain spelling, and $250 recurring charge prove the site was an impostor.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'Scammers operating the coastalaid-rellef.example clone server at 192.0.2.145.',
          },
          { id: 'b', text: 'Coastal Aid Relief Foundation’s Norfolk headquarters.' },
          { id: 'c', text: 'Hannah’s credit card issuer.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Operators at 192.0.2.145 cloned the charity branding and misused a dissolved EIN.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'bank_reconciliation'],
    postCaseBreakdown: {
      whatOccurred:
        'Hannah was lured by an urgent storm-relief text onto a typosquatted charity clone that billed $250/month under a dissolved EIN.',
      howItWorks:
        'Disaster scammers register domains one letter off from trusted charities, clone their logos, misuse dissolved tax IDs, and bury high-dollar monthly subscriptions inside urgent checkout forms.',
      businessPrevention:
        'Payment processors monitor newly registered lookalike domains during disasters, require active 501(c)(3) EIN validation, and flag sudden spikes in recurring-opt-in complaints.',
      onlineUserPrevention:
        'Never donate through links inside unsolicited texts; type the official charity domain yourself and verify its active EIN on a charity watchdog site.',
    },
  },

  // =========================================================================
  // CASE 32 — Tier 2 | Business Accounting | Shell-Company Freight Surcharge
  // =========================================================================
  {
    id: 'case-32',
    caseNumber: 32,
    slug: 'case-32',
    title: 'Case #32: The Shell-Company Freight Surcharge',
    difficulty: 2,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Shell Company Billing Scheme', 'Conflict of Interest'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 420,
    basePoints: 550,
    briefing: {
      hook: 'Bluewater Fresh Produce Co. paid $14,400 last month in extra "diesel fuel surcharges" to RidgeLine Freight Fuel LLC—even though the trucking carrier’s Bill of Lading states fuel is already included.',
      victimOrOrgName: 'Bluewater Fresh Produce Co. (Fictional)',
      roleContext: 'Senior Forensic Accountant — Supply Chain & AP Audit',
      objective:
        'Cross-check the vendor onboarding file, surcharge invoice, and signed carrier delivery record to expose an employee-owned shell company.',
      finnickTip:
        'Check who "verified" RidgeLine Freight Fuel LLC on the Vendor Record and look closely at the P.O. Box address and Bill of Lading terms!',
    },
    documents: [
      {
        id: 'c32-doc-1',
        caseId: 'case-32',
        docType: 'vendor_record',
        title: 'Vendor Master — RidgeLine Freight Fuel LLC',
        issuedDate: '2026-10-05',
        issuer: 'Bluewater AP Vendor Master (Fictional)',
        summary: 'Vendor file showing self-approval by Logistics Coordinator and a personal P.O. Box.',
        isCrucial: true,
        crossRefIds: ['c32-doc-2', 'c32-doc-3'],
        vocabTermIds: ['vendor', 'segregation_of_duties'],
        redFlags: [
          {
            id: 'c32-flag-1',
            label: 'P.O. Box 4419 matches Logistics Coordinator Grant Ellis’s personal mailbox',
            explanation:
              'Legitimate national fuel wholesalers operate physical terminals, whereas shell companies hide behind employee-controlled P.O. Boxes.',
            severity: 'high',
            points: 35,
            fieldRef: 'addressFictional',
          },
          {
            id: 'c32-flag-2',
            label: 'Same coordinator who submits invoices also onboarded/verified the vendor',
            explanation:
              'Lack of segregation of duties let Grant Ellis create a shell vendor and approve its payouts.',
            severity: 'high',
            points: 30,
            fieldRef: 'verifiedBy',
          },
        ],
        payload: {
          vendorId: 'VND-RLF-88',
          legalName: 'RidgeLine Freight Fuel LLC (Fictional Shell)',
          contactName: 'G. Ellis (Managing Member)',
          contactEmail: 'billing@ridgeline-fuel-llc.example',
          phoneFictional: '+1-555-0166',
          addressFictional: 'P.O. Box 4419, Salinas, CA (Matches Employee G. Ellis)',
          taxIdMasked: '**-***9031',
          bankRoutingNumber: '122000247 (Fictional)',
          bankAccountMasked: '****-6652',
          onboardedDate: '2026-10-05',
          verifiedBy: 'Grant Ellis — Logistics Coordinator (No Secondary Review)',
          riskNotes: 'Address P.O. Box 4419 flagged in HR conflict-of-interest sweep.',
        },
      },
      {
        id: 'c32-doc-2',
        caseId: 'case-32',
        docType: 'invoice',
        title: 'RidgeLine Invoice #RL-3209 — Diesel Surcharges',
        issuedDate: '2026-11-15',
        issuer: 'RidgeLine Freight Fuel LLC (Fictional)',
        summary: 'Monthly invoice billing $14,400 in phantom "emergency diesel surcharges" across 12 produce runs.',
        isCrucial: true,
        crossRefIds: ['c32-doc-1', 'c32-doc-3'],
        vocabTermIds: ['billing_scheme', 'accounts_payable'],
        redFlags: [
          {
            id: 'c32-flag-3',
            label: '$14,400 flat surcharge billed separately from contracted carrier',
            explanation:
              'Separate pass-through fuel invoices not backed by carrier pump receipts or contract riders indicate fabricated billing.',
            severity: 'high',
            points: 35,
            fieldRef: 'lineItems[0]',
          },
        ],
        payload: {
          invoiceNumber: 'RL-3209',
          vendorId: 'VND-RLF-88',
          vendorName: 'RidgeLine Freight Fuel LLC (Fictional Shell)',
          billTo: 'Bluewater Fresh Produce Co.',
          issueDate: '2026-11-15',
          dueDate: '2026-11-16',
          paymentTerms: 'ACH Net-1 — Approved by Logistics',
          bankRoutingNumber: '122000247 (Fictional)',
          bankAccountMasked: '****-6652',
          lineItems: [
            {
              description: 'Emergency Diesel Fuel Surcharge — 12 Reefer Loads @ $1,200/load (PO-7740)',
              qty: 12,
              unitPrice: 1200,
              total: 14400,
              flagId: 'c32-flag-3',
            },
          ],
          subtotal: 14400,
          tax: 0,
          totalAmount: 14400,
        },
      },
      {
        id: 'c32-doc-3',
        caseId: 'case-32',
        docType: 'delivery_record',
        title: 'Carrier Bill of Lading & Delivery Receipt #BOL-7740',
        issuedDate: '2026-11-14',
        issuer: 'Pacific Cold-Chain Transport (Fictional)',
        summary: 'Official carrier delivery record proving fuel was included in the base contract rate.',
        isCrucial: true,
        crossRefIds: ['c32-doc-2'],
        vocabTermIds: ['invoice', 'audit_trail'],
        redFlags: [
          {
            id: 'c32-flag-4',
            label: 'Carrier Bill of Lading confirms "All-Inclusive Contract Rate — Fuel Included"',
            explanation:
              'Pacific Cold-Chain Transport never billed or authorized a third-party diesel surcharge.',
            severity: 'high',
            points: 30,
            fieldRef: 'itemsDelivered[0]',
          },
        ],
        payload: {
          deliveryId: 'BOL-7740',
          poNumber: 'PO-7740',
          carrier: 'Pacific Cold-Chain Transport (Contracted Carrier)',
          shippedDate: '2026-11-01',
          receivedDate: '2026-11-14',
          receivedBy: 'Salinas Cold Storage Dock B',
          warehouseLocation: 'Salinas Hub',
          itemsDelivered: [
            {
              description: '12 Refrigerated Produce Loads — All-Inclusive Contract Rate (Fuel Included)',
              qtyOrdered: 12,
              qtyReceived: 12,
              conditionNote: 'Delivered on time. Zero third-party fuel surcharges authorized.',
              flagId: 'c32-flag-4',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c32-doc-2',
      docBId: 'c32-doc-3',
      prompt:
        'Compare RidgeLine’s $14,400 diesel surcharge invoice against the contracted carrier’s Bill of Lading (#BOL-7740).',
      mismatchField: '$14,400 fuel surcharge vs. All-Inclusive Fuel-Included Bill of Lading',
      explanation:
        'Invoice #RL-3209 charges $14,400 in diesel surcharges for PO-7740, while BOL-7740 proves Pacific Cold-Chain Transport shipped all 12 loads under an all-inclusive rate with zero surcharges authorized.',
      mismatchOptions: [
        { id: 'c32-opt-1', label: '12 loads delivered on time at Salinas Dock B' },
        { id: 'c32-opt-2', label: 'PO-7740 reference number appearing on both records' },
        {
          id: 'c32-opt-3',
          label: '$14,400 fuel surcharge vs. All-Inclusive Fuel-Included Bill of Lading',
        },
      ],
      correctMismatchOptionId: 'c32-opt-3',
    },
    timelineEvents: [
      {
        id: 'c32-tl-1',
        timestampIso: '2026-10-05T16:00:00Z',
        displayTime: 'Oct 5, 9:00 AM PST',
        label: 'Grant Ellis onboards RidgeLine Freight Fuel LLC using his own P.O. Box 4419',
        sourceDocId: 'c32-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c32-tl-2',
        timestampIso: '2026-11-14T18:30:00Z',
        displayTime: 'Nov 14, 10:30 AM PST',
        label: 'Pacific Cold-Chain signs BOL-7740 confirming all-inclusive fuel-paid delivery',
        sourceDocId: 'c32-doc-3',
        correctOrderIndex: 1,
      },
      {
        id: 'c32-tl-3',
        timestampIso: '2026-11-15T17:10:00Z',
        displayTime: 'Nov 15, 9:10 AM PST',
        label: 'RidgeLine submits Invoice #RL-3209 for $14,400 in fake diesel surcharges',
        sourceDocId: 'c32-doc-2',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c32-ip-1',
        timestamp: '2026-11-14 10:35 PST',
        usernameOrAccount: 'dock_receiving_salinas',
        ipAddress: '10.60.5.21',
        claimedLocation: 'Salinas Cold Storage Dock',
        deviceSummary: 'Warehouse Tablet — Receiving App',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Logged verified carrier delivery BOL-7740.',
      },
      {
        id: 'c32-ip-2',
        timestamp: '2026-11-15 09:14 PST',
        usernameOrAccount: 'gellis_logistics',
        ipAddress: '172.20.14.99',
        claimedLocation: 'Logistics Office Terminal',
        deviceSummary: 'Desktop — AP Approval Portal',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Uploaded shell invoice RL-3209 and bypassed AP 3-way match against BOL-7740.',
      },
    ],
    crucialEvidenceIds: ['c32-doc-1', 'c32-doc-2', 'c32-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'Diesel prices spiked unexpectedly during Pacific Cold-Chain’s delivery.' },
          { id: 'b', text: 'A Salinas dock worker lost 12 produce shipments.' },
          {
            id: 'c',
            text: 'An employee billed $14,400 in fake fuel surcharges through a shell LLC registered to his own P.O. Box.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Fuel was already included in the carrier’s contract, making the $14,400 surcharge completely fictitious.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'The logistics coordinator onboarded his own shell vendor without review and approved its fake invoices without checking the Bill of Lading.',
          },
          { id: 'b', text: 'An outside hacker intercepted Pacific Cold-Chain’s email.' },
          { id: 'c', text: 'The bank duplicated a legitimate ACH wire.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Zero segregation of duties between vendor setup and invoice approval let the shell billing pass.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'The warehouse tablet check-in at Salinas Dock B.' },
          {
            id: 'b',
            text: 'Vendor Record showing P.O. Box 4419 & self-verification by Grant Ellis, Invoice #RL-3209, and BOL-7740 stating fuel is included.',
          },
          { id: 'c', text: 'The $0.00 sales tax line on Invoice #RL-3209.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Linking the coordinator’s P.O. Box to the unneeded fuel surcharge proves the shell-company fraud.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Pacific Cold-Chain Transport’s fleet dispatcher.' },
          { id: 'b', text: 'Salinas Cold Storage Dock receiving staff.' },
          {
            id: 'c',
            text: 'Logistics Coordinator Grant Ellis via his shell company RidgeLine Freight Fuel LLC.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Grant Ellis controlled both the shell vendor’s P.O. Box and its internal vendor approval.',
      },
    ],
    recommendedControlIds: ['separation_of_duties', 'vendor_verification', 'invoice_verification'],
    postCaseBreakdown: {
      whatOccurred:
        'Bluewater Fresh Produce Co. lost $14,400 to an internal shell-company billing scheme disguised as emergency diesel surcharges.',
      howItWorks:
        'An insider with both vendor-setup and invoice-approval privileges registers a shell LLC at a P.O. Box and submits phantom pass-through charges (like fuel or consulting) that duplicate contracted services.',
      businessPrevention:
        'Enforce strict segregation of duties so procurement/logistics cannot approve new vendors, run automated employee-to-vendor address/bank cross-matches, and require 3-way matching against signed Bills of Lading.',
      onlineUserPrevention:
        'AP reviewers should independently confirm any pass-through surcharge directly with the primary carrier before releasing funds.',
    },
  },

  // =========================================================================
  // CASE 33 — Tier 2 | Investment | The Fake Forex App "Unlock Tax" Trap
  // =========================================================================
  {
    id: 'case-33',
    caseNumber: 33,
    slug: 'case-33',
    title: 'Case #33: The Fake Forex App "Unlock Tax" Trap',
    difficulty: 2,
    fraudPillar: 'investment',
    fraudSubTypes: ['Pig-Butchering Crypto/FX Scam', 'Advance-Fee Withdrawal Tax Trap'],
    cyberVectors: ['ai_impersonation'],
    targetTimeSec: 420,
    basePoints: 550,
    briefing: {
      hook: 'Junior engineer Noah Patel replied to a polite "wrong-number" text and was coached into depositing $3,000 into a sleek FX trading app. After showing a 180% gain ($8,400), the app froze withdrawals unless Noah pays a $6,500 "liquidity clearance tax".',
      victimOrOrgName: 'Noah Patel (Fictional Junior Engineer)',
      roleContext: 'Forensic Cyber-Investment Investigator — Advance-Fee Scam Desk',
      objective:
        'Trace the chat grooming transcript, blockchain/wire deposit log, and spoofed FX platform statement to prove the 180% profit and $6,500 tax are fabricated.',
      finnickTip:
        'Real regulated brokers withhold taxes or take tiny spread fees from your balance—they NEVER demand an extra $6,500 upfront wire to "unlock" withdrawals!',
    },
    documents: [
      {
        id: 'c33-doc-1',
        caseId: 'case-33',
        docType: 'communication',
        title: 'Wrong-Number Chat & App Coaching Log',
        issuedDate: '2026-11-16',
        issuer: 'Encrypted Chat Export (Fictional)',
        summary: 'Chat log showing AI-assisted relationship grooming and pressure to pay the $6,500 unlock fee.',
        isCrucial: true,
        crossRefIds: ['c33-doc-2', 'c33-doc-3'],
        vocabTermIds: ['phishing', 'ponzi_scheme'],
        redFlags: [
          {
            id: 'c33-flag-1',
            label: 'Wrong-number grooming pivot into "secret FX arbitrage" app',
            explanation:
              'Social-engineering syndicates use friendly wrong-number texts and AI-polished personas to steer victims onto spoofed trading apps.',
            severity: 'high',
            points: 30,
            fieldRef: 'bodySegments[1]',
          },
          {
            id: 'c33-flag-2',
            label: 'Coercion to deposit $6,500 "liquidity clearance tax" to unlock funds',
            explanation:
              'Demanding fresh external cash to unlock an existing balance is the classic advance-fee second-stage trap.',
            severity: 'high',
            points: 35,
            fieldRef: 'bodySegments[3]',
          },
        ],
        payload: {
          channel: 'Chat',
          fromDisplay: 'Claire_FX_Mentor',
          fromAddressOrNumber: '+1-555-0199 (VoIP)',
          toAddressOrNumber: 'Noah Patel',
          timestamp: '2026-11-16 21:05 PST',
          subject: 'ApexFX Pro VIP Liquidity Notice',
          bodySegments: [
            { text: 'Claire: "Sorry wrong number earlier! Since we connected, you seem so smart—do you trade EUR/USD?" ' },
            {
              text: 'Claire: "Download ApexFX-Pro from my private link, put in $3,000, and copy my uncle’s signals for guaranteed daily returns!"',
              redFlagId: 'c33-flag-1',
            },
            { text: ' Noah: "My app says $8,400 now, but the withdraw button says Frozen!" ' },
            {
              text: 'Claire: "That’s normal! Just wire the $6,500 liquidity clearance tax tonight and all $8,400 releases immediately."',
              redFlagId: 'c33-flag-2',
            },
          ],
          links: [
            {
              displayText: 'https://apexfx-regulated.example/app',
              actualHref: 'http://apexfx-vip-drop.example/apk',
              redFlagId: 'c33-flag-1',
            },
          ],
        },
      },
      {
        id: 'c33-doc-2',
        caseId: 'case-33',
        docType: 'transaction_history',
        title: 'Noah’s Real Exchange & Wire Outflow Log',
        issuedDate: '2026-11-16',
        issuer: 'Summit Bank & CoinBridge (Fictional)',
        summary: 'Actual ledger proving Noah’s $3,000 left to an unhosted wallet with zero regulated FX broker settlement.',
        isCrucial: true,
        crossRefIds: ['c33-doc-1', 'c33-doc-3'],
        vocabTermIds: ['transaction', 'audit_trail'],
        redFlags: [
          {
            id: 'c33-flag-3',
            label: '$3,000 converted to stablecoin and sent to anonymous private wallet',
            explanation:
              'Instead of funding a licensed brokerage account, Noah’s $3,000 went straight to a scammer-controlled wallet.',
            severity: 'high',
            points: 30,
            fieldRef: 'rows[1]',
          },
        ],
        payload: {
          accountId: 'CB-8812-NP',
          ledgerName: 'Outgoing Funding Ledger',
          currency: 'USD',
          rows: [
            {
              id: 'c33-tx-1',
              timestamp: '2026-11-05 18:10 PST',
              merchantOrParty: 'Summit Checking -> CoinBridge Deposit',
              channel: 'ACH',
              amount: 3000,
              status: 'Cleared',
              referenceCode: 'ACH-3301',
            },
            {
              id: 'c33-tx-2',
              timestamp: '2026-11-05 18:35 PST',
              merchantOrParty: 'External Unhosted Wallet (0x9F...44E1 — ApexFX-Drop)',
              channel: 'Wire',
              amount: 3000,
              status: 'Flagged',
              referenceCode: 'TX-UNHOSTED-99',
              flagId: 'c33-flag-3',
            },
          ],
        },
      },
      {
        id: 'c33-doc-3',
        caseId: 'case-33',
        docType: 'financial_statement',
        title: 'ApexFX Pro App Account Summary (Spoofed)',
        issuedDate: '2026-11-16',
        issuer: 'ApexFX Pro Unregulated App (Fictional)',
        summary: 'Simulated in-app balance displaying fake $5,400 profits (+180%) and a $6,500 "Unlock Tax".',
        isCrucial: true,
        crossRefIds: ['c33-doc-2'],
        vocabTermIds: ['profit', 'financial_statements'],
        redFlags: [
          {
            id: 'c33-flag-4',
            label: 'Impossible 180% risk-free return ($5,400 in 11 days) + $6,500 unlock tax',
            explanation:
              'The dashboard numbers are simulated in a database controlled by the scammers; paying $6,500 only increases the victim’s loss.',
            severity: 'high',
            points: 35,
            fieldRef: 'lineItems[2]',
          },
        ],
        payload: {
          statementType: 'Credit Summary',
          entityName: 'ApexFX Pro VIP Account #7712 (Unlicensed)',
          periodLabel: 'Nov 5 – Nov 16, 2026',
          lineItems: [
            {
              label: 'Initial Principal Deposited',
              category: 'Asset',
              amount: 3000,
            },
            {
              label: 'Reported FX Trading Profit (+180% in 11 Days)',
              category: 'Revenue',
              amount: 5400,
              note: 'Simulated dashboard display only',
              flagId: 'c33-flag-4',
            },
            {
              label: 'Mandatory Upfront Liquidity Clearance Tax (Frozen Until Paid)',
              category: 'Liability',
              amount: 6500,
              note: 'Must be wired externally; cannot be deducted from balance',
              flagId: 'c33-flag-4',
            },
          ],
          totals: {
            assets: 8400,
            liabilities: 6500,
            netProfit: 5400,
          },
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c33-doc-2',
      docBId: 'c33-doc-3',
      prompt:
        'Compare Noah’s real outgoing funding ledger against the ApexFX Pro app’s reported $8,400 balance and $6,500 tax hold.',
      mismatchField: 'Unhosted scam wallet outflow vs. Simulated 180% profit + upfront $6,500 tax',
      explanation:
        'Noah’s $3,000 left to an anonymous unhosted wallet on Nov 5—there is no real regulated broker holding $8,400, and the $6,500 "liquidity clearance tax" is a fabricated advance-fee trap.',
      mismatchOptions: [
        { id: 'c33-opt-1', label: 'Initial $3,000 principal amount' },
        {
          id: 'c33-opt-2',
          label: 'Unhosted scam wallet outflow vs. Simulated 180% profit + upfront $6,500 tax',
        },
        { id: 'c33-opt-3', label: 'Currency listed as USD' },
      ],
      correctMismatchOptionId: 'c33-opt-2',
    },
    timelineEvents: [
      {
        id: 'c33-tl-1',
        timestampIso: '2026-11-01T14:00:00Z',
        displayTime: 'Nov 1, 7:00 AM PST',
        label: 'Wrong-number text initiates friendly daily chat grooming with "Claire"',
        sourceDocId: 'c33-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c33-tl-2',
        timestampIso: '2026-11-05T18:35:00Z',
        displayTime: 'Nov 5, 6:35 PM PST',
        label: 'Noah transfers $3,000 to anonymous wallet linked to spoofed ApexFX app',
        sourceDocId: 'c33-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c33-tl-3',
        timestampIso: '2026-11-16T21:05:00Z',
        displayTime: 'Nov 16, 9:05 PM PST',
        label: 'App fakes an $8,400 balance (+180%) and demands $6,500 upfront "unlock tax"',
        sourceDocId: 'c33-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c33-ip-1',
        timestamp: '2026-11-05 18:30 PST',
        usernameOrAccount: 'npatel_dev',
        ipAddress: '10.71.8.50',
        claimedLocation: 'San Jose Home Fiber',
        deviceSummary: 'iPhone 15 — Sideloaded WebApp',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Victim installed the spoofed ApexFX web-clip app.',
      },
      {
        id: 'c33-ip-2',
        timestamp: '2026-11-16 21:02 PST',
        usernameOrAccount: 'apexfx_admin_panel',
        ipAddress: '198.51.100.204',
        claimedLocation: 'Offshore Scam-Compound Relay',
        deviceSummary: 'Admin Balance Editor',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Operator toggled account #7712 to "Frozen — Tax Hold $6,500".',
      },
    ],
    crucialEvidenceIds: ['c33-doc-1', 'c33-doc-2', 'c33-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'Noah earned legitimate 180% FX profits and owed IRS withholding.' },
          {
            id: 'b',
            text: 'A spoofed FX app stole Noah’s $3,000 deposit, displayed fake 180% profits, and tried to extort a $6,500 "unlock tax".',
          },
          { id: 'c', text: 'CoinBridge froze Noah’s checking account for 11 days.' },
        ],
        correctOptionId: 'b',
        explanation:
          'The $8,400 balance was simulated inside a fake app to bait Noah into sending another $6,500.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'A wrong-number text built trust, steered Noah to an unregulated app, and locked withdrawals behind a fake clearance tax.',
          },
          { id: 'b', text: 'Noah’s employer wired his paycheck to an FX broker.' },
          { id: 'c', text: 'A hardware wallet malfunctioned during a software update.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Relationship-grooming scams combine fake trading dashboards with advance-fee withdrawal traps.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Noah’s ACH deposit from Summit Checking.' },
          { id: 'b', text: 'Noah’s home fiber login at 6:30 PM.' },
          {
            id: 'c',
            text: 'The wrong-number chat urging the $6,500 tax, the unhosted wallet outflow, and the fake app statement refusing fee deduction.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Legitimate brokers never collect taxes via separate external wires or route client funds to anonymous unhosted wallets.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Summit Bank’s wire transfer department.' },
          {
            id: 'b',
            text: 'The social-engineering syndicate behind "Claire" and the fake ApexFX Pro admin panel at 198.51.100.204.',
          },
          { id: 'c', text: 'A licensed Commodity Futures Exchange.' },
        ],
        correctOptionId: 'b',
        explanation:
          'The operators running the chat persona and spoofed ApexFX backend controlled the wallet and fake balance.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'access_restrictions'],
    postCaseBreakdown: {
      whatOccurred:
        'Noah lost $3,000 to a spoofed FX app ("pig-butchering" scam) that fabricated 180% gains and demanded $6,500 to unlock withdrawals.',
      howItWorks:
        'Scammers start with casual wrong-number texts, build rapport over days, direct victims to download sideloaded trading apps, display fake profits, and demand bogus "taxes" or "liquidity fees" whenever the victim tries to withdraw.',
      businessPrevention:
        'Exchanges and banks block transfers to known pig-butchering wallets, display explicit advance-fee warnings, and app stores remove sideloaded clone profiles.',
      onlineUserPrevention:
        'Verify any trading platform on official regulator registries (CFTC/FINRA/SEC), never follow investment tips from wrong-number texts, and never pay money upfront to withdraw your own funds.',
    },
  },

  // =========================================================================
  // CASE 34 — Tier 2 | Personal Finance | Unwitting Money-Mule Payment Job
  // =========================================================================
  {
    id: 'case-34',
    caseNumber: 34,
    slug: 'case-34',
    title: 'Case #34: The Unwitting Money-Mule Payment Job',
    difficulty: 2,
    fraudPillar: 'personal_finance',
    fraudSubTypes: ['Fake Remote Job / Money Mule', 'Stolen ACH Laundering'],
    cyberVectors: ['fake_job_internship'],
    targetTimeSec: 410,
    basePoints: 525,
    briefing: {
      hook: 'College senior Zoe Jenkins accepted a "Remote Invoice Processor" job promising a 10% commission. Soon $7,800 in strange ACH transfers hit her personal checking account, and her "boss" ordered her to feed 90% ($7,020) into a crypto kiosk.',
      victimOrOrgName: 'Zoe Jenkins (Fictional College Senior)',
      roleContext: 'Junior Financial Crimes Investigator — AML & Job-Scam Desk',
      objective:
        'Connect the job-offer chat instructions, personal checking statement, and crypto kiosk transaction log to prove Zoe was used as an unwitting money mule.',
      finnickTip:
        'Real companies NEVER route customer payments through a student’s personal checking account or ask employees to convert 90% into irreversible crypto kiosk cash!',
    },
    documents: [
      {
        id: 'c34-doc-1',
        caseId: 'case-34',
        docType: 'communication',
        title: 'Remote Invoice Processor Onboarding Chat',
        issuedDate: '2026-11-17',
        issuer: 'Vanguard Meridian Logistics (Spoofed Job)',
        summary: 'Instructions telling Zoe to receive client ACH transfers and deposit 90% at a Bitcoin ATM.',
        isCrucial: true,
        crossRefIds: ['c34-doc-2', 'c34-doc-3'],
        vocabTermIds: ['money_mule', 'internal_controls'],
        redFlags: [
          {
            id: 'c34-flag-1',
            label: 'Job uses personal checking account to receive third-party client transfers',
            explanation:
              'Employers process receivables in corporate accounts, never through a student’s personal checking account.',
            severity: 'high',
            points: 30,
            fieldRef: 'bodySegments[1]',
          },
          {
            id: 'c34-flag-2',
            label: 'Orders to withdraw cash and deposit 90% ($7,020) into a crypto kiosk',
            explanation:
              'Converting stolen ACH funds into irreversible crypto ATM deposits washes the money trail before banks reverse the stolen ACH.',
            severity: 'high',
            points: 35,
            fieldRef: 'bodySegments[2]',
          },
        ],
        payload: {
          channel: 'Email',
          fromDisplay: 'HR Director — Meridian Remote Ops',
          fromAddressOrNumber: 'onboarding@meridian-remote-jobs.example',
          toAddressOrNumber: 'zoe.jenkins@campus.example',
          timestamp: '2026-11-17 10:02 EST',
          subject: 'Day 1 Task: Client Batch $7,800 — Keep Your 10% ($780) Pay!',
          bodySegments: [
            { text: 'Welcome aboard Zoe! ' },
            {
              text: 'Two overdue client invoices totaling $7,800 will land in your personal checking account today because our corporate gateway is upgrading.',
              redFlagId: 'c34-flag-1',
            },
            {
              text: ' Keep $780 (10%) as your salary, withdraw the remaining $7,020 in cash, and feed it into the Corner Crypto Kiosk QR code attached within 3 hours.',
              redFlagId: 'c34-flag-2',
            },
          ],
          attachmentNames: ['Meridian_Wallet_QR_Code.png'],
        },
      },
      {
        id: 'c34-doc-2',
        caseId: 'case-34',
        docType: 'bank_statement',
        title: 'Campus Credit Union Checking Statement',
        issuedDate: '2026-11-18',
        issuer: 'Campus First Credit Union (Fictional)',
        summary: 'Bank ledger showing $7,800 in stolen third-party ACH credits followed by $7,020 ATM cash withdrawals.',
        isCrucial: true,
        crossRefIds: ['c34-doc-1', 'c34-doc-3'],
        vocabTermIds: ['bank_reconciliation', 'money_mule'],
        redFlags: [
          {
            id: 'c34-flag-3',
            label: 'Two unrelated victim ACH inflows ($4,200 + $3,600) flagged for recall',
            explanation:
              'The $7,800 came from compromised third-party accounts, meaning the bank will claw back the full $7,800 from Zoe.',
            severity: 'high',
            points: 35,
            fieldRef: 'entries[1]',
          },
        ],
        payload: {
          bankName: 'Campus First Credit Union (Fictional)',
          accountHolder: 'Zoe Jenkins',
          accountNumberMasked: '****-5520',
          routingNumber: '031000053 (Fictional)',
          periodStart: '2026-11-15',
          periodEnd: '2026-11-18',
          openingBalance: 640,
          closingBalance: 1420,
          entries: [
            {
              id: 'c34-bs-1',
              date: '2026-11-16',
              description: 'Campus Dining Hall — Lunch',
              type: 'debit',
              amount: 14,
              balanceAfter: 626,
            },
            {
              id: 'c34-bs-2',
              date: '2026-11-17',
              description: 'ACH CREDIT — STOLEN ACCT #A-991 (DISPUTED)',
              type: 'credit',
              amount: 4200,
              balanceAfter: 4826,
              flagId: 'c34-flag-3',
            },
            {
              id: 'c34-bs-3',
              date: '2026-11-17',
              description: 'ACH CREDIT — STOLEN ACCT #B-402 (DISPUTED)',
              type: 'credit',
              amount: 3600,
              balanceAfter: 8426,
              flagId: 'c34-flag-3',
            },
            {
              id: 'c34-bs-4',
              date: '2026-11-17',
              description: 'ATM & BRANCH CASH WITHDRAWAL (CRYPTO MULE)',
              type: 'debit',
              amount: 7020,
              balanceAfter: 1406,
              flagId: 'c34-flag-3',
            },
            {
              id: 'c34-bs-5',
              date: '2026-11-18',
              description: 'Campus Bookstore Refund',
              type: 'credit',
              amount: 14,
              balanceAfter: 1420,
            },
          ],
        },
      },
      {
        id: 'c34-doc-3',
        caseId: 'case-34',
        docType: 'transaction_history',
        title: 'Crypto Kiosk & Mule Wallet Trace',
        issuedDate: '2026-11-18',
        issuer: 'FinTrace AML Ledger (Fictional)',
        summary: 'Trace confirming $7,020 in cash converted to irreversible crypto sent to an overseas mule hub.',
        isCrucial: false,
        crossRefIds: ['c34-doc-1', 'c34-doc-2'],
        vocabTermIds: ['transaction', 'audit_trail'],
        redFlags: [
          {
            id: 'c34-flag-4',
            label: '$7,020 deposited into high-fee crypto kiosk to overseas wallet',
            explanation:
              'Crypto ATM deposits are irreversible; once the ACH clawback hits, Zoe owes the bank the missing $7,020.',
            severity: 'high',
            points: 25,
            fieldRef: 'rows[0]',
          },
        ],
        payload: {
          accountId: 'KIOSK-TRACE-34',
          ledgerName: 'Crypto Kiosk Cash-to-Coin Log',
          currency: 'USD',
          rows: [
            {
              id: 'c34-tx-1',
              timestamp: '2026-11-17 14:40 EST',
              merchantOrParty: 'CoinDrop Kiosk #19 -> Wallet 0x4A...881B',
              channel: 'P2P',
              amount: 7020,
              status: 'Flagged',
              referenceCode: 'KDK-7020-AML',
              flagId: 'c34-flag-4',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c34-doc-1',
      docBId: 'c34-doc-2',
      prompt:
        'Compare the fake HR email’s instructions against the inflows and withdrawals on Zoe’s Campus Credit Union statement.',
      mismatchField: 'Unrelated stolen ACH credits ($7,800) converted to $7,020 cash for crypto kiosk',
      explanation:
        'The job email claimed $7,800 came from "client invoices," but the bank statement reveals two disputed stolen third-party ACH credits followed immediately by a $7,020 cash withdrawal.',
      mismatchOptions: [
        { id: 'c34-opt-1', label: '$14.00 Campus Dining Hall purchase' },
        {
          id: 'c34-opt-2',
          label: 'Unrelated stolen ACH credits ($7,800) converted to $7,020 cash for crypto kiosk',
        },
        { id: 'c34-opt-3', label: 'Opening balance of $640.00' },
      ],
      correctMismatchOptionId: 'c34-opt-2',
    },
    timelineEvents: [
      {
        id: 'c34-tl-1',
        timestampIso: '2026-11-17T15:02:00Z',
        displayTime: 'Nov 17, 10:02 AM',
        label: 'Fake employer emails Zoe to receive $7,800 and convert 90% into crypto',
        sourceDocId: 'c34-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c34-tl-2',
        timestampIso: '2026-11-17T16:15:00Z',
        displayTime: 'Nov 17, 11:15 AM',
        label: 'Two stolen ACH credits ($4,200 + $3,600) land in Zoe’s personal checking',
        sourceDocId: 'c34-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c34-tl-3',
        timestampIso: '2026-11-17T19:40:00Z',
        displayTime: 'Nov 17, 2:40 PM',
        label: 'Zoe withdraws $7,020 cash and feeds it into CoinDrop Crypto Kiosk #19',
        sourceDocId: 'c34-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c34-ip-1',
        timestamp: '2026-11-17 09:58 EST',
        usernameOrAccount: 'hr_meridian_recruit',
        ipAddress: '192.0.2.211',
        claimedLocation: 'Unregistered Mail Relay',
        deviceSummary: 'Bulk Job-Scam Mailer',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Dispatched fake remote invoice-processor assignment and QR wallet.',
      },
      {
        id: 'c34-ip-2',
        timestamp: '2026-11-17 11:22 EST',
        usernameOrAccount: 'zjenkins_cu',
        ipAddress: '10.19.44.7',
        claimedLocation: 'Campus Dorm Wi-Fi',
        deviceSummary: 'MacBook Air — Credit Union Web',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Zoe checked her balance to confirm the $7,800 inflows.',
      },
    ],
    crucialEvidenceIds: ['c34-doc-1', 'c34-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Zoe was tricked into acting as an unwitting money mule, laundering $7,800 in stolen ACH transfers via a crypto kiosk.',
          },
          { id: 'b', text: 'Meridian Logistics paid Zoe an authorized $780 internship stipend.' },
          { id: 'c', text: 'Campus First Credit Union double-posted a bookstore refund.' },
        ],
        correctOptionId: 'a',
        explanation:
          'She unknowingly moved $7,020 of stolen third-party ACH money into irreversible cryptocurrency.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'A thief cloned Zoe’s debit card at the dining hall.' },
          { id: 'b', text: 'Zoe’s employer accidentally wired payroll to a crypto kiosk.' },
          {
            id: 'c',
            text: 'A fake remote job offered a 10% cut to receive third-party transfers in personal checking and convert 90% into crypto.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Fake payment-processing jobs exploit students to layer stolen ACH transfers before victims report them.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'The $14.00 Campus Bookstore refund.' },
          {
            id: 'b',
            text: 'The onboarding email ordering 90% crypto kiosk conversion, the two disputed ACH credits, and the CoinDrop Kiosk trace.',
          },
          { id: 'c', text: 'Zoe’s campus dorm Wi-Fi IP 10.19.44.7.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Together they prove the incoming funds were stolen ACH transfers laundered through Zoe’s account.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Campus First Credit Union’s teller team.' },
          { id: 'b', text: 'The Campus Bookstore accounting office.' },
          {
            id: 'c',
            text: 'The fake job scammers behind meridian-remote-jobs.example (IP 192.0.2.211) who recruited Zoe as a mule.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'The external fraud ring recruited Zoe via fake job emails to move stolen funds into their crypto wallet.',
      },
    ],
    recommendedControlIds: ['bank_reconciliation', 'payment_approval'],
    postCaseBreakdown: {
      whatOccurred:
        'Zoe unknowingly acted as a money mule for a fake remote-job ring, moving $7,800 in stolen ACH transfers toward an irreversible crypto kiosk.',
      howItWorks:
        'Scammers post "Remote Invoice Processor" or "Payment Assistant" jobs promising easy 10% commissions. They deposit stolen funds into the recruit’s personal account and rush them to send 90% via crypto ATMs or wires—leaving the recruit liable when the stolen transfers bounce.',
      businessPrevention:
        'Banks deploy velocity and mule-pattern rules that freeze accounts receiving unrelated third-party ACH credits followed by large cash/crypto ATM withdrawals.',
      onlineUserPrevention:
        'Never accept a job that uses your personal bank account to receive or forward someone else’s money, and treat any request to convert payroll or client funds into crypto kiosks as an immediate scam.',
    },
  },
];
