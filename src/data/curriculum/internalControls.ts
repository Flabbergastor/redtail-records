import type { InternalControl } from '@/types';

export const INTERNAL_CONTROLS: InternalControl[] = [
  {
    id: 'payment_approval',
    name: 'Payment Approval & Dual Authorization',
    summary:
      'Require formal review and Dual Authorization from two independent approvers before high-value wires, checks, or account changes are released.',
    howItPreventsFraud:
      'Blocks single attackers or spoofed BEC emails from pushing an unauthorized transfer through without a second pair of eyes.',
    realWorldExample:
      'Any payment or bank-routing update over $1,000 requires both the Accounting Lead and Treasurer to approve via an out-of-band callback.',
    relatedCaseIds: ['case-05', 'case-06', 'case-15'],
  },
  {
    id: 'separation_of_duties',
    name: 'Separation of Duties (Segregation of Duties)',
    summary:
      'Divide authorization, recordkeeping, and asset custody across different employees so no individual controls an entire transaction lifecycle.',
    howItPreventsFraud:
      'Prevents an insider from creating a fictitious vendor or ghost employee and simultaneously approving payouts to them.',
    realWorldExample:
      'The staff member who adds new vendors in the directory cannot approve invoices or release ACH payments.',
    relatedCaseIds: ['case-04', 'case-07', 'case-14'],
  },
  {
    id: 'accurate_recordkeeping',
    name: 'Accurate Recordkeeping & Pre-Numbered Documents',
    summary:
      'Maintain complete, tamper-evident ledgers using sequential Pre-Numbered Documents for receipts, purchase orders, and checks.',
    howItPreventsFraud:
      'Makes missing receipts, skimming gaps, and duplicate or backdated invoices immediately visible during review.',
    realWorldExample:
      'Every coffee-cart receipt and purchase order carries a sequential ID tracked in daily closeout logs.',
    relatedCaseIds: ['case-04', 'case-05', 'case-13'],
  },
  {
    id: 'invoice_verification',
    name: 'Invoice Verification (3-Way Match)',
    summary:
      'Compare every vendor invoice line-by-line against the original Purchase Order and signed Delivery Record before paying.',
    howItPreventsFraud:
      'Stops billing schemes, inflated quantities, phantom shipments, and duplicate invoices from slipping through Accounts Payable.',
    realWorldExample:
      'A school club verifies the banner delivery slip and approved PO #402 before paying a print-shop invoice.',
    relatedCaseIds: ['case-05', 'case-06', 'case-14'],
  },
  {
    id: 'expense_review',
    name: 'Expense Review & Automated Anomaly Alerts',
    summary:
      'Examine employee expense claims against itemized receipts and configure Automated Anomaly Alerts for weekend, duplicate, or policy-breaching charges.',
    howItPreventsFraud:
      'Catches padded travel claims, personal purchases, and altered receipt amounts prior to reimbursement.',
    realWorldExample:
      'Finance flags a $480 luxury dinner submitted without an itemized receipt during a student conference trip.',
    relatedCaseIds: ['case-08'],
  },
  {
    id: 'payroll_review',
    name: 'Payroll Review & Mandatory Vacation & Job Rotation',
    summary:
      'Audit payroll disbursements against active HR rosters and enforce Mandatory Vacation & Job Rotation for staff handling money.',
    howItPreventsFraud:
      'Uncovers ghost employees, falsified overtime, and ongoing concealment schemes that require the perpetrator to stay at their desk.',
    realWorldExample:
      'During a mandatory one-week rotation, a relief clerk spots an employee ID receiving paychecks three months after termination.',
    relatedCaseIds: ['case-07'],
  },
  {
    id: 'vendor_verification',
    name: 'Vendor Verification',
    summary:
      'Confirm new vendors are legitimate businesses with verified addresses, tax IDs, and callback-confirmed banking details before onboarding.',
    howItPreventsFraud:
      'Defeats shell-company kickbacks and BEC routing-number swaps before funds leave the organization.',
    realWorldExample:
      'Before updating a supplier routing number, Accounts Payable calls the vendor using the original phone number on file.',
    relatedCaseIds: ['case-06', 'case-12', 'case-14'],
  },
  {
    id: 'bank_reconciliation',
    name: 'Bank Reconciliation (Independent Reconciliation)',
    summary:
      'Have an independent person compare bank statements against internal accounting records every month (and monitor personal accounts weekly).',
    howItPreventsFraud:
      'Reveals unauthorized micro-transactions, skimming discrepancies, and unrecorded transfers early.',
    realWorldExample:
      'Independent Reconciliation spots a $1.00 card test followed by an unauthorized $640 electronics transfer.',
    relatedCaseIds: ['case-01', 'case-04', 'case-11'],
  },
  {
    id: 'regular_audits',
    name: 'Regular Audits & Whistleblower Hotline',
    summary:
      'Conduct periodic independent audits of financial statements and maintain an anonymous Whistleblower Hotline for reporting red flags.',
    howItPreventsFraud:
      'Deters financial statement manipulation, Ponzi illusions, and procurement kickbacks through independent oversight.',
    realWorldExample:
      'An anonymous tip prompts an external audit that uncovers undisclosed conflict-of-interest ties with a contractor.',
    relatedCaseIds: ['case-11', 'case-13', 'case-14'],
  },
  {
    id: 'access_restrictions',
    name: 'Access Restrictions (Physical & Digital Access Controls & Multi-Factor Authentication)',
    summary:
      'Limit sensitive financial systems to least-privilege authorized staff using Physical & Digital Access Controls and phishing-resistant Multi-Factor Authentication (MFA).',
    howItPreventsFraud:
      'Stops credential stuffing, account takeovers, and unauthorized edits to payroll or bank routing settings.',
    realWorldExample:
      'Hardware passkeys and IP anomaly alerts block an attacker logging in from an unfamiliar overseas proxy.',
    relatedCaseIds: ['case-01', 'case-02', 'case-09', 'case-15'],
  },
];
