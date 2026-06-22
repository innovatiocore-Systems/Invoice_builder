import { Invoice, LineItem } from "./types";

/** Pre-tax amount for a single line. */
export function lineBase(item: LineItem): number {
  return (item.quantity || 0) * (item.unitPrice || 0);
}

/** Tax amount for a single line. */
export function lineTax(item: LineItem): number {
  return lineBase(item) * ((item.taxPercent || 0) / 100);
}

/** Tax-inclusive amount for a single line (the "Amount" column). */
export function lineTotal(item: LineItem): number {
  return lineBase(item) + lineTax(item);
}

export interface Totals {
  subtotal: number;
  tax: number;
  discount: number;
  grandTotal: number;
  /** Weighted average tax rate, for the "Tax (x%)" label. */
  taxRate: number;
}

export function computeTotals(invoice: Invoice): Totals {
  const subtotal = invoice.items.reduce((sum, i) => sum + lineBase(i), 0);
  const tax = invoice.items.reduce((sum, i) => sum + lineTax(i), 0);
  const discount = invoice.discount || 0;
  const grandTotal = subtotal + tax - discount;
  const taxRate = subtotal > 0 ? (tax / subtotal) * 100 : 0;
  return { subtotal, tax, discount, grandTotal, taxRate };
}

/** Format a number with thousands separators and 2 decimals. */
export function formatMoney(value: number): string {
  return (Number.isFinite(value) ? value : 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
