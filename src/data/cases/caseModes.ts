import type { InvestigationMode, SuspectInterrogationSpec } from '@/types';

export const INVESTIGATION_MODE_META: Record<
  InvestigationMode,
  {
    label: string;
    shortLabel: string;
    defaultTool: 'single' | 'timeline' | 'ip' | 'suspects';
  }
> = {
  document_audit: {
    label: 'Document Audit',
    shortLabel: 'Doc Audit',
    defaultTool: 'single',
  },
  suspect_interrogation: {
    label: 'Suspect Statements',
    shortLabel: 'Suspects',
    defaultTool: 'suspects',
  },
  timeline_board: {
    label: 'Timeline Crime Board',
    shortLabel: 'Timeline',
    defaultTool: 'timeline',
  },
  cyber_forensics: {
    label: 'Cyber & Math Trace',
    shortLabel: 'Cyber Trace',
    defaultTool: 'ip',
  },
};

export const CASE_MODE_MAP: Record<string, InvestigationMode> = {
  'case-01': 'document_audit',
  'case-02': 'suspect_interrogation',
  'case-03': 'timeline_board',
  'case-04': 'suspect_interrogation',
  'case-05': 'cyber_forensics',
  'case-06': 'suspect_interrogation',
  'case-07': 'suspect_interrogation',
  'case-08': 'timeline_board',
  'case-09': 'suspect_interrogation',
  'case-10': 'suspect_interrogation',
  'case-11': 'suspect_interrogation',
  'case-12': 'cyber_forensics',
  'case-13': 'document_audit',
  'case-14': 'suspect_interrogation',
  'case-15': 'suspect_interrogation',
  'case-16': 'timeline_board',
  'case-17': 'cyber_forensics',
  'case-18': 'suspect_interrogation',
  'case-19': 'document_audit',
  'case-20': 'timeline_board',
  'case-21': 'suspect_interrogation',
  'case-22': 'document_audit',
  'case-23': 'cyber_forensics',
  'case-24': 'document_audit',
  'case-25': 'timeline_board',
  'case-26': 'suspect_interrogation',
  'case-27': 'document_audit',
  'case-28': 'cyber_forensics',
  'case-29': 'document_audit',
  'case-30': 'suspect_interrogation',
  'case-31': 'timeline_board',
  'case-32': 'cyber_forensics',
  'case-33': 'document_audit',
  'case-34': 'suspect_interrogation',
  'case-35': 'document_audit',
  'case-36': 'cyber_forensics',
  'case-37': 'timeline_board',
  'case-38': 'document_audit',
  'case-39': 'suspect_interrogation',
  'case-40': 'cyber_forensics',
  'case-41': 'document_audit',
  'case-42': 'timeline_board',
  'case-43': 'suspect_interrogation',
  'case-44': 'document_audit',
  'case-45': 'cyber_forensics',
  'case-46': 'suspect_interrogation',
  'case-47': 'document_audit',
  'case-48': 'timeline_board',
  'case-49': 'cyber_forensics',
  'case-50': 'suspect_interrogation',
};

