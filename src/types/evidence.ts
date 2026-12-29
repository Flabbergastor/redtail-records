export const EVIDENCE_DOC_TYPES = [
  'bank_statement',
  'transaction_history',
  'invoice',
  'purchase_order',
  'receipt',
  'expense_report',
  'payroll_record',
  'employee_record',
  'vendor_record',
  'delivery_record',
  'financial_statement',
  'communication',
] as const;

export type EvidenceDocType = (typeof EVIDENCE_DOC_TYPES)[number];

export type RedFlagSeverity = 'low' | 'medium' | 'high';

export interface RedFlag {
  id: string;
  label: string;
  explanation: string;
  severity: RedFlagSeverity;
  points: number;
  /** Optional payload path (e.g. "bankRoutingNumber" or "entries[2]") for M3 inline highlighting */
  fieldRef?: string;
}

export interface EvidenceDocumentBase<TType extends EvidenceDocType, TPayload> {
  id: string;
  caseId?: string;
  docType: TType;
  title: string;
  issuedDate: string;
  issuer: string;
  summary: string;
  isCrucial: boolean;
  redFlags: RedFlag[];
  crossRefIds: string[];
  vocabTermIds: string[];
  payload: TPayload;
}

export interface BankStatementEntry {
  id: string;
  date: string;
  description: string;
  type: 'credit' | 'debit';
  amount: number;
  balanceAfter: number;
  flagId?: string;
}

export interface BankStatementPayload {
  bankName: string;
  accountHolder: string;
  accountNumberMasked: string;
  routingNumber: string;
  periodStart: string;
  periodEnd: string;
  openingBalance: number;
  closingBalance: number;
  entries: BankStatementEntry[];
  fieldFlags?: Record<string, string>;
}

export interface TransactionHistoryRow {
  id: string;
  timestamp: string;
  merchantOrParty: string;
  channel: 'ACH' | 'Wire' | 'Card' | 'P2P' | 'Portal';
  amount: number;
  status: 'Cleared' | 'Pending' | 'Flagged';
  referenceCode: string;
  flagId?: string;
}

export interface TransactionHistoryPayload {
  accountId: string;
  ledgerName: string;
  currency: string;
  rows: TransactionHistoryRow[];
  fieldFlags?: Record<string, string>;
}

export interface InvoiceLineItem {
  description: string;
  qty: number;
  unitPrice: number;
  total: number;
  flagId?: string;
}

export interface InvoicePayload {
  invoiceNumber: string;
  vendorId: string;
  vendorName: string;
  billTo: string;
  issueDate: string;
  dueDate: string;
  paymentTerms: string;
  bankRoutingNumber: string;
  bankAccountMasked: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  tax: number;
  totalAmount: number;
  flagIds?: string[];
  fieldFlags?: Record<string, string>;
}

export interface PurchaseOrderItem {
  sku: string;
  description: string;
  qty: number;
  unitPrice: number;
  total: number;
  flagId?: string;
}

export interface PurchaseOrderPayload {
  poNumber: string;
  requestedBy: string;
  approvedBy: string;
  department: string;
  vendorName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  items: PurchaseOrderItem[];
  totalAuthorized: number;
  fieldFlags?: Record<string, string>;
}

export interface ReceiptItem {
  name: string;
  price: number;
  flagId?: string;
}

export interface ReceiptPayload {
  receiptNumber: string;
  merchantName: string;
  merchantDomainOrAddress: string;
  timestamp: string;
  paymentMethod: string;
  last4: string;
  items: ReceiptItem[];
  totalPaid: number;
  authorizationCode: string;
  fieldFlags?: Record<string, string>;
}

export interface ExpenseReportLineItem {
  date: string;
  category: string;
  description: string;
  amount: number;
  receiptId?: string;
  businessPurpose: string;
  flagId?: string;
}

export interface ExpenseReportPayload {
  reportId: string;
  employeeId: string;
  employeeName: string;
  department: string;
  submissionDate: string;
  managerReviewer: string;
  lineItems: ExpenseReportLineItem[];
  totalClaimed: number;
  fieldFlags?: Record<string, string>;
}

export interface PayrollRecordEntry {
  employeeId: string;
  employeeName: string;
  role: string;
  hoursLogged: number;
  hourlyOrSalaryRate: number;
  grossPay: number;
  directDepositMasked: string;
  status: string;
  flagId?: string;
}

