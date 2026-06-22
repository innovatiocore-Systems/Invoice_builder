export type DocType = "invoice" | "quotation";

export interface Party {
  companyName: string;
  address: string;
  email: string;
  phone: string;
  panVat: string;
  logoText: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxPercent: number;
}

/** A configurable recap line shown above the subtotal. */
export interface BreakdownLine {
  id: string;
  label: string;
  amount: number;
}

export interface Invoice {
  docType: DocType;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  poNumber: string;
  from: Party;
  to: Party;
  items: LineItem[];
  breakdown: BreakdownLine[];
  discount: number;
  notes: string;
  terms: string;
  /** Data-URL of the uploaded company logo ("" = use initial). */
  logo: string;
  /** Rendered logo width in px. */
  logoSize: number;
  /** Data-URL of the uploaded signature ("" = none). */
  signature: string;
  /** Rendered signature width in px. */
  signatureSize: number;
}

export const CURRENCIES: { code: string; label: string }[] = [
  { code: "NPR", label: "NPR (Rs.)" },
  { code: "USD", label: "USD ($)" },
  { code: "EUR", label: "EUR (€)" },
  { code: "GBP", label: "GBP (£)" },
  { code: "INR", label: "INR (₹)" },
  { code: "AUD", label: "AUD ($)" },
];