export const SUSPECT_INTERROGATIONS: Record<string, SuspectInterrogationSpec> = {
  'case-02': {
    prompt:
      'Compare the 3 campus statements against the smishing link and transfer logs. Which person is hiding how the account was drained?',
    contradictionExplanation:
      'Claiming Oakridge Bank uses a ".example" short-link domain contradicts official carrier and bank SMS policies, revealing an insider/scam accomplice script.',
    suspects: [
      {
        id: 'c02-s1',
        name: 'Elena Brooks (Fictional)',
        role: 'Dormitory Resident Advisor',
        alibiTime: 'Tue 7:15 PM',
        statement:
          'I helped two freshmen report weird prize texts to campus IT earlier this week, and we never click external links.',
        claimedDetail: 'Official bank alerts come from verified shortcodes, not random URLs.',
        isLying: false,
        contradictionNote: 'Verified accurate: campus IT logs confirm her phishing report.',
      },
      {
        id: 'c02-s2',
        name: 'Devon Vance (Fictional)',
        role: 'Third-Party Textbook Reseller',
        alibiTime: 'Tue 7:22 PM',
        statement:
          'I only sent a helpful bank verification link so the buyer could unlock their student stipend faster.',
        claimedDetail: 'Used oakridge-verify-sms.example right before the $480 transfer.',
        isLying: true,
        contradictionNote:
          'Busted! No bank sends urgent unlock links over lookalike domains—his SMS triggered the credential theft.',
      },
      {
        id: 'c02-s3',
        name: 'Samira Patel (Fictional)',
        role: 'Campus Bookstore Cashier',
        alibiTime: 'Tue 6:50 PM',
        statement:
          'Our register terminals never ask students for online banking logins or 6-digit MFA codes.',
        claimedDetail: 'Swiped physical card only for a $14.50 notebook.',
        isLying: false,
        contradictionNote: 'POS receipt confirms normal in-person purchase.',
      },
    ],
  },
  'case-04': {
    prompt:
      'Three people interacted with the fake remote internship onboarding. Pinpoint whose statement contradicts the equipment check records.',
    contradictionExplanation:
      'Asking a student hire to deposit a mobile check and wire funds back to an "approved vendor" is the classic advance-fee fake check scam.',
    suspects: [
      {
        id: 'c04-s1',
        name: 'Marcus Reed (Fictional)',
        role: 'Campus Career Advisor',
        alibiTime: 'Mon 10:05 AM',
        statement:
          'Real employers ship laptops from company IT directly—they never mail personal checks to pay a third-party shipper.',
        claimedDetail: 'Flagged lookalike recruiter domain @brightpeak-careers.example.',
        isLying: false,
        contradictionNote: 'Confirmed by career center policy guide.',
      },
      {
        id: 'c04-s2',
        name: '"Derek Halstead" (Fictional Alias)',
        role: 'Claimed Onboarding Lead',
        alibiTime: 'Mon 11:40 AM',
        statement:
          'Our company policy requires new interns to mobile-deposit the $2,400 check and immediately Zelle the supply vendor before the check clears.',
        claimedDetail: 'Pressured same-day instant transfer before bank float settled.',
        isLying: true,
        contradictionNote:
          'Caught! Legitimate companies never make interns advance personal funds before a check clears.',
      },
      {
        id: 'c04-s3',
        name: 'Nora Lin (Fictional)',
        role: 'Credit Union Teller',
        alibiTime: 'Wed 2:10 PM',
        statement:
          'Provisional funds showing up the next morning does not mean a deposited check is authentic.',
        claimedDetail: 'Placed regulatory hold notice on returned check.',
        isLying: false,
        contradictionNote: 'Matches Federal Reserve funds-availability rules.',
      },
    ],
  },
  'case-06': {
    prompt:
      'Audit these three vendor-desk interviews alongside the invoice and delivery slip to catch who authorized phantom goods.',
    contradictionExplanation:
      'Claiming full warehouse delivery when the receiving dock signed for 0 units exposes a ghost-billing collusion scheme.',
    suspects: [
      {
        id: 'c06-s1',
        name: 'Toby Cho (Fictional)',
        role: 'Receiving Dock Clerk',
        alibiTime: 'Thu 9:15 AM',
        statement:
          'Zero boxes arrived from Summit Office Supply this month—my dock log shows 0 received.',
        claimedDetail: 'Signed Receiving Slip clearly marks 0 units delivered.',
        isLying: false,
        contradictionNote: 'Supported directly by the physical delivery slip.',
      },
      {
        id: 'c06-s2',
        name: 'Victor Sterling (Fictional)',
        role: 'Junior Procurement Coordinator',
        alibiTime: 'Thu 4:45 PM',
        statement:
          'All 40 laser toner kits were stacked in Storage Bay B this morning, so I approved the full wire payment without bothering receiving.',
        claimedDetail: 'Bypassed 3-way match and used a PO-Box vendor account.',
        isLying: true,
        contradictionNote:
          'Contradiction! Storage Bay B was empty and receiving logged 0 boxes—classic phantom billing.',
      },
      {
        id: 'c06-s3',
        name: 'Hannah Diaz (Fictional)',
        role: 'Accounts Payable Auditor',
        alibiTime: 'Fri 8:30 AM',
        statement:
          'Every payment above $500 requires matching PO, vendor invoice, and signed receiving slip before release.',
        claimedDetail: 'Flagged missing 3-way match in weekly close.',
        isLying: false,
        contradictionNote: 'Matches internal control policy.',
      },
    ],
  },
  'case-07': {
    prompt:
      'Review all three HR & payroll desk statements against the active employee roster. Who is covering up a ghost employee?',
    contradictionExplanation:
      'A terminated seasonal worker sharing a direct-deposit routing mask and home address with a payroll approver proves a ghost-payroll diversion.',
    suspects: [
      {
        id: 'c07-s1',
        name: 'Priya Nair (Fictional)',
        role: 'Branch Shift Supervisor',
        alibiTime: 'Mon 8:00 AM',
        statement:
          'Alex Kim left our store two months ago—he has not clocked a single floor shift since August.',
        claimedDetail: 'Badge access log shows 0 door swipes for Alex Kim.',
        isLying: false,
        contradictionNote: 'Physical badge logs back up Priya 100%.',
      },
      {
        id: 'c07-s2',
        name: 'Greg Holloway (Fictional)',
        role: 'Payroll Specialist',
        alibiTime: 'Fri 3:55 PM',
        statement:
          'Alex Kim has been working remote night audits for us every week, and I updated his direct deposit to my backup bank account only to save him a trip.',
        claimedDetail: 'Re-activated terminated ID and routed paycheck to *8842.',
        isLying: true,
        contradictionNote:
          'Smoking gun! Keeping a terminated worker on payroll while routing pay to his own account is payroll fraud.',
      },
      {
        id: 'c07-s3',
        name: 'Maya Ortiz (Fictional)',
        role: 'HR Generalist',
        alibiTime: 'Fri 4:20 PM',
        statement:
          'Offboarding closes employee records immediately and requires dual HR sign-off to rehire anyone.',
        claimedDetail: 'HR system still lists Alex Kim as Terminated.',
        isLying: false,
        contradictionNote: 'Verified in Employee Master Record.',
      },
    ],
  },
  'case-09': {
    prompt:
      'Compare statements from the cafe register team against the merchant batch totals. Who is skimming cash before it hits the books?',
    contradictionExplanation:
      'Voiding paid cash orders after handing customers drinks while pocketing register cash violates Segregation of Duties.',
    suspects: [
      {
        id: 'c09-s1',
        name: 'Owen Park (Fictional)',
        role: 'Morning Opener',
        alibiTime: 'Tue 6:30 AM',
        statement:
          'My morning drawer balanced to the penny and all receipts stayed inside the locked box.',
        claimedDetail: 'Morning POS batch matches bank deposit slip.',
        isLying: false,
        contradictionNote: 'AM batch total equals bank deposit.',
      },
      {
        id: 'c09-s2',
        name: 'Tyler Vance (Fictional)',
        role: 'Afternoon Lead Cashier',
        alibiTime: 'Tue 3:40 PM',
        statement:
          'Those 14 cash orders were just accidental button presses I voided after closing, so zero cash ever entered my drawer.',
        claimedDetail: 'Sole keyholder who both voided tickets and counted his own drawer.',
        isLying: true,
        contradictionNote:
          'Contradiction! Inventory coffee cups dropped while 14 cash tickets were post-voided—classic cash skimming.',
      },
      {
        id: 'c09-s3',
        name: 'Clara Nguyen (Fictional)',
        role: 'Bookkeeper',
        alibiTime: 'Wed 9:00 AM',
        statement:
          'Void reports should require a manager PIN, not the cashier who collected the cash.',
        claimedDetail: 'Noted missing supervisor sign-off on afternoon voids.',
        isLying: false,
        contradictionNote: 'Matches dual-authorization best practices.',
      },
    ],
  },
  'case-10': {
    prompt:
      'Three team members weighed in on the urgent executive wire email. Spot whose story fails basic BEC verification.',
    contradictionExplanation:
      'Skipping an out-of-band phone callback to change vendor wire routing because an email says "URGENT SECRET" exposes the BEC compromise.',
    suspects: [
      {
        id: 'c10-s1',
        name: 'Rachel Price (Fictional)',
        role: 'Company Controller',
        alibiTime: 'Wed 1:10 PM',
        statement:
          'Our CEO was boarding an international flight all afternoon and never approves confidential banking changes over external Gmail lookalikes.',
        claimedDetail: 'Verified flight itinerary & corporate domain policy.',
        isLying: false,
        contradictionNote: 'CEO calendar confirms no wire request was sent.',
      },
      {
        id: 'c10-s2',
        name: 'Kevin Ross (Fictional Alias in Spoofed Thread)',
        role: 'Wire Expediter (External Spoof)',
        alibiTime: 'Wed 1:25 PM',
        statement:
          'Do not call the CEO or the vendor—the acquisition is confidential, so wire the updated routing number from this email right now.',
        claimedDetail: 'Sent from @harborridge-exec.example bypassing callback control.',
        isLying: true,
        contradictionNote:
          'Red-handed! Demanding secrecy and blocking voice callbacks is the signature of Business Email Compromise.',
      },
      {
        id: 'c10-s3',
        name: 'Liam Carter (Fictional)',
        role: 'IT Security Admin',
        alibiTime: 'Wed 2:00 PM',
        statement:
          'External lookalike domains fail DMARC checks and trigger our External Sender banner.',
        claimedDetail: 'Preserved original SMTP headers for audit.',
        isLying: false,
        contradictionNote: 'Email header evidence matches IT logs.',
      },
    ],
  },
  'case-11': {
    prompt:
      'Cross-examine the three club travel statements against the itemized receipts and corporate card feed.',
    contradictionExplanation:
      'Claiming a single-night hotel and duplicate airfare receipt for a conference already canceled reveals falsified expense reimbursement.',
    suspects: [
      {
        id: 'c11-s1',
        name: 'Jules Bennett (Fictional)',
        role: 'Regional Sales Rep',
        alibiTime: 'Mon 2:15 PM',
        statement:
          'My original airline receipt includes confirmation code XJ-904, and I turned in the PDF right after landing.',
        claimedDetail: 'Flight confirmation XJ-904 matches corporate travel portal.',
        isLying: false,
        contradictionNote: 'Portal confirms legitimate trip.',
      },
      {
        id: 'c11-s2',
        name: 'Blake Foster (Fictional)',
        role: 'Senior Field Consultant',
        alibiTime: 'Mon 4:50 PM',
        statement:
          'I paid cash for a $680 VIP client dinner and a second hotel room on Friday night even though the expo was snowed out Thursday.',
        claimedDetail: 'Submitted edited receipt lacking tax ID or valid merchant address.',
        isLying: true,
        contradictionNote:
          'Busted! Submitting fabricated cash receipts for a canceled event is fictitious expense reimbursement.',
      },
      {
        id: 'c11-s3',
        name: 'Sonia Alvarez (Fictional)',
        role: 'Finance Reviewer',
        alibiTime: 'Tue 9:30 AM',
        statement:
          'Expense policy blocks duplicate date charges and requires original itemized merchant receipts.',
        claimedDetail: 'Flagged missing itemized line details.',
        isLying: false,
        contradictionNote: 'Aligns with reimbursement policy.',
      },
    ],
  },
  'case-14': {
    prompt:
      'Question the three investment-fund witnesses alongside the payout ledger and Equity balance sheet. Who is running a Ponzi cycle?',
    contradictionExplanation:
      'Paying guaranteed 18% monthly "returns" directly out of newly wired investor deposits with zero brokerage trades proves a Ponzi scheme.',
    suspects: [
      {
        id: 'c14-s1',
        name: 'Maya Patel (Fictional)',
        role: 'Early Investor Witness',
        alibiTime: 'Fri 10:00 AM',
        statement:
          'My $2,000 payout arrived only a few hours after my cousin wired in his fresh $5,000 deposit.',
        claimedDetail: 'Bank trace shows direct passthrough from new investor deposit.',
        isLying: false,
        contradictionNote: 'Matches timestamped bank statement.',
      },
      {
        id: 'c14-s2',
        name: 'Sterling Mercer (Fictional)',
        role: 'Fund Promoter',
        alibiTime: 'Fri 1:00 PM',
        statement:
          'Our proprietary algorithm guarantees risk-free 18% monthly profits regardless of market drops, so we do not need independent custodians.',
        claimedDetail: 'Blocked auditor view of brokerage holdings and recycled deposits.',
        isLying: true,
        contradictionNote:
          'Caught! Guaranteed ultra-high returns without real underlying trading profits is textbook Ponzi fraud.',
      },
      {
        id: 'c14-s3',
        name: 'Dr. Aria Chen (Fictional)',
        role: 'Independent CPA',
        alibiTime: 'Fri 3:20 PM',
        statement:
          'When Assets fall way below Investor Liabilities, Equity turns deeply negative and payouts rely on incoming cash.',
        claimedDetail: 'Verified Assets < Liabilities in Balance Sheet.',
        isLying: false,
        contradictionNote: 'Accounting equation check proves insolvency.',
      },
    ],
  },
  'case-15': {
    prompt:
      'Compare the three executive voice-call witnesses to uncover how the deepfake wire authorization tricked the finance team.',
    contradictionExplanation:
      'An AI-cloned voice on an unknown caller ID refusing callback verification on a shared codeword proves synthetic vishing impersonation.',
    suspects: [
      {
        id: 'c15-s1',
        name: 'CFO Diana Wells (Fictional)',
        role: 'Chief Financial Officer',
        alibiTime: 'Thu 11:00 AM',
        statement:
          'I was giving a live keynote on stage with my phone in airplane mode—I never called asking for an emergency crypto-custody wire.',
        claimedDetail: 'Event livestream timestamps place her on stage at 11:00 AM.',
        isLying: false,
        contradictionNote: 'Livestream & VPN logs verify her alibi.',
      },
      {
        id: 'c15-s2',
        name: 'Unknown Caller (AI Voice Clone)',
        role: 'Spoofed Executive Hotline',
        alibiTime: 'Thu 11:02 AM',
        statement:
          'I am CFO Wells calling from a backup phone—ignore our dual-approval codeword because my tablet is dying and send $48,000 now!',
        claimedDetail: 'Synthetic audio call from VoIP trunk bypassing callback protocol.',
        isLying: true,
        contradictionNote:
          'Impostor exposed! Refusing the pre-agreed verification codeword under manufactured urgency proves AI voice cloning.',
      },
      {
        id: 'c15-s3',
        name: 'Jordan Kim (Fictional)',
        role: 'Treasury Analyst',
        alibiTime: 'Thu 11:15 AM',
        statement:
          'Any executive voice request over a non-directory number must pause until two approvers confirm via company Slack/directory call.',
        claimedDetail: 'Held wire before final cutoff after checking stage schedule.',
        isLying: false,
        contradictionNote: 'Follows out-of-band verification control.',
      },
    ],
  },
  'case-18': {
    prompt:
      'Final Syndicate Showdown! Compare all three mastermind statements against the forensic ledger and IP trail.',
    contradictionExplanation:
      'Moving shell vendor wires, ghost payrolls, and stolen investor deposits through the same spoofed proxy IP ties the entire syndicate together.',
    suspects: [
      {
        id: 'c18-s1',
        name: 'Detective Liaison Cruz (Fictional)',
        role: 'External Compliance Auditor',
        alibiTime: 'Fri 9:00 AM',
        statement:
          'All legitimate vendor updates require dual-officer sign-off and verified bank micro-deposits before any transfer leaves.',
        claimedDetail: 'Audited vendor master vs invoice bank routing numbers.',
        isLying: false,
        contradictionNote: 'Compliance checklist verified clean.',
      },
      {
        id: 'c18-s2',
        name: 'Adrian Blackwood (Fictional)',
        role: 'Syndicate Shell Director',
        alibiTime: 'Fri 2:30 PM',
        statement:
          'My consulting shell invoices, remote payroll accounts, and high-yield fund transfers are totally unrelated businesses—none used that proxy IP.',
        claimedDetail: 'Denied link to shared proxy IP 198.51.100.77 & altered routing #.',
        isLying: true,
        contradictionNote:
          'Mastermind caught! All three fraud pillars trace back to Adrian Blackwood’s shell accounts and proxy login.',
      },
      {
        id: 'c18-s3',
        name: 'Nina Alvarez (Fictional)',
        role: 'SOC Security Lead',
        alibiTime: 'Fri 3:10 PM',
        statement:
          'Correlation logs show the exact same headless browser fingerprint hitting payroll, vendor portals, and investor payout APIs at 2:14 AM.',
        claimedDetail: 'Exported immutable SIEMS IP login trail.',
        isLying: false,
        contradictionNote: 'Confirmed by IP trail evidence.',
      },
    ],
  },
  'case-21': {
    prompt:
      'Review the 3 statements about the VIP festival ticket deal. Whose claim contradicts the escrow receipt and P2P payment log?',
    contradictionExplanation:
      'Official festival ticket partners never instruct buyers to pay an outside individual via unprotected Friends & Family P2P under a lookalike "TicketShield" URL.',
    suspects: [
      {
        id: 'c21-s1',
        name: 'Priya Nair (Fictional)',
        role: 'Festival Ticket Buyer',
        alibiTime: 'Sat 2:05 PM',
        statement:
          'I opened the link Kyle sent for TicketShield Escrow and sent $620 as instructed before realizing the wristband transfer code never existed.',
        claimedDetail: 'Paid $620 to personal handle from IP 10.45.9.22.',
        isLying: false,
        contradictionNote: 'Matches bank and P2P transfer timestamp.',
      },
      {
        id: 'c21-s2',
        name: 'Kyle V. / @vibe_tix_resale (Fictional)',
        role: 'Online Ticket Reseller',
        alibiTime: 'Sat 2:12 PM',
        statement:
          'TicketShield Escrow is the festival’s official holding vault—it always routes buyer deposits directly to my personal P2P tag first.',
        claimedDetail: 'Sent spoofed ticketshield-escrow.example confirmation receipt from 192.0.2.88.',
        isLying: true,
        contradictionNote:
          'Busted! Real ticket escrow platforms never collect funds via irreversible personal P2P transfers on lookalike .example domains.',
      },
      {
        id: 'c21-s3',
        name: 'Tessa Morgan (Fictional)',
        role: 'Festival Box Office Coordinator',
        alibiTime: 'Sat 3:00 PM',
        statement:
          'Verified VIP wristbands can only be transferred inside the official festival app and never require third-party escrow receipts.',
        claimedDetail: 'Confirmed serial #VIP-000 is unregistered.',
        isLying: false,
        contradictionNote: 'Matches official box-office rules.',
      },
    ],
  },
  'case-26': {
    prompt:
      'Three people spoke up during the NovaKelp Bio spike and crash. Who lied about the Discord signal alert and insider selling?',
    contradictionExplanation:
      'While promising Discord members an imminent $5 buyout floor, @ApexWhale secretly dumped thousands of pre-bought shares at $1.90 right as students bought in.',
    suspects: [
      {
        id: 'c26-s1',
        name: '@ApexWhale (Fictional)',
        role: 'Alpha Signals Discord Admin',
        alibiTime: 'Wed 10:15 AM',
        statement:
          'I held every single NovaKelp share alongside members because a Big Pharma buyout at $5.00/share was guaranteed that afternoon.',
        claimedDetail: 'Posted "LOCKED BUYOUT" alert from 203.0.113.199 while offloading shares at $1.90.',
        isLying: true,
        contradictionNote:
          'Busted! Order-book traces prove @ApexWhale dumped insider shares at $1.90 minutes after telling followers to buy and hold.',
      },
      {
        id: 'c26-s2',
        name: 'Samira Okafor (Fictional)',
        role: 'First-Time Retail Investor',
        alibiTime: 'Wed 10:22 AM',
        statement:
          'I bought at $1.85 after seeing the pinned admin screenshot, and within two hours the ticker collapsed to $0.18.',
        claimedDetail: 'Logged in from campus Wi-Fi 10.60.15.7.',
        isLying: false,
        contradictionNote: 'Trade confirmation matches market crash.',
      },
      {
        id: 'c26-s3',
        name: 'Victor Reyes (Fictional)',
        role: 'Financial Aid Literacy Advisor',
        alibiTime: 'Wed 1:40 PM',
        statement:
          'NovaKelp’s latest filing shows zero commercial revenue and a shrinking cash balance—no pharmaceutical buyout ever existed.',
        claimedDetail: 'Highlighted zero revenue on financial statement.',
        isLying: false,
        contradictionNote: 'Verified against issuer quarterly report.',
      },
    ],
  },
  'case-30': {
    prompt:
      'Audit the 3 interviews around Cascadia Roasters’ Friday payroll. Whose statement contradicts the HR login and routing change trail?',
    contradictionExplanation:
      'Routing updates from external proxy IP 203.0.113.55 two days before payday with zero MFA verification contradict claims of a normal bank switch.',
    suspects: [
      {
        id: 'c30-s1',
        name: 'Marcus Delgado (Fictional)',
        role: 'Shift Supervisor (Victim)',
        alibiTime: 'Fri 9:05 AM',
        statement:
          'I have banked with Oakridge Credit Union for five years and never authorized any prepaid card routing change on Wednesday night.',
        claimedDetail: 'Works mornings from shop terminal 10.88.12.40.',
        isLying: false,
        contradictionNote: 'Never initiated Wednesday night login.',
      },
      {
        id: 'c30-s2',
        name: 'Nadia Kim (Fictional)',
        role: 'Payroll Specialist',
        alibiTime: 'Fri 10:15 AM',
        statement:
          'Our self-service portal automatically imported the Wednesday direct-deposit swap without alerting the employee or requiring callback.',
        claimedDetail: 'Confirmed batch #PR-302 routed $3,250 to prepaid routing #091.',
        isLying: false,
        contradictionNote: 'Reflects weak portal control design.',
      },
      {
        id: 'c30-s3',
        name: 'Account Recovery "IT Help" Caller (Fictional)',
        role: 'Spoofed HR Portal Operator',
        alibiTime: 'Wed 9:42 PM',
        statement:
          'That Wednesday night login from 203.0.113.55 was just routine IT payroll maintenance—Marcus approved moving his deposit to the prepaid card.',
        claimedDetail: 'Claimed Marcus authorized prepaid routing change over phishing portal.',
        isLying: true,
        contradictionNote:
          'Busted! External IP 203.0.113.55 harvested credentials via a spoofed HR SSO link and hijacked the $3,250 direct deposit.',
      },
    ],
  },
  'case-34': {
    prompt:
      'Check all 3 accounts from Zoe’s remote "payment processor" onboarding. Who is concealing a criminal money-mule operation?',
    contradictionExplanation:
      'Legitimate corporate accounts payable departments never route stranger ACH deposits through a student’s personal checking account into crypto kiosks.',
    suspects: [
      {
        id: 'c34-s1',
        name: 'Zoe Jenkins (Fictional)',
        role: 'College Senior (Recruited Applicant)',
        alibiTime: 'Thu 1:20 PM',
        statement:
          'They told me my job was clearing vendor invoices while our regional treasury was upgrading software, and they demanded 90% in crypto vouchers the same day.',
        claimedDetail: 'Operated from dorm IP 10.19.44.7.',
        isLying: false,
        contradictionNote: 'Unwittingly recruited through fake job ad.',
      },
      {
        id: 'c34-s2',
        name: 'Meridian Remote "HR Director" (Fictional)',
        role: 'Fake Job Recruiter',
        alibiTime: 'Tue 11:00 AM',
        statement:
          'Paying remote interns a 10% cut to convert incoming ACH deposits into Bitcoin kiosk vouchers is standard enterprise cash management.',
        claimedDetail: 'Directed $7,800 mule transfers from IP 192.0.2.211.',
        isLying: true,
        contradictionNote:
          'Busted! Using a worker’s personal bank to launder stolen ACH deposits into irreversible crypto is a classic Money Mule recruitment scam.',
      },
      {
        id: 'c34-s3',
        name: 'Officer K. Holloway (Fictional)',
        role: 'Bank Fraud Investigator',
        alibiTime: 'Thu 4:10 PM',
        statement:
          'Two outside victims already reported unauthorized ACH debits hitting Zoe’s checking account right before the crypto kiosk withdrawals.',
        claimedDetail: 'Flagged incoming unauthorized ACH origin traces.',
        isLying: false,
        contradictionNote: 'Confirmed by ACH clawback alerts.',
      },
    ],
  },
  'case-39': {
    prompt:
      'Granite Peak Outdoor Gear lost 35 alpine tents worth $10,500. Whose story breaks down against the delivery & resale records?',
    contradictionExplanation:
      'The exact serial numbers marked "flood-destroyed" on the write-off log were sold in brand-new sealed boxes online from the manager’s account.',
    suspects: [
      {
        id: 'c39-s1',
        name: 'Grant Hollis (Fictional)',
        role: 'Warehouse Inventory Manager',
        alibiTime: 'Mon 8:30 AM',
        statement:
          'All 35 tents were soaked beyond repair when the east sprinkler leaked—I personally hauled every ruined unit to the landfill dumpster.',
        claimedDetail: 'Signed flood write-off memo while listing serials online from 192.0.2.91.',
        isLying: true,
        contradictionNote:
          'Busted! Online marketplace receipts match the exact serial numbers of the "destroyed" tents, sold brand-new in sealed cartons.',
      },
      {
        id: 'c39-s2',
        name: 'Sonia Alvarez (Fictional)',
        role: 'Facilities Maintenance Lead',
        alibiTime: 'Mon 9:15 AM',
        statement:
          'Wait—the east bay never flooded last month, and our moisture sensors show zero water alarms anywhere near rack B.',
        claimedDetail: 'Provided clean facility maintenance & sensor logs.',
        isLying: false,
        contradictionNote: 'Facility logs prove no sprinkler leak occurred.',
      },
      {
        id: 'c39-s3',
        name: 'Theo Brooks (Fictional)',
        role: 'Retail Store Accountant',
        alibiTime: 'Mon 11:00 AM',
        statement:
          'Writing off $10,500 in inventory shrank reported Q3 gross profit without triggering cash deposit alerts.',
        claimedDetail: 'Verified $10,500 profit discrepancy in inventory schedule.',
        isLying: false,
        contradictionNote: 'Accounting impact matches audit math.',
      },
    ],
  },
  'case-43': {
    prompt:
      'Examine the 3 interviews surrounding Pacific Biotech’s FDA leak and $85,000 call option windfall. Who orchestrated the insider trade?',
    contradictionExplanation:
      'Encrypted leak logs, family transfers, and options bought 48 hours pre-announcement expose an illegal insider tip masked by a fake analyst voice note.',
    suspects: [
      {
        id: 'c43-s1',
        name: 'Dr. Hannah Alvarez (Fictional)',
        role: 'VP Clinical Operations',
        alibiTime: 'Wed 4:00 PM',
        statement:
          'Phase-3 statistical readouts were locked inside an embargoed data room accessible only to three senior biostatisticians before Friday’s press release.',
        claimedDetail: 'Provided data-room access logs.',
        isLying: false,
        contradictionNote: 'Data-room access logs verify restricted scope.',
      },
      {
        id: 'c43-s2',
        name: 'Dr. Marcus Chen (Fictional)',
        role: 'Lead Clinical Biostatistician',
        alibiTime: 'Wed 4:25 PM',
        statement:
          'I never discussed the unblinded FDA readout with anyone outside the trial committee—my cousin just got lucky reading public blog posts.',
        claimedDetail: 'Messaged unblinded stats before cousin bought $85,000 OTM calls via 198.51.100.74.',
        isLying: true,
        contradictionNote:
          'Busted! Encrypted chat exports and timing prove Dr. Chen tipped non-public FDA results so his relative could trade short-dated options.',
      },
      {
        id: 'c43-s3',
        name: 'Rachel Lin (Fictional)',
        role: 'Compliance Surveillance Officer',
        alibiTime: 'Fri 1:10 PM',
        statement:
          'Brokerage surveillance flagged a single relative’s account buying $85,000 in 5-day calls 48 hours before public release, plus a synthetic voice clip.',
        claimedDetail: 'Correlated option order timestamps with corporate firewall IP 10.42.18.9.',
        isLying: false,
        contradictionNote: 'Confirmed by exchange trade blotter.',
      },
    ],
  },
  'case-46': {
    prompt:
      'Oakbrook Dental Group had two signed checks balloon from $3,500 to $23,300 at the bank. Which suspect altered the checks and doctored logs?',
    contradictionExplanation:
      'Rachel Mercer both issued the physical checks and prepared the monthly bank reconciliations—allowing her to tamper with check amounts after partner sign-off.',
    suspects: [
      {
        id: 'c46-s1',
        name: 'Dr. Kevin Wu (Fictional)',
        role: 'Managing Partner Dentist',
        alibiTime: 'Tue 9:30 AM',
        statement:
          'I signed check #4102 for $1,800 and check #4103 for $1,700 against valid lab bills—neither check ever left my office with a five-figure total.',
        claimedDetail: 'Reviewed duplicate check stubs from office IP 10.30.12.41.',
        isLying: false,
        contradictionNote: 'Matches original approved vendor invoices.',
      },
      {
        id: 'c46-s2',
        name: 'Rachel Mercer (Fictional)',
        role: 'Office Bookkeeper',
        alibiTime: 'Tue 10:00 AM',
        statement:
          'The lab vendor must have billed extra emergency surcharges and our bank reconciliation shows zero variance to the penny.',
        claimedDetail: 'Altered payees & amounts post-signature and faked reconciliation sheets from 192.0.2.88.',
        isLying: true,
        contradictionNote:
          'Busted! Cleared bank images show altered numbers ($1,800 -> $11,800) paid to Rachel’s DBA while she hid the $19,800 gap on fake reconciliations.',
      },
      {
        id: 'c46-s3',
        name: 'Carlos Vega (Fictional)',
        role: 'Dental Lab Rep',
        alibiTime: 'Tue 11:20 AM',
        statement:
          'Our accounts receivable only ever received $1,800 via ACH last quarter—we never cashed an $11,800 paper check.',
        claimedDetail: 'Confirmed lab invoice total remained $1,800.',
        isLying: false,
        contradictionNote: 'Verified by vendor ledger.',
      },
    ],
  },
  'case-50': {
    prompt:
      'Capstone Interrogation: Compare all 3 executive & auditor interviews on Vanguard Meridian’s Dec 30 $600,000 shell transfers. Who engineered the layering scheme?',
    contradictionExplanation:
      'Holding CFO R. Sterling coordinated three nominee-owned shells (Aurelia, Boreal, Caspian) to cycle $600,000 on Dec 30, leaving Assets out of balance by $600,000.',
    suspects: [
      {
        id: 'c50-s1',
        name: 'Maya Krishnan (Fictional)',
        role: 'External Junior Audit Associate',
        alibiTime: 'Jan 4 11:15 AM',
        statement:
          'When we added Liabilities ($1,100,000) and Equity ($700,000), the consolidated Balance Sheet fell $600,000 short of the reported $2,400,000 in Assets.',
        claimedDetail: 'Flagged Dec 30 intercompany wire timing gap.',
        isLying: false,
        contradictionNote: 'Confirmed by Accounting Equation audit math.',
      },
      {
        id: 'c50-s2',
        name: 'R. Sterling (Fictional)',
        role: 'Holding Group CFO',
        alibiTime: 'Jan 4 1:30 PM',
        statement:
          'Aurelia Freight, Boreal Maritime, and Caspian Trade are completely independent shipping vendors—the $600,000 wires paid normal port fees.',
        claimedDetail: 'Instructed nominee agent #77 from 203.0.113.99 to bounce $600K across 3 shells.',
        isLying: true,
        contradictionNote:
          'Mastermind caught! All three shells share Offshore Nominee Agent #77 and bounced the exact same $600,000 in 4 hours to window-dress Assets.',
      },
      {
        id: 'c50-s3',
        name: 'Lucas Bennett (Fictional)',
        role: 'Treasury Wire Compliance Officer',
        alibiTime: 'Jan 4 2:00 PM',
        statement:
          'All three recipient accounts were opened the same week with one nominee signatory and triggered our year-end round-trip layering alert.',
        claimedDetail: 'Exported wire logs from internal treasury node 10.95.2.10.',
        isLying: false,
        contradictionNote: 'Corroborated by wire timestamps and vendor files.',
      },
    ],
  },
};

export function getCaseInvestigationMode(caseId: string): InvestigationMode {
  return CASE_MODE_MAP[caseId] ?? 'document_audit';
}

export function getCaseSuspectInterrogation(
  caseId: string,
): SuspectInterrogationSpec | undefined {
  return SUSPECT_INTERROGATIONS[caseId];
}