export interface PayrollRecordPayload {
  payPeriodStart: string;
  payPeriodEnd: string;
  batchId: string;
  approvedBy: string;
  entries: PayrollRecordEntry[];
  fieldFlags?: Record<string, string>;
}

export interface EmployeeRecordPayload {
  employeeId: string;
  fullName: string;
  title: string;
  department: string;
  hireDate: string;
  employmentStatus: 'Active' | 'Terminated' | 'Contractor';
  managerName: string;
  workEmail: string;
  bankAccountLast4: string;
  clearanceLevel: string;
  fieldFlags?: Record<string, string>;
}

export interface VendorRecordPayload {
  vendorId: string;
  legalName: string;
  contactName: string;
  contactEmail: string;
  phoneFictional: string;
  addressFictional: string;
  taxIdMasked: string;
  bankRoutingNumber: string;
  bankAccountMasked: string;
  onboardedDate: string;
  verifiedBy: string;
  riskNotes?: string;
  fieldFlags?: Record<string, string>;
}

export interface DeliveryRecordItem {
  description: string;
  qtyOrdered: number;
  qtyReceived: number;
  conditionNote: string;
  flagId?: string;
}

export interface DeliveryRecordPayload {
  deliveryId: string;
  poNumber: string;
  carrier: string;
  shippedDate: string;
  receivedDate: string;
  receivedBy: string;
  warehouseLocation: string;
  itemsDelivered: DeliveryRecordItem[];
  fieldFlags?: Record<string, string>;
}

export interface FinancialStatementLineItem {
  label: string;
  category: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense' | 'CashFlow';
  amount: number;
  note?: string;
  flagId?: string;
}

export interface FinancialStatementPayload {
  statementType: 'Balance Sheet' | 'Income Statement' | 'Cash Flow' | 'Credit Summary';
  entityName: string;
  periodLabel: string;
  lineItems: FinancialStatementLineItem[];
  totals: {
    assets?: number;
    liabilities?: number;
    equity?: number;
    revenue?: number;
    expenses?: number;
    netProfit?: number;
  };
  fieldFlags?: Record<string, string>;
}

export interface CommunicationBodySegment {
  text: string;
  redFlagId?: string;
}

export interface CommunicationLink {
  displayText: string;
  actualHref: string;
  redFlagId?: string;
}

export interface CommunicationPayload {
  channel: 'Email' | 'SMS' | 'Voice Transcript' | 'Chat' | 'Portal Alert';
  fromDisplay: string;
  fromAddressOrNumber: string;
  toAddressOrNumber: string;
  timestamp: string;
  subject?: string;
  bodySegments: CommunicationBodySegment[];
  attachmentNames?: string[];
  links?: CommunicationLink[];
  fieldFlags?: Record<string, string>;
}

export type BankStatementDocument = EvidenceDocumentBase<'bank_statement', BankStatementPayload>;
export type TransactionHistoryDocument = EvidenceDocumentBase<
  'transaction_history',
  TransactionHistoryPayload
>;
export type InvoiceDocument = EvidenceDocumentBase<'invoice', InvoicePayload>;
export type PurchaseOrderDocument = EvidenceDocumentBase<
  'purchase_order',
  PurchaseOrderPayload
>;
export type ReceiptDocument = EvidenceDocumentBase<'receipt', ReceiptPayload>;
export type ExpenseReportDocument = EvidenceDocumentBase<
  'expense_report',
  ExpenseReportPayload
>;
export type PayrollRecordDocument = EvidenceDocumentBase<
  'payroll_record',
  PayrollRecordPayload
>;
export type EmployeeRecordDocument = EvidenceDocumentBase<
  'employee_record',
  EmployeeRecordPayload
>;
export type VendorRecordDocument = EvidenceDocumentBase<'vendor_record', VendorRecordPayload>;
export type DeliveryRecordDocument = EvidenceDocumentBase<
  'delivery_record',
  DeliveryRecordPayload
>;
export type FinancialStatementDocument = EvidenceDocumentBase<
  'financial_statement',
  FinancialStatementPayload
>;
export type CommunicationDocument = EvidenceDocumentBase<'communication', CommunicationPayload>;

export type AnyEvidenceDocument =
  | BankStatementDocument
  | TransactionHistoryDocument
  | InvoiceDocument
  | PurchaseOrderDocument
  | ReceiptDocument
  | ExpenseReportDocument
  | PayrollRecordDocument
  | EmployeeRecordDocument
  | VendorRecordDocument
  | DeliveryRecordDocument
  | FinancialStatementDocument
  | CommunicationDocument;
