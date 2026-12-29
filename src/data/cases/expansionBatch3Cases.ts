import type { CaseDefinition } from '@/types';

export const EXPANSION_BATCH_3_CASES: CaseDefinition[] = [
  // =========================================================================
  // CASE 35 — Tier 2 — Business Accounting — Phantom Software Seats
  // =========================================================================
  {
    id: 'case-35',
    caseNumber: 35,
    slug: 'case-35',
    title: 'Case #35: Phantom Software Seats on Annual Renewal',
    difficulty: 2,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Billing Scheme', 'Auto-Renewal Overbilling'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 420,
    basePoints: 550,
    briefing: {
      hook: 'Silverline Design Agency received an urgent $21,600 auto-renewal invoice for 120 cloud design seats—nearly triple the agency’s entire headcount.',
      victimOrOrgName: 'Silverline Design Agency (Fictional)',
      roleContext: 'Procurement & AP Forensic Auditor',
      objective:
        'Cross-reference the vendor auto-renewal invoice against the approved Purchase Order and HR employee headcount record to quantify the $13,500 seat-count overbilling.',
      finnickTip:
        'Multiply the approved PO seat count (45 seats × $180) and compare it to the 120 seats billed on Invoice #NC-8841!',
    },
    documents: [
      {
        id: 'c35-doc-1',
        caseId: 'case-35',
        docType: 'invoice',
        title: 'Invoice #NC-8841: NimbusCloud Annual Seat Renewal',
        issuedDate: '2026-11-01',
        issuer: 'NimbusCloud Workspace Suite (Fictional)',
        summary: 'Bills Silverline Design Agency $21,600 for 120 annual cloud seats at $180/seat under auto-renewal.',
        isCrucial: true,
        crossRefIds: ['c35-doc-2', 'c35-doc-3'],
        vocabTermIds: ['invoice', 'accounts_payable', 'billing_scheme', 'bec'],
        redFlags: [
          {
            id: 'c35-flag-1',
            label: '120 annual seats billed ($21,600) vs 45 seats approved on PO ($8,100)',
            explanation:
              'Vendor auto-renewal invoice inflated seat quantity by 75 phantom licenses ($13,500 overcharge) beyond the signed Purchase Order.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[0]',
          },
          {
            id: 'c35-flag-2',
            label: 'Unverified rush routing #074000078 added with 48-hour auto-debit clause',
            explanation:
              'Last-minute remittance change combined with auto-debit pressure is a classic billing-compromise red flag.',
            severity: 'medium',
            points: 20,
            fieldRef: 'bankRoutingNumber',
          },
        ],
        payload: {
          invoiceNumber: 'NC-8841',
          vendorId: 'VND-350',
          vendorName: 'NimbusCloud Workspace Suite (Fictional)',
          billTo: 'Silverline Design Agency (Fictional)',
          issueDate: '2026-11-01',
          dueDate: '2026-11-03',
          paymentTerms: 'Auto-Renewal ACH (48-Hour Grace)',
          bankRoutingNumber: '074000078',
          bankAccountMasked: '****-7731',
          lineItems: [
            {
              description: 'NimbusCloud Pro Annual Design Licenses (120 Seats @ $180/seat)',
              qty: 120,
              unitPrice: 180,
              total: 21600,
              flagId: 'c35-flag-1',
            },
          ],
          subtotal: 21600,
          tax: 0,
          totalAmount: 21600,
        },
      },
      {
        id: 'c35-doc-2',
        caseId: 'case-35',
        docType: 'employee_record',
        title: 'Agency HR Headcount Census Summary',
        issuedDate: '2026-10-28',
        issuer: 'Silverline HR Operations (Fictional)',
        summary: 'Confirms Silverline Design Agency employs exactly 42 full-time staff (plus 3 contractor buffer seats = 45 max).',
        isCrucial: true,
        crossRefIds: ['c35-doc-1'],
        vocabTermIds: ['audit_trail', 'internal_controls'],
        redFlags: [
          {
            id: 'c35-flag-3',
            label: 'Total agency headcount is 42 employees — 120 software seats is physically impossible',
            explanation:
              'Comparing SaaS license counts against active HR headcount immediately exposes 75 phantom seats.',
            severity: 'high',
            points: 25,
            fieldRef: 'employmentStatus',
          },
        ],
        payload: {
          employeeId: 'HR-CENSUS-2026',
          fullName: 'Silverline Active Roster: 42 Staff (Fictional)',
          title: 'Annual Headcount Verification (42 FTEs)',
          department: 'All Design & Operations Teams',
          hireDate: '2026-10-28',
          employmentStatus: 'Active',
          managerName: 'Nadia Patel, VP Operations',
          workEmail: 'hr-roster@silverline-design.example',
          bankAccountLast4: '0042',
          clearanceLevel: 'Licensed Seat Ceiling: 42 Staff + 3 Freelancers = 45 Seats',
        },
      },
      {
        id: 'c35-doc-3',
        caseId: 'case-35',
        docType: 'purchase_order',
        title: 'Approved Purchase Order #PO-3510',
        issuedDate: '2025-11-01',
        issuer: 'Silverline Procurement Desk (Fictional)',
        summary: 'Authorizes exactly 45 NimbusCloud seats at $180/seat ($8,100 total) with no automatic seat expansion.',
        isCrucial: true,
        crossRefIds: ['c35-doc-1'],
        vocabTermIds: ['purchase_order', 'internal_controls', 'accounts_payable'],
        redFlags: [],
        payload: {
          poNumber: 'PO-3510',
          requestedBy: 'M. Alvarez (IT Admin)',
          approvedBy: 'Nadia Patel (VP Operations)',
          department: 'Creative & Design',
          vendorName: 'NimbusCloud Workspace Suite (Fictional)',
          orderDate: '2025-11-01',
          expectedDeliveryDate: '2025-11-02',
          items: [
            {
              sku: 'NC-PRO-1Y',
              description: 'NimbusCloud Pro Annual Seat License (42 Staff + 3 Buffer)',
              qty: 45,
              unitPrice: 180,
              total: 8100,
            },
          ],
          totalAuthorized: 8100,
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c35-doc-1',
      docBId: 'c35-doc-3',
      prompt: 'Compare Invoice #NC-8841 ($21,600 for 120 seats) against Approved Purchase Order #PO-3510 ($8,100 for 45 seats).',
      mismatchField: 'License seat count & total: 120 seats ($21,600) billed vs 45 seats ($8,100) authorized',
      explanation: 'Silverline employs 42 staff and authorized 45 seats ($8,100), exposing $13,500 in phantom-seat overbilling.',
      mismatchOptions: [
        { id: 'c35-opt-1', label: '120 seats billed ($21,600) vs 45 seats authorized ($8,100) — $13,500 overcharge' },
        { id: 'c35-opt-2', label: 'Unit price changed from $180 to $250 per seat' },
        { id: 'c35-opt-3', label: 'Department name changed from Creative to Finance' },
      ],
      correctMismatchOptionId: 'c35-opt-1',
    },
    timelineEvents: [
      {
        id: 'c35-tl-1',
        timestampIso: '2025-11-01T10:00:00Z',
        displayTime: 'Nov 1, 2025 10:00 AM',
        label: 'PO-3510 approved for 45 NimbusCloud seats ($8,100 total)',
        sourceDocId: 'c35-doc-3',
        correctOrderIndex: 0,
      },
      {
        id: 'c35-tl-2',
        timestampIso: '2026-10-28T14:15:00Z',
        displayTime: 'Oct 28, 2026 2:15 PM',
        label: 'HR headcount census confirms 42 active Silverline employees',
        sourceDocId: 'c35-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c35-tl-3',
        timestampIso: '2026-10-31T23:42:00Z',
        displayTime: 'Oct 31, 2026 11:42 PM',
        label: 'Unauthorized portal session from 198.51.100.44 bumps renewal tier to 120 seats',
        sourceDocId: 'c35-doc-1',
        correctOrderIndex: 2,
      },
      {
        id: 'c35-tl-4',
        timestampIso: '2026-11-01T08:05:00Z',
        displayTime: 'Nov 1, 2026 8:05 AM',
        label: 'Inflated Invoice #NC-8841 ($21,600) issued with 48-hour auto-debit deadline',
        sourceDocId: 'c35-doc-1',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c35-ip-1',
        timestamp: '2026-10-28 14:10 EST',
        usernameOrAccount: 'm.alvarez@silverline-design.example',
        ipAddress: '10.14.2.30',
        claimedLocation: 'Silverline Studio HQ',
        deviceSummary: 'IT Admin MacBook',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Routine HR headcount and license reconciliation export.',
      },
      {
        id: 'c35-ip-2',
        timestamp: '2026-10-31 23:42 EST',
        usernameOrAccount: 'billing-admin@nimbuscloud.example',
        ipAddress: '198.51.100.44',
        claimedLocation: 'Unrecognized External VPS',
        deviceSummary: 'Headless API Client',
        status: 'MFA Bypassed',
        isMalicious: true,
        threatIntelNote: 'Modified customer seat count from 45 to 120 and swapped ACH routing #074000078 before renewal run.',
      },
    ],
    equationCheck: {
      equationType: 'profit',
      prompt: 'Calculate the exact $13,500 phantom-seat overbilling: Billed Invoice Total ($21,600) minus Approved PO Total ($8,100).',
      prefill: { revenue: 21600, costs: 8100 },
      expectedDiscrepancy: 13500,
    },
    crucialEvidenceIds: ['c35-doc-1', 'c35-doc-2', 'c35-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'Silverline hired 78 new designers overnight without telling HR.' },
          {
            id: 'b',
            text: 'An auto-renewal invoice billed Silverline $21,600 for 120 cloud seats when only 45 seats ($8,100) were approved for its 42 staff—a $13,500 overcharge.',
          },
          { id: 'c', text: 'NimbusCloud doubled its per-seat subscription price from $180 to $360.' },
        ],
        correctOptionId: 'b',
        explanation:
          'At $180/seat, 120 seats ($21,600) exceeds the 45-seat PO ($8,100) by 75 phantom seats ($13,500).',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'An unauthorized external session altered the vendor billing seat count to 120 and swapped ACH routing before auto-renewal.',
          },
          { id: 'b', text: 'Silverline’s VP Operations signed a 120-seat expansion PO in October.' },
          { id: 'c', text: 'A sales tax calculation error tripled the invoice subtotal.' },
        ],
        correctOptionId: 'a',
        explanation:
          'The October 31 login from 198.51.100.44 bumped the seat count and changed the remittance routing right before billing.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Only the invoice due date of November 3.' },
          { id: 'b', text: 'A routine office login by IT Admin M. Alvarez on October 28.' },
          {
            id: 'c',
            text: 'PO-3510 (45 seats / $8,100) and the 42-employee HR roster directly contradicting the 120-seat ($21,600) invoice and external IP change.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Cross-checking PO-3510, the 42-staff HR census, and Invoice #NC-8841 proves 75 seats ($13,500) are phantom.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'An external billing-portal intruder using IP 198.51.100.44 to inject phantom seats and divert ACH routing.',
          },
          { id: 'b', text: 'VP Operations Nadia Patel.' },
          { id: 'c', text: 'Silverline’s 42 full-time designers.' },
        ],
        correctOptionId: 'a',
        explanation:
          'The off-hours external IP 198.51.100.44 bypassed MFA to inflate seats and swap routing numbers.',
      },
    ],
    recommendedControlIds: ['invoice_verification', 'payment_approval', 'vendor_verification', 'access_restrictions'],
    postCaseBreakdown: {
      whatOccurred:
        'Silverline Design Agency was billed $21,600 for 120 annual software licenses despite having 42 employees and an approved 45-seat Purchase Order ($8,100).',
      howItWorks:
        'Fraudsters exploit auto-renewal SaaS invoices—or hijack vendor billing portals—to inflate seat quantities and swap bank routing numbers under tight payment deadlines.',
      businessPrevention:
        'Reconcile every software renewal invoice against active HR headcount and the original Purchase Order before releasing ACH payments, and require out-of-band confirmation for routing changes.',
      onlineUserPrevention:
        'Disable unchecked auto-renewals on business and personal subscriptions, enable MFA on billing portals, and audit seat counts quarterly.',
    },
  },

  // =========================================================================
  // CASE 36 — Tier 2 — Personal Finance — Hijacked W-2 Tax Refund
  // =========================================================================
  {
    id: 'case-36',
    caseNumber: 36,
    slug: 'case-36',
    title: 'Case #36: The Hijacked W-2 Tax Refund',
    difficulty: 2,
    fraudPillar: 'personal_finance',
    fraudSubTypes: ['Tax Identity Theft', 'Credential Phishing'],
    cyberVectors: ['account_takeover'],
    targetTimeSec: 420,
    basePoints: 550,
    briefing: {
      hook: 'First-job earner Gabriel Morales clicked a "View your W-2 PDF" link in January—only to discover in March that someone already filed his tax return and claimed his $2,940 refund.',
      victimOrOrgName: 'Gabriel Morales (Fictional First-Job Earner)',
      roleContext: 'Consumer Cyber & Tax-Fraud Investigator',
      objective:
        'Inspect the spoofed payroll email, Gabriel’s W-2 payroll export log, and his checking statement to trace how the $2,940 refund was stolen.',
      finnickTip:
        'Check the link domain in the "View your W-2 PDF" email and compare Gabriel’s real checking account (****-6182) against the prepaid card destination in the payroll/tax log!',
    },
    documents: [
      {
        id: 'c36-doc-1',
        caseId: 'case-36',
        docType: 'communication',
        title: 'Spoofed Payroll Email: "View Your 2026 W-2 PDF"',
        issuedDate: '2027-01-19',
        issuer: 'payroll-alerts@myworkday-docs.example',
        summary: 'Lookalike payroll portal email urging Gabriel to log in immediately to unlock his W-2 tax form.',
        isCrucial: true,
        crossRefIds: ['c36-doc-2'],
        vocabTermIds: ['phishing', 'account_takeover', 'payroll'],
        redFlags: [
          {
            id: 'c36-flag-1',
            label: 'Lookalike sender domain myworkday-docs.example instead of employer HR domain',
            explanation:
              'Attackers register lookalike HR/payroll domains to harvest employee credentials and SSNs during tax season.',
            severity: 'high',
            points: 25,
            fieldRef: 'fromAddressOrNumber',
          },
          {
            id: 'c36-flag-2',
            label: 'Credential-harvesting link https://w2-portal-verify.example/login',
            explanation:
              'Clicking "View your W-2 PDF" leads to a fake login form that captures Gabriel’s password and MFA code.',
            severity: 'high',
            points: 25,
            fieldRef: 'links[0]',
          },
        ],
        payload: {
          channel: 'Email',
          fromDisplay: 'HR Payroll Document Portal (Fictional)',
          fromAddressOrNumber: 'payroll-alerts@myworkday-docs.example',
          toAddressOrNumber: 'gabriel.morales@inbox.example',
          timestamp: '2027-01-19 08:14 EST',
          subject: 'Action Required: View your W-2 PDF for 2026 Tax Filing',
          bodySegments: [
            { text: 'Hi Gabriel, your 2026 Form W-2 wage and tax summary is now available. ' },
            { text: 'Sign in within 24 hours to verify your SSN and download your PDF before portal lock.' },
          ],
          links: [
            {
              displayText: 'View your W-2 PDF',
              actualHref: 'https://w2-portal-verify.example/login',
              redFlagId: 'c36-flag-2',
            },
          ],
        },
      },
      {
        id: 'c36-doc-2',
        caseId: 'case-36',
        docType: 'payroll_record',
        title: 'Year-End Payroll & W-2 Portal Activity Log',
        issuedDate: '2027-01-20',
        issuer: 'Oakridge Logistics Payroll (Fictional)',
        summary: 'Shows Gabriel’s genuine wages ($34,800) and $2,940 tax withholding alongside an unauthorized external W-2 download and prepaid-card refund filing.',
        isCrucial: true,
        crossRefIds: ['c36-doc-1', 'c36-doc-3'],
        vocabTermIds: ['payroll', 'audit_trail', 'account_takeover'],
        redFlags: [
          {
            id: 'c36-flag-3',
            label: 'W-2 XML exported by external IP; $2,940 tax refund routed to prepaid card ****-9044',
            explanation:
              'Using stolen W-2 wage and SSN figures, the attacker e-filed an early return directing the $2,940 refund to an outside prepaid card.',
            severity: 'high',
            points: 25,
            fieldRef: 'entries[1]',
          },
        ],
        payload: {
          payPeriodStart: '2026-01-01',
          payPeriodEnd: '2026-12-31',
          batchId: 'W2-ANNUAL-2026',
          approvedBy: 'Oakridge Payroll Services',
          entries: [
            {
              employeeId: 'EMP-3601',
              employeeName: 'Gabriel Morales (Fictional)',
              role: 'Junior Logistics Coordinator (Annual W-2 Summary)',
              hoursLogged: 2080,
              hourlyOrSalaryRate: 16.73,
              grossPay: 34800,
              directDepositMasked: '****-6182',
              status: 'Verified Payroll Account (****-6182)',
            },
            {
              employeeId: 'W2-REFUND-TRACE',
              employeeName: 'Gabriel Morales — Early E-File Claim',
              role: 'Federal Withholding Refund Filed Jan 21',
              hoursLogged: 0,
              hourlyOrSalaryRate: 0,
              grossPay: 2940,
              directDepositMasked: '****-9044',
              status: 'W-2 Exported Off-Site — $2,940 Refund Sent to Prepaid ****-9044',
              flagId: 'c36-flag-3',
            },
          ],
        },
      },
      {
        id: 'c36-doc-3',
        caseId: 'case-36',
        docType: 'bank_statement',
        title: 'Gabriel Morales Personal Checking Statement (****-6182)',
        issuedDate: '2027-03-05',
        issuer: 'Civic First Credit Union (Fictional)',
        summary: 'Confirms Gabriel’s legitimate checking account ****-6182 never received the $2,940 tax refund.',
        isCrucial: false,
        crossRefIds: ['c36-doc-2'],
        vocabTermIds: ['bank_reconciliation', 'transaction'],
        redFlags: [],
        payload: {
          bankName: 'Civic First Credit Union (Fictional)',
          accountHolder: 'Gabriel Morales (Fictional)',
          accountNumberMasked: '****-6182',
          routingNumber: '021000021',
          periodStart: '2027-02-01',
          periodEnd: '2027-03-05',
          openingBalance: 1420,
          closingBalance: 1650,
          entries: [
            {
              id: 'c36-bs-1',
              date: '2027-02-14',
              description: 'OAKRIDGE LOGISTICS PAYROLL DIRECT DEP',
              type: 'credit',
              amount: 1180,
              balanceAfter: 2600,
            },
            {
              id: 'c36-bs-2',
              date: '2027-03-01',
              description: 'APARTMENT RENT ACH PAYMENT',
              type: 'debit',
              amount: 950,
              balanceAfter: 1650,
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c36-doc-2',
      docBId: 'c36-doc-3',
      prompt: 'Cross-reference the W-2 Refund Trace (prepaid card ****-9044) with Gabriel’s real checking account statement (****-6182).',
      mismatchField: 'Refund account destination: Prepaid card ****-9044 vs Gabriel’s real checking ****-6182',
      explanation: 'Gabriel’s real bank account (****-6182) received zero tax refund while the stolen W-2 funded a $2,940 claim to prepaid card ****-9044.',
      mismatchOptions: [
        { id: 'c36-opt-1', label: 'Oakridge Logistics pay date' },
        { id: 'c36-opt-2', label: '$2,940 tax refund routed to external prepaid card ****-9044 instead of ****-6182' },
        { id: 'c36-opt-3', label: 'Apartment rent payment amount' },
      ],
      correctMismatchOptionId: 'c36-opt-2',
    },
    timelineEvents: [
      {
        id: 'c36-tl-1',
        timestampIso: '2027-01-19T08:14:00Z',
        displayTime: 'Jan 19, 8:14 AM',
        label: 'Spoofed "View your W-2 PDF" phishing email arrives from myworkday-docs.example',
        sourceDocId: 'c36-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c36-tl-2',
        timestampIso: '2027-01-19T18:40:00Z',
        displayTime: 'Jan 19, 6:40 PM',
        label: 'Attacker logs into Gabriel’s real payroll portal from 203.0.113.88 and downloads W-2',
        sourceDocId: 'c36-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c36-tl-3',
        timestampIso: '2027-01-21T11:15:00Z',
        displayTime: 'Jan 21, 11:15 AM',
        label: 'Fraudulent early tax return claims $2,940 refund to prepaid card ****-9044',
        sourceDocId: 'c36-doc-2',
        correctOrderIndex: 2,
      },
      {
        id: 'c36-tl-4',
        timestampIso: '2027-03-05T09:00:00Z',
        displayTime: 'Mar 5, 9:00 AM',
        label: 'Checking statement ****-6182 confirms zero IRS refund arrived for Gabriel',
        sourceDocId: 'c36-doc-3',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c36-ip-1',
        timestamp: '2027-01-15 17:30 EST',
        usernameOrAccount: 'g.morales@oakridge.example',
        ipAddress: '172.16.8.14',
        claimedLocation: 'Gabriel Home Wi-Fi',
        deviceSummary: 'Personal Laptop',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Normal paystub check by Gabriel.',
      },
      {
        id: 'c36-ip-2',
        timestamp: '2027-01-19 18:40 EST',
        usernameOrAccount: 'g.morales@oakridge.example',
        ipAddress: '203.0.113.88',
        claimedLocation: 'Anonymous Proxy Node',
        deviceSummary: 'Scripted Browser',
        status: 'MFA Bypassed',
        isMalicious: true,
        threatIntelNote: 'Used phished credentials from w2-portal-verify.example to export Gabriel’s W-2 SSN and wage summary.',
      },
    ],
    crucialEvidenceIds: ['c36-doc-1', 'c36-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'A phished payroll login allowed an attacker to steal Gabriel’s W-2 details and file an early tax return claiming a $2,940 refund onto an outside prepaid card.',
          },
          { id: 'b', text: 'Gabriel’s employer forgot to withhold federal income taxes.' },
          { id: 'c', text: 'Civic First Credit Union froze Gabriel’s paycheck deposit.' },
        ],
        correctOptionId: 'a',
        explanation:
          'The attacker harvested Gabriel’s credentials via the fake W-2 link, downloaded his W-2, and diverted the $2,940 refund.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'Gabriel mailed his paper tax forms to the wrong street address.' },
          { id: 'b', text: 'A coworker manually edited the payroll batch in February.' },
          {
            id: 'c',
            text: 'Gabriel entered his payroll login on a lookalike domain (w2-portal-verify.example), giving the attacker access to export his SSN and income totals.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Lookalike payroll emails trick earners into handing over portal credentials right before tax season.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Gabriel’s apartment rent payment of $950 on March 1.' },
          {
            id: 'b',
            text: 'The spoofed myworkday-docs.example email link, the off-site IP 203.0.113.88 W-2 export, and the $2,940 refund sent to prepaid card ****-9044 instead of ****-6182.',
          },
          { id: 'c', text: 'The total hours worked (2,080 hours) on his annual summary.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Together, the phishing link, external login IP, and mismatched prepaid card ****-9044 prove tax identity theft.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Oakridge Payroll Services.' },
          { id: 'b', text: 'Civic First Credit Union.' },
          {
            id: 'c',
            text: 'Credential-phishing tax fraudsters operating w2-portal-verify.example and IP 203.0.113.88.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'The phishing operators behind w2-portal-verify.example and IP 203.0.113.88 stole the W-2 and filed the early return.',
      },
    ],
    recommendedControlIds: ['access_restrictions', 'payroll_review', 'regular_audits'],
    postCaseBreakdown: {
      whatOccurred:
        'After clicking a fake W-2 email link, Gabriel Morales suffered an account takeover that exposed his SSN and income summary, enabling thieves to steal a $2,940 tax refund onto a prepaid card.',
      howItWorks:
        'Tax-season phishing spikes every January when attackers spoof HR and payroll portals to harvest W-2 forms and file fraudulent early tax returns before the victim files.',
      businessPrevention:
        'Enforce phishing-resistant MFA on employee payroll portals, monitor bulk or external W-2 exports, and educate staff never to access tax forms from email links.',
      onlineUserPrevention:
        'Always bookmark your employer’s official HR portal directly, enable an IRS Identity Protection PIN (IP PIN), and file taxes early before scammers can.',
    },
  },

  // =========================================================================
  // CASE 37 — Tier 2 — Investment — Honeypot Meme-Token Liquidity Pull
  // =========================================================================
  {
    id: 'case-37',
    caseNumber: 37,
    slug: 'case-37',
    title: 'Case #37: The Honeypot Meme-Token Liquidity Pull',
    difficulty: 2,
    fraudPillar: 'investment',
    fraudSubTypes: ['Crypto Rug Pull', 'Honeypot Smart Contract'],
    cyberVectors: ['phishing_smishing_vishing'],
    targetTimeSec: 450,
    basePoints: 600,
    briefing: {
      hook: 'DeFi hobbyist Kira Tanaka bought $1,200 of hyped meme-token $MOONKITE after a community chat promised "100% Locked Liquidity"—only to find every sell order blocked while $185,000 vanished from the pool.',
      victimOrOrgName: 'Kira Tanaka (Fictional DeFi Hobbyist)',
      roleContext: 'Blockchain & Retail Investment Fraud Analyst',
      objective:
        'Compare the hype chat claims against the DEX transaction ledger and liquidity pool summary to uncover the honeypot sell-lock and 90-second liquidity drain.',
      finnickTip:
        'Look closely at why Kira’s sell transactions reverted on the ledger while the developer wallet executed a $185,000 liquidity removal!',
    },
    documents: [
      {
        id: 'c37-doc-1',
        caseId: 'case-37',
        docType: 'communication',
        title: 'Community Chat Announcement: $MOONKITE Launch',
        issuedDate: '2026-11-12',
        issuer: 'MoonKite Core Mod (Fictional)',
        summary: 'Hypes "100% Locked Liquidity" while claiming retail sells are paused only for "anti-bot protection."',
        isCrucial: true,
        crossRefIds: ['c37-doc-2'],
        vocabTermIds: ['phishing', 'wash_trading'],
        redFlags: [
          {
            id: 'c37-flag-1',
            label: 'Fake "anti-bot sell pause" masking a non-whitelisted honeypot transfer block',
            explanation:
              'Honeypot contracts allow anyone to buy but revert sell transactions from any wallet not on the developer whitelist.',
            severity: 'high',
            points: 25,
            fieldRef: 'bodySegments[1]',
          },
        ],
        payload: {
          channel: 'Chat',
          fromDisplay: 'MoonKite_Founder (Fictional)',
          fromAddressOrNumber: '@moonkite_dev',
          toAddressOrNumber: '#moonkite-alpha-chat',
          timestamp: '2026-11-12 19:00 EST',
          bodySegments: [
            {
              text: '$MOONKITE IS LIVE! 100% Liquidity Locked for 2 years—load your bags before CEX listing tomorrow!',
            },
            {
              text: 'Note: Sells are temporarily paused for 15 mins as anti-bot launch protection. Verify audit at https://moonkite-audit.example/cert',
              redFlagId: 'c37-flag-1',
            },
          ],
        },
      },
      {
        id: 'c37-doc-2',
        caseId: 'case-37',
        docType: 'transaction_history',
        title: 'MoonKite DEX Pool Transaction Ledger',
        issuedDate: '2026-11-12',
        issuer: 'ChainTrace Explorer (Fictional)',
        summary: 'Records Kira’s $1,200 buy, blocked retail sell orders, and the developer’s $185,000 liquidity drain in 90 seconds.',
        isCrucial: true,
        crossRefIds: ['c37-doc-1', 'c37-doc-3'],
        vocabTermIds: ['transaction', 'audit_trail', 'cash_flow'],
        redFlags: [
          {
            id: 'c37-flag-2',
            label: 'Retail sell order reverted: "TRANSFER_BLOCKED: Non-Whitelisted Seller"',
            explanation:
              'Retail investors were trapped inside the token because the smart contract blocked non-whitelisted sell calls.',
            severity: 'high',
            points: 25,
            fieldRef: 'rows[1]',
          },
          {
            id: 'c37-flag-3',
            label: 'Developer wallet drained $185,000 LP reserves in 90 seconds',
            explanation:
              'Liquidity was never locked; the deployer removed all $185,000 of pooled USDC/ETH reserves at 19:16:30.',
            severity: 'high',
            points: 25,
            fieldRef: 'rows[2]',
          },
        ],
        payload: {
          accountId: 'DEX-POOL-0x88F4',
          ledgerName: 'MoonKite / USDC Liquidity Pool',
          currency: 'USD',
          rows: [
            {
              id: 'c37-tx-1',
              timestamp: '2026-11-12 19:04:12 EST',
              merchantOrParty: 'Kira Tanaka Wallet -> Buy $MOONKITE',
              channel: 'Portal',
              amount: 1200,
              status: 'Cleared',
              referenceCode: 'TX-BUY-901',
            },
            {
              id: 'c37-tx-2',
              timestamp: '2026-11-12 19:15:00 EST',
              merchantOrParty: 'Kira Tanaka Sell Attempt (REVERTED: Non-Whitelisted Seller)',
              channel: 'Portal',
              amount: 1200,
              status: 'Flagged',
              referenceCode: 'TX-ERR-902',
              flagId: 'c37-flag-2',
            },
            {
              id: 'c37-tx-3',
              timestamp: '2026-11-12 19:16:30 EST',
              merchantOrParty: 'Deployer Wallet 0xDEV -> LP_REMOVE_ALL (90s Drain)',
              channel: 'Wire',
              amount: 185000,
              status: 'Flagged',
              referenceCode: 'TX-DRAIN-903',
              flagId: 'c37-flag-3',
            },
          ],
        },
      },
      {
        id: 'c37-doc-3',
        caseId: 'case-37',
        docType: 'financial_statement',
        title: 'MoonKite Pool Reserve Balance Snapshot',
        issuedDate: '2026-11-12',
        issuer: 'ChainTrace Reserve Monitor (Fictional)',
        summary: 'Shows liquidity pool reserves collapsing from $185,000 to $0 immediately after the deployer drain.',
        isCrucial: false,
        crossRefIds: ['c37-doc-2'],
        vocabTermIds: ['assets', 'balance_sheet'],
        redFlags: [
          {
            id: 'c37-flag-4',
            label: 'Pool reserves fell from $185,000 to $0 (100% rug pull)',
            explanation:
              'With $0 reserve liquidity left in the pool, remaining retail token balances have zero exit value.',
            severity: 'medium',
            points: 20,
            fieldRef: 'lineItems[1]',
          },
        ],
        payload: {
          statementType: 'Balance Sheet',
          entityName: 'MoonKite DEX Pool (Fictional)',
          periodLabel: '2026-11-12 19:17 EST Post-Drain',
          lineItems: [
            { label: 'Pre-Drain Pool Liquidity (19:15 EST)', category: 'Asset', amount: 185000 },
            {
              label: 'Post-Drain Pool Reserves (19:17 EST)',
              category: 'Asset',
              amount: 0,
              note: 'Deployer withdrew 100% of USDC backing',
              flagId: 'c37-flag-4',
            },
          ],
          totals: { assets: 0, liabilities: 0, equity: 0 },
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c37-doc-1',
      docBId: 'c37-doc-2',
      prompt: 'Compare the Founder Chat claim ("100% Liquidity Locked" / temporary anti-bot pause) against the DEX Transaction Ledger.',
      mismatchField: 'Claimed "Locked Liquidity" vs $185,000 deployer drain and blocked retail sells',
      explanation: 'The chat promised locked liquidity while the smart contract blocked non-whitelisted sells and let the deployer drain $185,000.',
      mismatchOptions: [
        { id: 'c37-opt-1', label: 'Chat promised 100% locked liquidity vs ledger showing non-whitelisted sell blocks & $185k LP drain' },
        { id: 'c37-opt-2', label: 'Kira’s buy order cleared at 19:04 EST' },
        { id: 'c37-opt-3', label: 'Token ticker spelling in #moonkite-alpha-chat' },
      ],
      correctMismatchOptionId: 'c37-opt-1',
    },
    timelineEvents: [
      {
        id: 'c37-tl-1',
        timestampIso: '2026-11-12T19:00:00Z',
        displayTime: 'Nov 12, 7:00 PM',
        label: 'Founder chat promotes $MOONKITE claiming "100% Locked Liquidity"',
        sourceDocId: 'c37-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c37-tl-2',
        timestampIso: '2026-11-12T19:04:12Z',
        displayTime: 'Nov 12, 7:04 PM',
        label: 'Kira swaps $1,200 into $MOONKITE successfully',
        sourceDocId: 'c37-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c37-tl-3',
        timestampIso: '2026-11-12T19:15:00Z',
        displayTime: 'Nov 12, 7:15 PM',
        label: 'Kira’s sell order reverts due to non-whitelisted honeypot restriction',
        sourceDocId: 'c37-doc-2',
        correctOrderIndex: 2,
      },
      {
        id: 'c37-tl-4',
        timestampIso: '2026-11-12T19:16:30Z',
        displayTime: 'Nov 12, 7:16 PM',
        label: 'Deployer wallet drains all $185,000 liquidity reserves in 90 seconds',
        sourceDocId: 'c37-doc-3',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c37-ip-1',
        timestamp: '2026-11-12 18:55 EST',
        usernameOrAccount: '@moonkite_dev',
        ipAddress: '192.0.2.77',
        claimedLocation: 'Anonymous VPN Exit',
        deviceSummary: 'Web3 Deployer Console',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Deployed honeypot sell-whitelist contract and published fake audit URL moonkite-audit.example.',
      },
      {
        id: 'c37-ip-2',
        timestamp: '2026-11-12 19:04 EST',
        usernameOrAccount: 'kira.tanaka@wallet.example',
        ipAddress: '172.20.4.19',
        claimedLocation: 'Kira Home Fiber',
        deviceSummary: 'Browser Extension Wallet',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Retail investor swap session.',
      },
    ],
    crucialEvidenceIds: ['c37-doc-1', 'c37-doc-2'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'A temporary network outage delayed Kira’s swap confirmation.' },
          { id: 'b', text: 'A centralized exchange froze withdrawals for routine maintenance.' },
          {
            id: 'c',
            text: 'A honeypot meme-token blocked retail investors from selling while the developer drained $185,000 in liquidity pool reserves in 90 seconds.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Retail sells were blocked by the contract while the deployer withdrew all $185,000 from the pool.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'Promoters pitched a fake audit link and "anti-bot sell pause" to lure buys into a contract that allowed only whitelisted developer wallets to sell or pull LP.',
          },
          { id: 'b', text: 'Kira accidentally sent tokens to an invalid burn address.' },
          { id: 'c', text: 'Gas fees exceeded $1,200 on every swap.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Honeypot code disables retail sells while misleading chat messages stall victims until the liquidity drain.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Kira’s initial $1,200 buy transaction clearing at 19:04.' },
          {
            id: 'b',
            text: 'Reverted retail sell log ("Non-Whitelisted Seller"), the $185,000 LP_REMOVE_ALL transaction, and the $0 post-drain reserve balance.',
          },
          { id: 'c', text: 'The channel name #moonkite-alpha-chat.' },
        ],
        correctOptionId: 'b',
        explanation:
          'The reverted sell error and $185,000 LP removal directly contradict the locked-liquidity chat promise.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          {
            id: 'a',
            text: 'The $MOONKITE deployer (@moonkite_dev / 192.0.2.77) controlling the honeypot contract and LP admin key.',
          },
          { id: 'b', text: 'Kira Tanaka’s browser wallet.' },
          { id: 'c', text: 'ChainTrace Explorer analysts.' },
        ],
        correctOptionId: 'a',
        explanation:
          'The token deployer deployed the sell-blocking code and executed the $185,000 LP drain.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'regular_audits', 'access_restrictions'],
    postCaseBreakdown: {
      whatOccurred:
        'Kira Tanaka lost $1,200 in a $185,000 meme-token rug pull where the smart contract blocked retail sell orders and the developer drained all pool liquidity in 90 seconds.',
      howItWorks:
        'Honeypot tokens combine social-media FOMO and fake audit links with smart contract restrictions that allow buys while blocking non-whitelisted sells.',
      businessPrevention:
        'Platforms and launchpads should enforce automated bytecode honeypot simulation, independent liquidity-lock verification, and multi-sig LP timelocks.',
      onlineUserPrevention:
        'Test token contract sellability with independent simulators, verify LP locks on-chain rather than clicking chat audit links, and beware "anti-bot sell pause" excuses.',
    },
  },

  // =========================================================================
  // CASE 38 — Tier 2 — Personal Finance — Bogus Auto-Warranty ACH Auto-Draft
  // =========================================================================
  {
    id: 'case-38',
    caseNumber: 38,
    slug: 'case-38',
    title: 'Case #38: The Bogus Auto-Warranty ACH Auto-Draft',
    difficulty: 2,
    fraudPillar: 'personal_finance',
    fraudSubTypes: ['Subscription Trap', 'Deceptive Mailer Scam'],
    cyberVectors: ['phishing_smishing_vishing'],
    targetTimeSec: 420,
    basePoints: 550,
    briefing: {
      hook: 'New driver Derrick Washington paid a $1.00 "VIN coverage lookup" fee after receiving an urgent "Final Notice: Factory Coverage Expiring" alert—then discovered $189 monthly ACH drafts draining his checking account.',
      victimOrOrgName: 'Derrick Washington (Fictional New Driver)',
      roleContext: 'Consumer Financial Protection Investigator',
      objective:
        'Compare the urgent warranty notice, Derrick’s checking statement, and the state business registry record to expose the unlicensed shell LLC subscription trap.',
      finnickTip:
        'Check the fine print of the $1.00 "VIN lookup" notice against the recurring $189.00 ACH debits and the vendor registry risk notes!',
    },
    documents: [
      {
        id: 'c38-doc-1',
        caseId: 'case-38',
        docType: 'communication',
        title: 'Urgent Notice: "FINAL NOTICE: Factory Coverage Expiring"',
        issuedDate: '2026-10-02',
        issuer: 'MotorGuard Coverage Dept (Fictional)',
        summary: 'Scare-tactic warranty mailer/portal alert asking for a $1.00 VIN check while burying a $189/month auto-draft consent.',
        isCrucial: true,
        crossRefIds: ['c38-doc-2', 'c38-doc-3'],
        vocabTermIds: ['phishing', 'vishing', 'transaction'],
        redFlags: [
          {
            id: 'c38-flag-1',
            label: 'Hidden $189/month recurring ACH clause buried beneath $1.00 "VIN lookup" prompt',
            explanation:
              'Subscription traps use tiny $1 trial/lookup fees to capture bank routing numbers and enroll victims in steep monthly drafts.',
            severity: 'high',
            points: 25,
            fieldRef: 'bodySegments[1]',
          },
          {
            id: 'c38-flag-2',
            label: 'Unofficial lookalike link https://motorguard-claim.example/lookup',
            explanation:
              'Impersonates an automaker factory warranty department despite having zero affiliation with Derrick’s car manufacturer.',
            severity: 'medium',
            points: 20,
            fieldRef: 'links[0]',
          },
        ],
        payload: {
          channel: 'Portal Alert',
          fromDisplay: 'MotorGuard Coverage Notice (Fictional)',
          fromAddressOrNumber: 'notices@motorguard-warranty.example',
          toAddressOrNumber: 'derrick.w@driver-mail.example',
          timestamp: '2026-10-02 11:20 EST',
          subject: 'FINAL NOTICE: Factory Coverage Expiring for 2022 Civic — Immediate Response',
          bodySegments: [
            {
              text: 'WARNING: Your factory bumper-to-bumper warranty is marked EXPIRING. Complete your $1.00 VIN lookup today to prevent out-of-pocket repair liability.',
            },
            {
              text: '*Tiny footer print: Authorizing $1.00 verification enrolls checking account in $189.00/mo service club auto-draft until cancelled by certified mail.',
              redFlagId: 'c38-flag-1',
            },
          ],
          links: [
            {
              displayText: 'Verify VIN Coverage ($1.00)',
              actualHref: 'https://motorguard-claim.example/lookup',
              redFlagId: 'c38-flag-2',
            },
          ],
        },
      },
      {
        id: 'c38-doc-2',
        caseId: 'case-38',
        docType: 'bank_statement',
        title: 'Derrick Washington Checking Statement (****-3041)',
        issuedDate: '2026-12-05',
        issuer: 'Harborview Community Bank (Fictional)',
        summary: 'Shows $1.00 lookup charge followed by two $189.00 recurring ACH drafts ($379 total drained).',
        isCrucial: true,
        crossRefIds: ['c38-doc-1'],
        vocabTermIds: ['bank_reconciliation', 'transaction'],
        redFlags: [
          {
            id: 'c38-flag-3',
            label: 'Unauthorized $189.00/mo recurring ACH drafts triggered after $1.00 lookup',
            explanation:
              'MotorGuard used the checking details submitted for the $1.00 lookup to pull $189/month automatically.',
            severity: 'high',
            points: 25,
            fieldRef: 'entries[2]',
          },
        ],
        payload: {
          bankName: 'Harborview Community Bank (Fictional)',
          accountHolder: 'Derrick Washington (Fictional)',
          accountNumberMasked: '****-3041',
          routingNumber: '021000021',
          periodStart: '2026-10-01',
          periodEnd: '2026-12-05',
          openingBalance: 1850,
          closingBalance: 1471,
          entries: [
            {
              id: 'c38-bs-1',
              date: '2026-10-03',
              description: 'MOTORGUARD VIN LOOKUP VERIFY',
              type: 'debit',
              amount: 1,
              balanceAfter: 1849,
            },
            {
              id: 'c38-bs-2',
              date: '2026-11-03',
              description: 'ACH AUTO-DRAFT MOTORGUARD SVC CLUB',
              type: 'debit',
              amount: 189,
              balanceAfter: 1660,
            },
            {
              id: 'c38-bs-3',
              date: '2026-12-03',
              description: 'ACH AUTO-DRAFT MOTORGUARD SVC CLUB (RECURRING)',
              type: 'debit',
              amount: 189,
              balanceAfter: 1471,
              flagId: 'c38-flag-3',
            },
          ],
        },
      },
      {
        id: 'c38-doc-3',
        caseId: 'case-38',
        docType: 'vendor_record',
        title: 'State Registry & Underwriter Check: MotorGuard LLC',
        issuedDate: '2026-12-06',
        issuer: 'State Dept of Insurance & Business Registry (Fictional)',
        summary: 'Confirms MotorGuard Coverage LLC is an unlicensed shell company with no real auto-warranty underwriter.',
        isCrucial: true,
        crossRefIds: ['c38-doc-1'],
        vocabTermIds: ['vendor', 'internal_controls'],
        redFlags: [
          {
            id: 'c38-flag-4',
            label: 'Unlicensed shell LLC with P.O. Box address and 47 consumer billing complaints',
            explanation:
              'MotorGuard holds no state service-contract license and has zero affiliation with any automaker.',
            severity: 'high',
            points: 25,
            fieldRef: 'bankRoutingNumber',
          },
        ],
        payload: {
          vendorId: 'REG-9904',
          legalName: 'MotorGuard Coverage LLC (Fictional Shell)',
          contactName: 'Registered Agent Drop-Box',
          contactEmail: 'compliance@motorguard-warranty.example',
          phoneFictional: '555-019-4402',
          addressFictional: 'P.O. Box 8841, Wilmington, DE (Virtual Maildrop)',
          taxIdMasked: '**-***9021',
          bankRoutingNumber: '074000078',
          bankAccountMasked: '****-5582',
          onboardedDate: '2026-08-19',
          verifiedBy: 'Consumer Registry Audit',
          riskNotes: 'UNLICENSED ENTITY: No auto-warranty underwriter license; 47 consumer ACH trap complaints.',
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c38-doc-1',
      docBId: 'c38-doc-2',
      prompt: 'Cross-reference the "$1.00 VIN Lookup" notice against Derrick’s checking account statement.',
      mismatchField: '$1.00 one-time lookup pitch vs $189.00/month recurring ACH auto-drafts',
      explanation: 'Derrick believed he authorized a $1.00 VIN check, but the mailer’s hidden terms triggered $189.00 monthly drafts.',
      mismatchOptions: [
        { id: 'c38-opt-1', label: 'Derrick’s vehicle model year (2022 Civic)' },
        { id: 'c38-opt-2', label: '$1.00 "VIN lookup" offer vs unauthorized $189/month recurring ACH drafts' },
        { id: 'c38-opt-3', label: 'Harborview Community Bank routing number' },
      ],
      correctMismatchOptionId: 'c38-opt-2',
    },
    timelineEvents: [
      {
        id: 'c38-tl-1',
        timestampIso: '2026-10-02T11:20:00Z',
        displayTime: 'Oct 2, 11:20 AM',
        label: '"Final Notice: Factory Coverage Expiring" alert pressures Derrick into $1 lookup',
        sourceDocId: 'c38-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c38-tl-2',
        timestampIso: '2026-10-03T14:05:00Z',
        displayTime: 'Oct 3, 2:05 PM',
        label: 'Derrick enters checking details on motorguard-claim.example for $1.00 fee',
        sourceDocId: 'c38-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c38-tl-3',
        timestampIso: '2026-11-03T06:00:00Z',
        displayTime: 'Nov 3, 6:00 AM',
        label: 'First unauthorized $189.00 ACH auto-draft hits checking account',
        sourceDocId: 'c38-doc-2',
        correctOrderIndex: 2,
      },
      {
        id: 'c38-tl-4',
        timestampIso: '2026-12-06T10:30:00Z',
        displayTime: 'Dec 6, 10:30 AM',
        label: 'State registry confirms MotorGuard LLC is an unlicensed shell entity',
        sourceDocId: 'c38-doc-3',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c38-ip-1',
        timestamp: '2026-10-03 14:02 EST',
        usernameOrAccount: 'derrick.w@driver-mail.example',
        ipAddress: '172.18.12.40',
        claimedLocation: 'Derrick Mobile Carrier',
        deviceSummary: 'iOS Safari',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Victim visited motorguard-claim.example to pay $1.00 lookup fee.',
      },
      {
        id: 'c38-ip-2',
        timestamp: '2026-10-03 14:06 EST',
        usernameOrAccount: 'ach-batch@motorguard-warranty.example',
        ipAddress: '198.51.100.201',
        claimedLocation: 'Offshore Billing Aggregator',
        deviceSummary: 'Automated ACH Batcher',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Enrolled victim checking token into $189/month recurring debit schedule.',
      },
    ],
    crucialEvidenceIds: ['c38-doc-1', 'c38-doc-2', 'c38-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'A deceptive "Final Notice" auto-warranty pitch tricked Derrick into paying $1.00, triggering unauthorized $189/month ACH drafts by an unlicensed shell LLC.',
          },
          { id: 'b', text: 'Derrick’s car dealer charged an official factory warranty renewal.' },
          { id: 'c', text: 'Harborview Bank overcharged Derrick $189 in ATM fees.' },
        ],
        correctOptionId: 'a',
        explanation:
          'The $1.00 lookup was a subscription-trap hook that enrolled Derrick in $189/month drafts.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'A mechanic billed Derrick’s debit card after an oil change.' },
          {
            id: 'b',
            text: 'Scare-tactic "Factory Coverage Expiring" language induced Derrick to enter checking info for a $1.00 check while burying $189/mo recurring terms in fine print.',
          },
          { id: 'c', text: 'Derrick’s employer misdirected his payroll deposit.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Fake urgency plus tiny trial fees are standard subscription-trap techniques.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Only Derrick’s opening checking balance of $1,850.' },
          { id: 'b', text: 'The date Derrick bought his 2022 Civic.' },
          {
            id: 'c',
            text: 'The hidden $189/mo clause in the mailer, two $189 ACH debits on the bank statement, and the state registry confirming MotorGuard is an unlicensed shell.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Linking the hidden fine print, the $189 ACH debits, and the unlicensed shell record proves the scam.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Harborview Community Bank.' },
          {
            id: 'b',
            text: 'MotorGuard Coverage LLC (unlicensed shell operators behind motorguard-claim.example and IP 198.51.100.201).',
          },
          { id: 'c', text: 'The automaker’s official dealership warranty desk.' },
        ],
        correctOptionId: 'b',
        explanation:
          'MotorGuard Coverage LLC operated the deceptive mailer and automated $189/month ACH drafts.',
      },
    ],
    recommendedControlIds: ['vendor_verification', 'bank_reconciliation', 'regular_audits'],
    postCaseBreakdown: {
      whatOccurred:
        'Derrick Washington was lured by a scare-tactic "Factory Coverage Expiring" notice into paying $1.00 for a VIN lookup, resulting in recurring $189/month ACH drafts by an unlicensed shell LLC.',
      howItWorks:
        'Bogus warranty outfits mail or email official-looking "Final Notices" to new vehicle owners, collecting bank or card details via a $1 fee and burying expensive monthly billing in fine print.',
      businessPrevention:
        'Payment processors and banks should flag high-complaint shell LLCs using virtual maildrops and mismatch between $1 verification charges and $189 recurring debits.',
      onlineUserPrevention:
        'Verify warranty status directly with your automaker or dealership, never give checking/ACH numbers for $1 "lookups," and review bank statements monthly to place ACH stop-payments immediately.',
    },
  },

  // =========================================================================
  // CASE 39 — Tier 2 — Business Accounting — Staged Water-Damaged Write-Off
  // =========================================================================
  {
    id: 'case-39',
    caseNumber: 39,
    slug: 'case-39',
    title: 'Case #39: The Staged "Water-Damaged" Inventory Write-Off',
    difficulty: 2,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Inventory Larceny', 'Fraudulent Write-Off'],
    cyberVectors: ['account_takeover'],
    targetTimeSec: 450,
    basePoints: 600,
    briefing: {
      hook: 'Granite Peak Outdoor Gear’s warehouse manager wrote off 35 brand-new Alpine Summit 2P tents ($10,500) as "flood-damaged and destroyed"—yet the exact serial numbers surfaced on an online resale marketplace.',
      victimOrOrgName: 'Granite Peak Outdoor Gear (Fictional)',
      roleContext: 'Inventory & Forensic Accounting Investigator',
      objective:
        'Cross-reference the clean warehouse receiving slip, the Income Statement write-off, and the online resale payout receipt to prove the inventory theft and recalculate true Net Profit.',
      finnickTip:
        'Compare the "destroyed" write-off on the Income Statement against the serial numbers on the TrailSwap resale receipt, then use the Profit Calculator without the fake $10,500 write-off!',
    },
    documents: [
      {
        id: 'c39-doc-1',
        caseId: 'case-39',
        docType: 'delivery_record',
        title: 'Warehouse Receiving Slip #DR-3904 (Alpine Tents)',
        issuedDate: '2026-10-10',
        issuer: 'Granite Peak Warehouse Bay 4 (Fictional)',
        summary: 'Confirms 35 Alpine Summit 2P Tents (serials ALP-3901 to ALP-3935) arrived in mint sealed factory cartons.',
        isCrucial: false,
        crossRefIds: ['c39-doc-2', 'c39-doc-3'],
        vocabTermIds: ['assets', 'audit_trail'],
        redFlags: [],
        payload: {
          deliveryId: 'DR-3904',
          poNumber: 'PO-3900',
          carrier: 'Cascade Freight Express',
          shippedDate: '2026-10-08',
          receivedDate: '2026-10-10',
          receivedBy: 'B. Kowalski (Warehouse Mgr)',
          warehouseLocation: 'Dry Storage Bay 4 (Elevated Racks)',
          itemsDelivered: [
            {
              description: 'Alpine Summit 2P Tent (Serials ALP-3901 to ALP-3935, Wholesale $300/ea)',
              qtyOrdered: 35,
              qtyReceived: 35,
              conditionNote: 'Mint sealed factory cartons — zero moisture damage',
            },
          ],
        },
      },
      {
        id: 'c39-doc-2',
        caseId: 'case-39',
        docType: 'financial_statement',
        title: 'October Store P&L & Inventory Write-Off Ledger',
        issuedDate: '2026-10-31',
        issuer: 'Granite Peak Accounting (Fictional)',
        summary: 'Books a $10,500 "Flood-Damaged Tent Write-Off" expense that drops reported Net Profit from $22,000 to $11,500.',
        isCrucial: true,
        crossRefIds: ['c39-doc-1', 'c39-doc-3'],
        vocabTermIds: ['income_statement', 'profit', 'expenses', 'larceny'],
        redFlags: [
          {
            id: 'c39-flag-1',
            label: '$10,500 "Flood-Damaged & Destroyed" write-off for 35 tents with zero disposal proof',
            explanation:
              'Warehouse manager entered a $10,500 spoilage write-off without a third-party inspection or dumpster haul ticket, lowering Net Profit from $22,000 to $11,500.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[2]',
          },
        ],
        payload: {
          statementType: 'Income Statement',
          entityName: 'Granite Peak Outdoor Gear (Fictional)',
          periodLabel: 'October 2026 Operations',
          lineItems: [
            { label: 'Verified Retail & Online Gear Sales', category: 'Revenue', amount: 48000 },
            { label: 'Legitimate Cost of Goods & Store Expenses', category: 'Expense', amount: 26000 },
            {
              label: 'Flood-Damaged Inventory Write-Off (35 Tents ALP-3901..3935 — Destroyed)',
              category: 'Expense',
              amount: 10500,
              note: 'Self-approved by B. Kowalski using overwritten manager override',
              flagId: 'c39-flag-1',
            },
          ],
          totals: { revenue: 48000, expenses: 36500, netProfit: 11500 },
        },
      },
      {
        id: 'c39-doc-3',
        caseId: 'case-39',
        docType: 'receipt',
        title: 'TrailSwap Online Marketplace Seller Payout Receipt',
        issuedDate: '2026-10-25',
        issuer: 'TrailSwap Outdoor Marketplace (Fictional)',
        summary: 'Shows seller @B_Kowalski_Outdoors sold 35 brand-new sealed Alpine Summit 2P Tents (ALP-3901..3935) for $10,500.',
        isCrucial: true,
        crossRefIds: ['c39-doc-2'],
        vocabTermIds: ['receipt', 'larceny', 'embezzlement'],
        redFlags: [
          {
            id: 'c39-flag-2',
            label: 'Exact "destroyed" serials ALP-3901..3935 sold brand-new online for $10,500',
            explanation:
              'Proves the 35 tents were never flood-damaged—they were stolen and fenced online for personal profit.',
            severity: 'high',
            points: 25,
            fieldRef: 'items[0]',
          },
        ],
        payload: {
          receiptNumber: 'TS-99210',
          merchantName: 'TrailSwap Marketplace Payout (Fictional)',
          merchantDomainOrAddress: 'seller-payouts.trail-swap.example (@B_Kowalski_Outdoors)',
          timestamp: '2026-10-25 16:40 EST',
          paymentMethod: 'Seller Direct Payout',
          last4: '8821',
          items: [
            {
              name: '35x Brand-New Sealed Alpine Summit 2P Tents (Serials ALP-3901 to ALP-3935)',
              price: 10500,
              flagId: 'c39-flag-2',
            },
          ],
          totalPaid: 10500,
          authorizationCode: 'TS-PAY-3935',
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c39-doc-2',
      docBId: 'c39-doc-3',
      prompt: 'Cross-reference the $10,500 "Flood-Damaged & Destroyed" write-off on the P&L against the TrailSwap Marketplace Payout Receipt.',
      mismatchField: 'Serials ALP-3901..3935 written off as "destroyed" vs sold brand-new online for $10,500',
      explanation: 'The exact 35 tent serial numbers written off as flood-destroyed were sold brand-new on TrailSwap by the warehouse manager.',
      mismatchOptions: [
        { id: 'c39-opt-1', label: 'Verified retail gear sales total ($48,000)' },
        { id: 'c39-opt-2', label: 'Freight carrier name (Cascade Freight Express)' },
        { id: 'c39-opt-3', label: '35 tents (ALP-3901..3935) booked as flood-destroyed vs sold brand-new online for $10,500' },
      ],
      correctMismatchOptionId: 'c39-opt-3',
    },
    timelineEvents: [
      {
        id: 'c39-tl-1',
        timestampIso: '2026-10-10T09:15:00Z',
        displayTime: 'Oct 10, 9:15 AM',
        label: '35 Alpine Summit tents (ALP-3901..3935) arrive in mint dry condition',
        sourceDocId: 'c39-doc-1',
        correctOrderIndex: 0,
      },
      {
        id: 'c39-tl-2',
        timestampIso: '2026-10-18T22:10:00Z',
        displayTime: 'Oct 18, 10:10 PM',
        label: 'Kowalski uses hijacked controller credentials from 192.0.2.91 to post $10,500 flood write-off',
        sourceDocId: 'c39-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c39-tl-3',
        timestampIso: '2026-10-25T16:40:00Z',
        displayTime: 'Oct 25, 4:40 PM',
        label: 'All 35 sealed tents sell on TrailSwap under @B_Kowalski_Outdoors for $10,500',
        sourceDocId: 'c39-doc-3',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c39-ip-1',
        timestamp: '2026-10-10 09:20 EST',
        usernameOrAccount: 'b.kowalski@granitepeak.example',
        ipAddress: '10.40.5.12',
        claimedLocation: 'Warehouse Dock Terminal',
        deviceSummary: 'Barcode Scanner Tablet',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Logged incoming delivery #DR-3904.',
      },
      {
        id: 'c39-ip-2',
        timestamp: '2026-10-18 22:10 EST',
        usernameOrAccount: 'controller_admin@granitepeak.example',
        ipAddress: '192.0.2.91',
        claimedLocation: 'Off-Site Home Broadband',
        deviceSummary: 'Personal Laptop',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Warehouse manager used shared controller override login to self-approve the $10,500 flood write-off.',
      },
    ],
    equationCheck: {
      equationType: 'profit',
      prompt: 'Remove the fake $10,500 flood write-off: calculate true Net Profit ($) from Verified Revenue ($48,000) minus Legitimate Expenses ($26,000).',
      prefill: { revenue: 48000, costs: 26000 },
      expectedDiscrepancy: 22000,
    },
    crucialEvidenceIds: ['c39-doc-2', 'c39-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Warehouse manager B. Kowalski falsely wrote off 35 brand-new tents ($10,500) as flood-destroyed while selling them online for personal profit.',
          },
          { id: 'b', text: 'A roof leak ruined 35 tents in Elevated Dry Storage Bay 4.' },
          { id: 'c', text: 'Cascade Freight lost the 35 tents in transit.' },
        ],
        correctOptionId: 'a',
        explanation:
          'All 35 tents arrived undamaged and were resold sealed on TrailSwap for $10,500.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'The store POS double-counted October retail sales.' },
          {
            id: 'b',
            text: 'Kowalski used shared controller credentials after hours to approve a bogus $10,500 spoilage write-off without independent physical inspection.',
          },
          { id: 'c', text: 'TrailSwap accidentally shipped free replacement tents.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Weak segregation of duties and shared override credentials let the warehouse manager conceal inventory theft as spoilage.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'The carrier name on Receiving Slip #DR-3904.' },
          { id: 'b', text: 'The $48,000 store retail revenue figure alone.' },
          {
            id: 'c',
            text: 'Receiving Slip #DR-3904 (mint condition), the $10,500 P&L write-off, and the TrailSwap receipt matching serials ALP-3901..3935.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Serial-number matching between the "destroyed" write-off and the online resale receipt proves inventory larceny.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Granite Peak’s accounting software vendor.' },
          {
            id: 'b',
            text: 'Warehouse Manager B. Kowalski (@B_Kowalski_Outdoors), abusing shared controller override access.',
          },
          { id: 'c', text: 'Cascade Freight Express drivers.' },
        ],
        correctOptionId: 'b',
        explanation:
          'B. Kowalski received the tents, posted the fake write-off via controller override, and sold them under his seller handle.',
      },
    ],
    recommendedControlIds: ['separation_of_duties', 'access_restrictions', 'regular_audits', 'accurate_recordkeeping'],
    postCaseBreakdown: {
      whatOccurred:
        'Warehouse Manager B. Kowalski stole 35 Alpine Summit tents worth $10,500, masked the loss as a "flood-damaged" write-off, and sold the sealed units on TrailSwap.',
      howItWorks:
        'Inventory larceny often hides behind bogus spoilage, shrinkage, or damage write-offs when the person controlling physical stock can also approve accounting adjustments.',
      businessPrevention:
        'Require independent manager sign-off and photo/disposal proof for inventory write-offs, ban shared admin credentials, and perform surprise cycle counts.',
      onlineUserPrevention:
        'When buying discounted "new sealed" gear on resale sites, check serial legitimacy and avoid sellers moving bulk commercial lots without store provenance.',
    },
  },

  // =========================================================================
  // CASE 40 — Tier 3 — Investment — Inflated HealthTech 2.4x M&A Valuation
  // =========================================================================
  {
    id: 'case-40',
    caseNumber: 40,
    slug: 'case-40',
    title: 'Case #40: The Inflated HealthTech 2.4x M&A Valuation',
    difficulty: 3,
    fraudPillar: 'investment',
    fraudSubTypes: ['M&A Valuation Fraud', 'Fictitious Revenue'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 480,
    basePoints: 650,
    briefing: {
      hook: 'MedPulse Telehealth pitched Meridian Venture Partners a $38,000,000 buyout citing $15.8M in annual revenue—yet bank collections and cancelled hospital clinic emails suggest real revenue is far lower.',
      victimOrOrgName: 'Meridian Venture Partners (Fictional Acquirer)',
      roleContext: 'M&A Forensic Due Diligence Lead',
      objective:
        'Audit MedPulse’s M&A Pitch Income Statement against verified bank cash collections ($5,000,000) and cancelled hospital emails, then apply Hamilton Partners’ 2.4x HealthTech M&A Revenue benchmark ($12,000,000 fair value) to expose the $26,000,000 overvaluation.',
      finnickTip:
        'Real Revenue ($5,000,000) × 2.4x HealthTech M&A benchmark = $12,000,000 fair valuation! Compare that to the $38,000,000 buyout pitch in the Math Audit!',
    },
    documents: [
      {
        id: 'c40-doc-1',
        caseId: 'case-40',
        docType: 'financial_statement',
        title: 'MedPulse Telehealth FY2026 M&A Pitch Statement',
        issuedDate: '2026-11-15',
        issuer: 'MedPulse Telehealth Corp (Fictional Target)',
        summary: 'Reports $15,800,000 total revenue ($5M active + $10.8M uncollected pilot pipeline) to justify a $38,000,000 buyout price.',
        isCrucial: true,
        crossRefIds: ['c40-doc-2', 'c40-doc-3'],
        vocabTermIds: ['valuation_multiple', 'revenue', 'income_statement', 'channel_stuffing'],
        redFlags: [
          {
            id: 'c40-flag-1',
            label: '$10,800,000 "Projected Pilot Pipeline" booked as earned revenue to pitch $38M buyout',
            explanation:
              'Non-binding or cancelled hospital pilots cannot be booked as revenue; stripping them cuts revenue from $15.8M to $5.0M.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[1]',
          },
        ],
        payload: {
          statementType: 'Income Statement',
          entityName: 'MedPulse Telehealth (Fictional — $38M Ask @ ~2.4x Pitch)',
          periodLabel: 'FY2026 M&A Data Room Pitch',
          lineItems: [
            { label: 'Verified Paid Clinic Subscriptions (Cash Collected)', category: 'Revenue', amount: 5000000 },
            {
              label: 'Hospital Pilot LOIs & Projected Rollout Pipeline (Booked as Revenue)',
              category: 'Revenue',
              amount: 10800000,
              note: 'Used to claim $15.8M Revenue and $38,000,000 Buyout Valuation (2.4x)',
              flagId: 'c40-flag-1',
            },
            { label: 'Operating & Telehealth Engineering Costs', category: 'Expense', amount: 4200000 },
          ],
          totals: { revenue: 15800000, expenses: 4200000, netProfit: 11600000 },
        },
      },
      {
        id: 'c40-doc-2',
        caseId: 'case-40',
        docType: 'bank_statement',
        title: 'MedPulse Operating Treasury Statement (FY2026)',
        issuedDate: '2026-11-18',
        issuer: 'Pacific Crest Commercial Bank (Fictional)',
        summary: 'Proves actual cash collections from all paying hospital clinics totaled exactly $5,000,000—zero cash from the $10.8M pilots.',
        isCrucial: true,
        crossRefIds: ['c40-doc-1'],
        vocabTermIds: ['bank_reconciliation', 'cash_flow', 'valuation_multiple'],
        redFlags: [
          {
            id: 'c40-flag-2',
            label: 'Total verified cash revenue is $5,000,000 ($0 collected on $10.8M pilot claims)',
            explanation:
              'At Hamilton Partners’ 2.4x HealthTech M&A Revenue benchmark, $5,000,000 real revenue supports a $12,000,000 fair valuation—$26,000,000 below the $38,000,000 ask.',
            severity: 'high',
            points: 25,
            fieldRef: 'entries[4]',
          },
        ],
        payload: {
          bankName: 'Pacific Crest Commercial Bank (Fictional)',
          accountHolder: 'MedPulse Telehealth Corp (Fictional)',
          accountNumberMasked: '****-4090',
          routingNumber: '121000358',
          periodStart: '2026-01-01',
          periodEnd: '2026-11-18',
          openingBalance: 0,
          closingBalance: 5000000,
          entries: [
            { id: 'c40-bs-1', date: '2026-03-31', description: 'Q1 VERIFIED CLINIC SUBSCRIPTION COLLECTIONS', type: 'credit', amount: 1200000, balanceAfter: 1200000 },
            { id: 'c40-bs-2', date: '2026-06-30', description: 'Q2 VERIFIED CLINIC SUBSCRIPTION COLLECTIONS', type: 'credit', amount: 1250000, balanceAfter: 2450000 },
            { id: 'c40-bs-3', date: '2026-09-30', description: 'Q3 VERIFIED CLINIC SUBSCRIPTION COLLECTIONS', type: 'credit', amount: 1250000, balanceAfter: 3700000 },
            { id: 'c40-bs-4', date: '2026-11-15', description: 'Q4 VERIFIED CLINIC SUBSCRIPTION COLLECTIONS', type: 'credit', amount: 1300000, balanceAfter: 5000000 },
            {
              id: 'c40-bs-5',
              date: '2026-11-18',
              description: 'UNCOLLECTED PILOT RECEIVABLES CHECK ($0 RECEIVED OF $10.8M CLAIMED)',
              type: 'credit',
              amount: 0,
              balanceAfter: 5000000,
              flagId: 'c40-flag-2',
            },
          ],
        },
      },
      {
        id: 'c40-doc-3',
        caseId: 'case-40',
        docType: 'communication',
        title: 'Cancelled Hospital Clinic Pilot Confirmation Email',
        issuedDate: '2026-10-12',
        issuer: 'Valley Regional Hospital Network (Fictional)',
        summary: 'Hospital procurement confirms the $10.8M pilot group cancelled before paid rollout; MedPulse’s M&A broker concealed it.',
        isCrucial: true,
        crossRefIds: ['c40-doc-1'],
        vocabTermIds: ['bec', 'audit_trail'],
        redFlags: [
          {
            id: 'c40-flag-3',
            label: 'Hospital network explicitly terminated pilot with $0 paid rollout',
            explanation:
              'Confirms the $10.8M pilot revenue line item was already cancelled a month before the $38M buyout pitch.',
            severity: 'high',
            points: 25,
            fieldRef: 'bodySegments[1]',
          },
        ],
        payload: {
          channel: 'Email',
          fromDisplay: 'Dr. Hannah Cho — Valley Regional Procurement (Fictional)',
          fromAddressOrNumber: 'procurement@valleyregional-health.example',
          toAddressOrNumber: 'deals@medpulse-telehealth.example',
          timestamp: '2026-10-12 13:45 EST',
          subject: 'Re: Telehealth Pilot Termination — No Paid Contract Conversion',
          bodySegments: [
            { text: 'Thank you for the trial period. ' },
            {
              text: 'Please confirm receipt that our hospital consortium is cancelling the MedPulse pilot effective immediately with zero paid subscriptions or future fees owed.',
              redFlagId: 'c40-flag-3',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c40-doc-1',
      docBId: 'c40-doc-2',
      prompt: 'Cross-reference MedPulse’s $15.8M M&A Pitch Income Statement ($38M valuation) against actual bank collections ($5.0M).',
      mismatchField: 'Claimed $15.8M revenue ($38M buyout) vs $5.0M verified cash ($12M fair value at 2.4x)',
      explanation: 'Real revenue is $5,000,000, yielding a $12,000,000 fair value at 2.4x—meaning the $38,000,000 pitch is overvalued by $26,000,000.',
      mismatchOptions: [
        { id: 'c40-opt-1', label: 'Claimed $15.8M revenue ($38M pitch) vs $5.0M real cash ($12M fair value at 2.4x) — $26M overvaluation' },
        { id: 'c40-opt-2', label: 'Operating engineering expenses ($4.2M)' },
        { id: 'c40-opt-3', label: 'Q1 vs Q4 subscription collection timing' },
      ],
      correctMismatchOptionId: 'c40-opt-1',
    },
    timelineEvents: [
      {
        id: 'c40-tl-1',
        timestampIso: '2026-10-12T13:45:00Z',
        displayTime: 'Oct 12, 1:45 PM',
        label: 'Valley Regional Hospital cancels telehealth pilot with $0 paid rollout',
        sourceDocId: 'c40-doc-3',
        correctOrderIndex: 0,
      },
      {
        id: 'c40-tl-2',
        timestampIso: '2026-11-15T09:00:00Z',
        displayTime: 'Nov 15, 9:00 AM',
        label: 'MedPulse uploads $15.8M revenue pitch ($38M ask) including $10.8M dead pilots',
        sourceDocId: 'c40-doc-1',
        correctOrderIndex: 1,
      },
      {
        id: 'c40-tl-3',
        timestampIso: '2026-11-18T15:30:00Z',
        displayTime: 'Nov 18, 3:30 PM',
        label: 'Treasury bank reconciliation confirms only $5,000,000 real annual revenue',
        sourceDocId: 'c40-doc-2',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c40-ip-1',
        timestamp: '2026-11-14 21:18 EST',
        usernameOrAccount: 'dataroom-admin@medpulse-telehealth.example',
        ipAddress: '203.0.113.155',
        claimedLocation: 'Unverified External Proxy',
        deviceSummary: 'Data Room Uploader',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Deleted Valley Regional cancellation email from M&A data room and uploaded inflated $15.8M pitch deck.',
      },
      {
        id: 'c40-ip-2',
        timestamp: '2026-11-18 10:05 EST',
        usernameOrAccount: 'diligence@meridian-vp.example',
        ipAddress: '10.88.14.6',
        claimedLocation: 'Meridian VP Diligence Office',
        deviceSummary: 'Analyst Workstation',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Pulled direct bank-confirmed treasury collections.',
      },
    ],
    equationCheck: {
      equationType: 'profit',
      prompt: 'Hamilton Partners HealthTech M&A benchmark is 2.4x Revenue ($5,000,000 × 2.4 = $12,000,000 fair value). Calculate the exact overvaluation ($): Pitch Ask ($38,000,000) minus Fair Valuation ($12,000,000).',
      prefill: { revenue: 38000000, costs: 12000000 },
      expectedDiscrepancy: 26000000,
    },
    crucialEvidenceIds: ['c40-doc-1', 'c40-doc-2', 'c40-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          { id: 'a', text: 'MedPulse’s hospital customers delayed wire settlements by 48 hours.' },
          {
            id: 'b',
            text: 'MedPulse pitched a $38,000,000 buyout using $15.8M claimed revenue when real verified revenue is $5,000,000—making fair 2.4x value $12,000,000 ($26,000,000 overvaluation).',
          },
          { id: 'c', text: 'Meridian Venture Partners misapplied a 10x software multiple.' },
        ],
        correctOptionId: 'b',
        explanation:
          '$5,000,000 × 2.4 = $12,000,000 fair valuation, exposing a $26,000,000 gap versus the $38,000,000 pitch.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          {
            id: 'a',
            text: 'MedPulse booked $10.8M of cancelled hospital pilots as earned revenue and scrubbed the termination notice from the M&A data room.',
          },
          { id: 'b', text: 'Pacific Crest Bank omitted $10.8M of cleared wires.' },
          { id: 'c', text: 'Hamilton Partners lowered the industry M&A multiple mid-deal.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Including cancelled non-binding pilots as revenue artificially tripled top-line sales.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Only the $4.2M operating expense line item.' },
          { id: 'b', text: 'Meridian’s office analyst login on November 18.' },
          {
            id: 'c',
            text: 'Bank collections confirming $5,000,000 cash revenue plus Valley Regional’s October 12 pilot cancellation email.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Direct treasury bank receipts and the hospital cancellation prove $10.8M of claimed revenue never existed.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Valley Regional Hospital procurement.' },
          { id: 'b', text: 'Hamilton Partners market research analysts.' },
          {
            id: 'c',
            text: 'MedPulse Telehealth deal insiders operating dataroom-admin@medpulse-telehealth.example (IP 203.0.113.155).',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'MedPulse’s data-room admin fabricated the $15.8M revenue deck and suppressed the hospital cancellation.',
      },
    ],
    recommendedControlIds: ['bank_reconciliation', 'regular_audits', 'accurate_recordkeeping', 'vendor_verification'],
    postCaseBreakdown: {
      whatOccurred:
        'MedPulse Telehealth inflated its annual revenue from $5,000,000 to $15,800,000 using cancelled pilots to demand $38,000,000—$26,000,000 above its $12,000,000 fair value at 2.4x revenue.',
      howItWorks:
        'In M&A valuation fraud, sellers book non-binding letters of intent or cancelled pilots as revenue because every $1 of fake revenue gets multiplied by the deal’s valuation multiple.',
      businessPrevention:
        'Always perform bank-statement cash-collection proof ("proof of cash") and direct customer confirmation calls before closing an acquisition.',
      onlineUserPrevention:
        'Whether evaluating private investments or public filings, compare claimed revenue growth against audited operating cash flows and customer retention.',
    },
  },

  // =========================================================================
  // CASE 41 — Tier 3 — Business Accounting — SaaS ARR One-Time Fee Illusion
  // =========================================================================
  {
    id: 'case-41',
    caseNumber: 41,
    slug: 'case-41',
    title: 'Case #41: The SaaS ARR One-Time Fee Illusion',
    difficulty: 3,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['Revenue Misclassification', 'SaaS ARR Inflation'],
    cyberVectors: ['bec_fake_invoice'],
    targetTimeSec: 450,
    basePoints: 650,
    briefing: {
      hook: 'Ahead of Series B due diligence, CloudBridge Enterprise Software claimed $780,000 in Annual Recurring Revenue (ARR)—but $180,000 looks suspiciously non-recurring.',
      victimOrOrgName: 'CloudBridge Enterprise Software (Fictional)',
      roleContext: 'SaaS Revenue & Series B Forensic Auditor',
      objective:
        'Inspect the Series B ARR summary, Invoice #CB-4109, and the Sales VP’s internal directive to strip out the $180,000 of one-time migration fees and non-renewing pilots.',
      finnickTip:
        'True SaaS ARR only counts repeating annual subscription contracts—never one-time consulting or free/non-renewing pilots!',
    },
    documents: [
      {
        id: 'c41-doc-1',
        caseId: 'case-41',
        docType: 'financial_statement',
        title: 'CloudBridge Series B ARR & Revenue Summary',
        issuedDate: '2026-11-20',
        issuer: 'CloudBridge RevOps Deck (Fictional)',
        summary: 'Reports $780,000 "Total ARR" by blending $600,000 true recurring subscriptions with $180,000 one-time & pilot items.',
        isCrucial: true,
        crossRefIds: ['c41-doc-2', 'c41-doc-3'],
        vocabTermIds: ['arr', 'valuation_multiple', 'revenue', 'income_statement'],
        redFlags: [
          {
            id: 'c41-flag-1',
            label: '$180,000 one-time migration & non-renewing pilots misclassified as Recurring ARR',
            explanation:
              'Inflated ARR from $600,000 to $780,000 (+30%) to command a higher SaaS valuation multiple in Series B fundraising.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[1]',
          },
        ],
        payload: {
          statementType: 'Income Statement',
          entityName: 'CloudBridge Enterprise Software (Fictional)',
          periodLabel: 'Series B ARR Bridge (Nov 2026)',
          lineItems: [
            { label: 'Verified Annual SaaS Subscriptions (True ARR)', category: 'Revenue', amount: 600000 },
            {
              label: 'Migration Consulting & Pilot Agreements (Booked as ARR)',
              category: 'Revenue',
              amount: 180000,
              note: 'Reclassified from non-recurring services to boost ARR multiple',
              flagId: 'c41-flag-1',
            },
          ],
          totals: { revenue: 780000, expenses: 310000, netProfit: 470000 },
        },
      },
      {
        id: 'c41-doc-2',
        caseId: 'case-41',
        docType: 'invoice',
        title: 'Invoice #CB-4109: Migration & Sandbox Pilot Schedule',
        issuedDate: '2026-11-18',
        issuer: 'CloudBridge Billing Desk (Fictional)',
        summary: 'Itemizes $110,000 in one-time legacy data migration consulting and $70,000 in non-renewing 90-day pilot placeholders.',
        isCrucial: true,
        crossRefIds: ['c41-doc-1'],
        vocabTermIds: ['invoice', 'arr', 'internal_controls'],
        redFlags: [
          {
            id: 'c41-flag-2',
            label: '$110,000 One-Time Legacy Migration Consulting (explicitly non-recurring)',
            explanation:
              'One-time onboarding/migration fees do not repeat next year and must be excluded from ARR.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[0]',
          },
          {
            id: 'c41-flag-3',
            label: '$70,000 Non-Renewing 90-Day Pilot Agreement with opt-out waiver',
            explanation:
              'Uncommitted short-term pilots with automatic termination clauses do not qualify as Annual Recurring Revenue.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[1]',
          },
        ],
        payload: {
          invoiceNumber: 'CB-4109',
          vendorId: 'CUST-4109',
          vendorName: 'CloudBridge Enterprise Software (Fictional)',
          billTo: 'Northstar Logistics Group (Pilot Client)',
          issueDate: '2026-11-18',
          dueDate: '2026-12-18',
          paymentTerms: 'One-Time / Non-Renewing Trial Terms',
          bankRoutingNumber: '021000021',
          bankAccountMasked: '****-4100',
          lineItems: [
            {
              description: 'One-Time Legacy Data Migration Consulting (Non-Recurring)',
              qty: 1,
              unitPrice: 110000,
              total: 110000,
              flagId: 'c41-flag-2',
            },
            {
              description: '90-Day Non-Renewing Sandbox Pilot Placeholder (No Auto-Renewal)',
              qty: 1,
              unitPrice: 70000,
              total: 70000,
              flagId: 'c41-flag-3',
            },
          ],
          subtotal: 180000,
          tax: 0,
          totalAmount: 180000,
        },
      },
      {
        id: 'c41-doc-3',
        caseId: 'case-41',
        docType: 'communication',
        title: 'Internal Sales VP Directive to RevOps',
        issuedDate: '2026-11-19',
        issuer: 'VP of Sales — CloudBridge (Fictional)',
        summary: 'Instructs RevOps to tag the $180k one-time migration and pilot contracts as "Recurring ARR" before Series B diligence.',
        isCrucial: true,
        crossRefIds: ['c41-doc-1', 'c41-doc-2'],
        vocabTermIds: ['arr', 'internal_controls', 'audit_trail'],
        redFlags: [
          {
            id: 'c41-flag-4',
            label: 'Explicit order to re-tag $180k one-time fees as Recurring ARR before data room lock',
            explanation:
              'Proves intentional metric manipulation to inflate the company’s Series B SaaS valuation multiple.',
            severity: 'high',
            points: 25,
            fieldRef: 'bodySegments[1]',
          },
        ],
        payload: {
          channel: 'Chat',
          fromDisplay: 'Derek Vance — VP Sales (Fictional)',
          fromAddressOrNumber: 'vp-sales@cloudbridge-saas.example',
          toAddressOrNumber: '#revops-series-b-prep',
          timestamp: '2026-11-19 16:50 EST',
          bodySegments: [
            { text: 'Series B investors lock the data room tomorrow at noon.' },
            {
              text: 'Tag the $110k Northstar migration invoice and $70k free/non-renewing pilots under "Recurring ARR" so our dashboard prints $780k ARR for the multiple.',
              redFlagId: 'c41-flag-4',
            },
          ],
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c41-doc-1',
      docBId: 'c41-doc-2',
      prompt: 'Cross-reference the $780,000 ARR Summary against Invoice #CB-4109 ($180,000 non-recurring migration & pilot items).',
      mismatchField: '$180,000 non-recurring consulting & trial pilot booked as "Recurring ARR"',
      explanation: 'Invoice #CB-4109 proves $180,000 of the claimed $780,000 ARR consists of one-time consulting and non-renewing pilots, leaving $600,000 true ARR.',
      mismatchOptions: [
        { id: 'c41-opt-1', label: 'Customer billing address' },
        { id: 'c41-opt-2', label: '$180,000 one-time migration & non-renewing pilot booked inside $780k "Recurring ARR"' },
        { id: 'c41-opt-3', label: 'Bank routing number 021000021' },
      ],
      correctMismatchOptionId: 'c41-opt-2',
    },
    timelineEvents: [
      {
        id: 'c41-tl-1',
        timestampIso: '2026-11-18T11:00:00Z',
        displayTime: 'Nov 18, 11:00 AM',
        label: 'Invoice #CB-4109 issued for $110k one-time migration & $70k non-renewing pilot',
        sourceDocId: 'c41-doc-2',
        correctOrderIndex: 0,
      },
      {
        id: 'c41-tl-2',
        timestampIso: '2026-11-19T16:50:00Z',
        displayTime: 'Nov 19, 4:50 PM',
        label: 'Sales VP orders RevOps to tag the $180k items as Recurring ARR',
        sourceDocId: 'c41-doc-3',
        correctOrderIndex: 1,
      },
      {
        id: 'c41-tl-3',
        timestampIso: '2026-11-20T09:15:00Z',
        displayTime: 'Nov 20, 9:15 AM',
        label: 'Series B deck published claiming $780,000 ARR ahead of data room lock',
        sourceDocId: 'c41-doc-1',
        correctOrderIndex: 2,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c41-ip-1',
        timestamp: '2026-11-19 17:05 EST',
        usernameOrAccount: 'vp-sales@cloudbridge-saas.example',
        ipAddress: '10.72.9.41',
        claimedLocation: 'CloudBridge HQ Sales Floor',
        deviceSummary: 'CRM Admin Session',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Sales VP logged into CRM to re-tag opportunity type.',
      },
      {
        id: 'c41-ip-2',
        timestamp: '2026-11-19 23:12 EST',
        usernameOrAccount: 'revops_override@cloudbridge-saas.example',
        ipAddress: '198.51.100.177',
        claimedLocation: 'Unmonitored Home VPN',
        deviceSummary: 'Spreadsheet Export Script',
        status: 'Success',
        isMalicious: true,
        threatIntelNote: 'Overwrote accounting revenue-category tags outside Finance sign-off before Series B data room freeze.',
      },
    ],
    equationCheck: {
      equationType: 'profit',
      prompt: 'Strip out the $180,000 in one-time migration & non-renewing pilot fees from Claimed ARR ($780,000) to calculate True Recurring ARR ($).',
      prefill: { revenue: 780000, costs: 180000 },
      expectedDiscrepancy: 600000,
    },
    crucialEvidenceIds: ['c41-doc-1', 'c41-doc-2', 'c41-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'CloudBridge’s Sales VP misclassified $180,000 of one-time migration consulting and non-renewing pilots as Annual Recurring Revenue to inflate ARR to $780,000.',
          },
          { id: 'b', text: 'CloudBridge lost $180,000 due to an unpaid customer bankruptcy.' },
          { id: 'c', text: 'Series B investors undercounted CloudBridge’s subscription renewals.' },
        ],
        correctOptionId: 'a',
        explanation:
          'True recurring ARR is $600,000; $180,000 came from non-recurring consulting and trial pilots.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'The bank accidentally deposited consulting fees twice.' },
          { id: 'b', text: 'Northstar Logistics signed a 5-year auto-renewing enterprise contract.' },
          {
            id: 'c',
            text: 'Sales leadership instructed RevOps to re-tag non-recurring invoice items in CRM without Finance approval right before data-room lock.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'Bypassing Finance review allowed Sales to reclassify one-time billing tags into ARR.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          {
            id: 'a',
            text: 'Invoice #CB-4109 explicitly labeling $110k one-time migration and $70k non-renewing pilot, corroborated by the Sales VP’s chat message.',
          },
          { id: 'b', text: 'The total operating expense line of $310,000.' },
          { id: 'c', text: 'The December 18 invoice due date alone.' },
        ],
        correctOptionId: 'a',
        explanation:
          'Both the billing terms on CB-4109 and the internal Slack directive confirm intentional ARR inflation.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'Northstar Logistics Group.' },
          {
            id: 'b',
            text: 'VP of Sales Derek Vance and an unapproved RevOps CRM override (198.51.100.177).',
          },
          { id: 'c', text: 'Series B external financial auditors.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Sales VP Derek Vance ordered the reclassification executed via the late-night RevOps override.',
      },
    ],
    recommendedControlIds: ['separation_of_duties', 'accurate_recordkeeping', 'regular_audits', 'access_restrictions'],
    postCaseBreakdown: {
      whatOccurred:
        'CloudBridge inflated its Series B Annual Recurring Revenue from $600,000 to $780,000 by folding $180,000 of one-time migration consulting and non-renewing pilots into ARR.',
      howItWorks:
        'Because SaaS startups are valued on ARR multiples, stuffing one-time services or free/non-renewing pilots into ARR artificially multiplies perceived company value.',
      businessPrevention:
        'Prohibit Sales/RevOps from editing revenue-recognition categories without Controller approval, and reconcile ARR metrics directly against signed multi-year subscription contracts.',
      onlineUserPrevention:
        'When reviewing SaaS financial pitches or filings, separate recurring subscription revenue from professional services and verify contract renewal terms.',
    },
  },

  // =========================================================================
  // CASE 42 — Tier 3 — Business Accounting — Adjusted-EBITDA Ghost Add-Back
  // =========================================================================
  {
    id: 'case-42',
    caseNumber: 42,
    slug: 'case-42',
    title: 'Case #42: The Adjusted-EBITDA Ghost Add-Back',
    difficulty: 3,
    fraudPillar: 'business_accounting',
    fraudSubTypes: ['EBITDA Manipulation', 'Expense Reclassification'],
    cyberVectors: ['account_takeover'],
    targetTimeSec: 480,
    basePoints: 700,
    briefing: {
      hook: 'Ahead of a private-equity buyout, Ironwood Industrial Packaging touted $1,200,000 in "Adjusted EBITDA"—powered by a mysterious $420,000 "one-time restructuring" add-back.',
      victimOrOrgName: 'Ironwood Industrial Packaging (Fictional)',
      roleContext: 'Private Equity Quality-of-Earnings (QoE) Investigator',
      objective:
        'Audit the Adjusted-EBITDA Bridge against factory payroll overtime and routine plant maintenance reports to expose $420,000 in recurring operating costs disguised as one-time add-backs.',
      finnickTip:
        'Only genuine one-time expenses can be added back to EBITDA! Add the $265,000 normal shift overtime and $155,000 routine boiler upkeep back into operating costs ($2,820,000) to find true EBITDA ($780,000).',
    },
    documents: [
      {
        id: 'c42-doc-1',
        caseId: 'case-42',
        docType: 'financial_statement',
        title: 'Pre-Buyout Adjusted-EBITDA Bridge (FY2026)',
        issuedDate: '2026-11-22',
        issuer: 'Ironwood CFO Office (Fictional)',
        summary: 'Reports $780,000 GAAP operating profit plus a $420,000 "One-Time Restructuring Add-Back" to claim $1,200,000 Adjusted EBITDA.',
        isCrucial: true,
        crossRefIds: ['c42-doc-2', 'c42-doc-3'],
        vocabTermIds: ['ebitda', 'valuation_multiple', 'expenses', 'income_statement'],
        redFlags: [
          {
            id: 'c42-flag-1',
            label: 'Inflated +$420,000 "One-Time Restructuring Add-Back" boosting EBITDA to $1.20M',
            explanation:
              'Reclassifies normal recurring plant payroll and maintenance as "one-time" so EV/EBITDA buyout pricing looks cheaper.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[2]',
          },
        ],
        payload: {
          statementType: 'Income Statement',
          entityName: 'Ironwood Industrial Packaging (Fictional)',
          periodLabel: 'FY2026 Quality-of-Earnings EBITDA Bridge',
          lineItems: [
            { label: 'Annual Packaging Sales Revenue', category: 'Revenue', amount: 3600000 },
            { label: 'All Operating Costs (Incl. Overtime & Boiler Upkeep)', category: 'Expense', amount: 2820000 },
            {
              label: 'CFO Claimed "One-Time Restructuring" EBITDA Add-Back',
              category: 'CashFlow',
              amount: 420000,
              note: 'Added back to lift Reported EBITDA from $780,000 to $1,200,000',
              flagId: 'c42-flag-1',
            },
          ],
          totals: { revenue: 3600000, expenses: 2820000, netProfit: 780000 },
        },
      },
      {
        id: 'c42-doc-2',
        caseId: 'case-42',
        docType: 'payroll_record',
        title: 'Factory Floor Shift-Overtime Payroll Batch #PR-4208',
        issuedDate: '2026-11-15',
        issuer: 'Ironwood Plant Payroll (Fictional)',
        summary: 'Shows $265,000 in normal recurring weekly factory overtime wages re-coded as "one-time restructuring."',
        isCrucial: true,
        crossRefIds: ['c42-doc-1'],
        vocabTermIds: ['payroll', 'ebitda', 'internal_controls'],
        redFlags: [
          {
            id: 'c42-flag-2',
            label: '$265,000 recurring factory overtime payroll disguised as "restructuring"',
            explanation:
              'Weekly production-line overtime is a routine operating labor cost required to fulfill customer orders, never a one-time add-back.',
            severity: 'high',
            points: 25,
            fieldRef: 'entries[0]',
          },
        ],
        payload: {
          payPeriodStart: '2026-01-01',
          payPeriodEnd: '2026-11-15',
          batchId: 'PR-4208-OT',
          approvedBy: 'CFO Override Token',
          entries: [
            {
              employeeId: 'LINE-A-CREW',
              employeeName: 'Corrugated Box Line Overtime Pool (34 Operators)',
              role: 'Recurring Weekly Shift Overtime',
              hoursLogged: 5300,
              hourlyOrSalaryRate: 50,
              grossPay: 265000,
              directDepositMasked: '****-4201',
              status: 'Recurring Production Overtime — Misclassified as Restructuring',
              flagId: 'c42-flag-2',
            },
          ],
        },
      },
      {
        id: 'c42-doc-3',
        caseId: 'case-42',
        docType: 'expense_report',
        title: 'Plant Facilities Boiler Maintenance Report #EXP-4215',
        issuedDate: '2026-11-16',
        issuer: 'Ironwood Plant Engineering (Fictional)',
        summary: 'Documents $155,000 in routine quarterly steam-boiler servicing and valve replacements flagged as "one-time add-back."',
        isCrucial: true,
        crossRefIds: ['c42-doc-1'],
        vocabTermIds: ['expenses', 'ebitda', 'internal_controls'],
        redFlags: [
          {
            id: 'c42-flag-3',
            label: '$155,000 routine quarterly boiler maintenance re-tagged as "one-time restructuring"',
            explanation:
              'Preventive boiler upkeep happens every quarter to keep packaging presses running and cannot be excluded from EBITDA.',
            severity: 'high',
            points: 25,
            fieldRef: 'lineItems[0]',
          },
        ],
        payload: {
          reportId: 'EXP-4215',
          employeeId: 'ENG-42',
          employeeName: 'Plant Maintenance Dept',
          department: 'Industrial Facilities',
          submissionDate: '2026-11-16',
          managerReviewer: 'CFO Override (Bypassed Plant Director)',
          lineItems: [
            {
              date: '2026-10-28',
              category: 'Routine Preventive Upkeep',
              description: 'Quarterly Steam Boiler Servicing, Seals & Pressure Valves',
              amount: 155000,
              receiptId: 'RCPT-4215',
              businessPurpose: 'Routine Quarterly Maintenance — Flagged as One-Time Add-Back',
              flagId: 'c42-flag-3',
            },
          ],
          totalClaimed: 155000,
        },
      },
    ],
    crossReferencePair: {
      docAId: 'c42-doc-1',
      docBId: 'c42-doc-2',
      prompt: 'Cross-reference the +$420,000 "One-Time Restructuring Add-Back" on the EBITDA Bridge against Factory Payroll Batch #PR-4208.',
      mismatchField: 'Claimed "One-Time Restructuring" vs $265,000 normal weekly production overtime (+ $155,000 boiler upkeep)',
      explanation: 'Combining $265,000 recurring factory overtime and $155,000 routine boiler maintenance accounts for the entire $420,000 ghost add-back.',
      mismatchOptions: [
        { id: 'c42-opt-1', label: 'Annual packaging sales revenue ($3,600,000)' },
        { id: 'c42-opt-2', label: 'Operator hourly rate ($50/hr)' },
        { id: 'c42-opt-3', label: '$420k "one-time" add-back is actually $265k recurring shift overtime + $155k routine maintenance' },
      ],
      correctMismatchOptionId: 'c42-opt-3',
    },
    timelineEvents: [
      {
        id: 'c42-tl-1',
        timestampIso: '2026-10-28T13:20:00Z',
        displayTime: 'Oct 28, 1:20 PM',
        label: 'Plant completes $155,000 routine quarterly boiler maintenance',
        sourceDocId: 'c42-doc-3',
        correctOrderIndex: 0,
      },
      {
        id: 'c42-tl-2',
        timestampIso: '2026-11-15T16:00:00Z',
        displayTime: 'Nov 15, 4:00 PM',
        label: 'Annual factory shift-overtime ledger totals $265,000 in normal labor',
        sourceDocId: 'c42-doc-2',
        correctOrderIndex: 1,
      },
      {
        id: 'c42-tl-3',
        timestampIso: '2026-11-21T23:50:00Z',
        displayTime: 'Nov 21, 11:50 PM',
        label: 'External session from 203.0.113.64 re-codes $420,000 into "One-Time Restructuring"',
        sourceDocId: 'c42-doc-1',
        correctOrderIndex: 2,
      },
      {
        id: 'c42-tl-4',
        timestampIso: '2026-11-22T09:00:00Z',
        displayTime: 'Nov 22, 9:00 AM',
        label: 'Buyout bridge presents inflated $1,200,000 Adjusted EBITDA',
        sourceDocId: 'c42-doc-1',
        correctOrderIndex: 3,
      },
    ],
    ipLoginTrail: [
      {
        id: 'c42-ip-1',
        timestamp: '2026-11-16 14:15 EST',
        usernameOrAccount: 'plant.eng@ironwood-pkg.example',
        ipAddress: '10.60.11.22',
        claimedLocation: 'Ironwood Plant Engineering',
        deviceSummary: 'Facilities Desktop',
        status: 'Success',
        isMalicious: false,
        threatIntelNote: 'Logged routine quarterly boiler maintenance expense report EXP-4215.',
      },
      {
        id: 'c42-ip-2',
        timestamp: '2026-11-21 23:50 EST',
        usernameOrAccount: 'cfo_gl_admin@ironwood-pkg.example',
        ipAddress: '203.0.113.64',
        claimedLocation: 'Unverified External IP',
        deviceSummary: 'GL Journal Script',
        status: 'MFA Bypassed',
        isMalicious: true,
        threatIntelNote: 'Mass-reclassified $265k overtime and $155k boiler upkeep into "One-Time Restructuring" GL code.',
      },
    ],
    equationCheck: {
      equationType: 'profit',
      prompt: 'Remove the fake $420,000 restructuring add-back: calculate true EBITDA ($) from Operating Revenue ($3,600,000) minus All Real Operating Costs ($2,820,000).',
      prefill: { revenue: 3600000, costs: 2820000 },
      expectedDiscrepancy: 780000,
    },
    crucialEvidenceIds: ['c42-doc-1', 'c42-doc-2', 'c42-doc-3'],
    questions: [
      {
        id: 'what_happened',
        prompt: 'What happened?',
        options: [
          {
            id: 'a',
            text: 'Ironwood’s CFO reclassified $420,000 of normal recurring overtime ($265k) and routine boiler maintenance ($155k) as "one-time restructuring" to inflate Adjusted EBITDA from $780,000 to $1,200,000.',
          },
          { id: 'b', text: 'Ironwood shut down its packaging plant and laid off 34 operators.' },
          { id: 'c', text: 'A steam boiler explosion halted packaging shipments in November.' },
        ],
        correctOptionId: 'a',
        explanation:
          'True operating EBITDA is $780,000; adding back $420,000 of recurring costs artificially inflated EBITDA by 53.8%.',
      },
      {
        id: 'how_it_happened',
        prompt: 'How did it happen?',
        options: [
          { id: 'a', text: 'The payroll provider double-billed overtime wages.' },
          {
            id: 'b',
            text: 'A late-night GL journal override bypassed Plant Director review to re-tag recurring payroll and maintenance under a "One-Time Restructuring" code.',
          },
          { id: 'c', text: 'Customers prepaid $420,000 for 2027 cardboard boxes.' },
        ],
        correctOptionId: 'b',
        explanation:
          'Using GL override access to bury routine expenses inside add-backs distorts Adjusted EBITDA.',
      },
      {
        id: 'supporting_evidence',
        prompt: 'What evidence supports your conclusion?',
        options: [
          { id: 'a', text: 'Only the $3,600,000 annual sales figure.' },
          { id: 'b', text: 'The Plant Engineering afternoon login on November 16.' },
          {
            id: 'c',
            text: 'Payroll Batch #PR-4208 ($265k weekly shift overtime), Expense Report #EXP-4215 ($155k routine boiler upkeep), and the 203.0.113.64 GL override.',
          },
        ],
        correctOptionId: 'c',
        explanation:
          'The two underlying operating documents sum to the exact $420,000 add-back on the EBITDA bridge.',
      },
      {
        id: 'who_or_what',
        prompt: 'Who or what did it?',
        options: [
          { id: 'a', text: 'The 34 corrugated box line operators.' },
          {
            id: 'b',
            text: 'Ironwood’s CFO office via the cfo_gl_admin account and external override session 203.0.113.64.',
          },
          { id: 'c', text: 'The external boiler repair contractor.' },
        ],
        correctOptionId: 'b',
        explanation:
          'The CFO override token approved the misclassified payroll/expense tags and posted the GL bridge.',
      },
    ],
    recommendedControlIds: ['expense_review', 'payroll_review', 'regular_audits', 'separation_of_duties'],
    postCaseBreakdown: {
      whatOccurred:
        'Ironwood Industrial Packaging inflated its pre-buyout Adjusted EBITDA from $780,000 to $1,200,000 by disguising $265,000 of recurring factory overtime and $155,000 of routine boiler upkeep as "one-time restructuring."',
      howItWorks:
        'In Quality-of-Earnings manipulation, sellers tuck normal recurring labor and maintenance into non-GAAP "add-backs" so buyers overpay on inflated EV/EBITDA multiples.',
      businessPrevention:
        'Require multi-year GL trend checks on every proposed EBITDA add-back, enforce strict GL-reclassification approvals, and audit underlying payroll and maintenance invoices.',
      onlineUserPrevention:
        'Never rely on headline "Adjusted EBITDA" figures alone—check how much of the number comes from non-GAAP add-backs versus GAAP operating cash flow.',
    },
  },
];
