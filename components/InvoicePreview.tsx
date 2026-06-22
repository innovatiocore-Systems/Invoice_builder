"use client";

import { Invoice, CURRENCIES } from "@/lib/types";
import { computeTotals, lineTotal, formatMoney } from "@/lib/calc";

function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex text-[13px] leading-6">
      <span className="w-24 text-slate-500">{label}</span>
      <span className="mr-2 text-slate-400">:</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}

export default function InvoicePreview({ invoice }: { invoice: Invoice }) {
  const totals = computeTotals(invoice);
  const currencyLabel =
    CURRENCIES.find((c) => c.code === invoice.currency)?.label ??
    invoice.currency;
  const docLabel = invoice.docType === "invoice" ? "INVOICE" : "QUOTATION";
  const docNoLabel = invoice.docType === "invoice" ? "Invoice No" : "Quote No";
  const logo = (invoice.from.companyName || "A").trim().charAt(0).toUpperCase();
  const showTax = totals.tax > 0;

  return (
    <div
      id="invoice-print"
      className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm sm:p-10"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          {invoice.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={invoice.logo}
              alt="Logo"
              style={{ width: invoice.logoSize }}
              className="h-auto max-h-24 shrink-0 object-contain"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xl font-bold text-white">
              {logo}
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold leading-tight text-slate-900">
              {invoice.from.companyName || "Your Company"}
            </h3>
            <p className="mt-1 whitespace-pre-line text-[13px] leading-5 text-slate-500">
              {invoice.from.address}
            </p>
            <p className="mt-1.5 text-[13px] text-slate-500">{invoice.from.email}</p>
            <p className="text-[13px] text-slate-500">{invoice.from.phone}</p>
            {invoice.from.panVat && (
              <p className="text-[13px] text-slate-500">
                PAN: {invoice.from.panVat}
              </p>
            )}
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {docLabel}
          </h2>
          <div className="mt-3 inline-block text-left">
            <MetaRow label={docNoLabel} value={invoice.invoiceNumber || "—"} />
            <MetaRow label="Issue Date" value={formatDate(invoice.issueDate)} />
            <MetaRow label="Due Date" value={formatDate(invoice.dueDate)} />
            {invoice.poNumber && (
              <MetaRow label="PO Number" value={invoice.poNumber} />
            )}
            <MetaRow label="Currency" value={currencyLabel} />
          </div>
        </div>
      </div>

      <hr className="my-6 border-slate-200" />

      {/* Bill To */}
      <div>
        <div className="flex flex-wrap gap-x-2">
          <span className="text-sm font-semibold text-slate-500">Bill To:</span>
          <span className="text-sm font-bold text-slate-900">
            {invoice.to.companyName || "Client Name"}
          </span>
        </div>
        <p className="mt-1 whitespace-pre-line text-[13px] leading-5 text-slate-500">
          {invoice.to.address}
        </p>
        <p className="mt-1.5 text-[13px] text-slate-500">{invoice.to.email}</p>
        <p className="text-[13px] text-slate-500">{invoice.to.phone}</p>
        {invoice.to.panVat && (
          <p className="text-[13px] text-slate-500">PAN: {invoice.to.panVat}</p>
        )}
      </div>

      {/* Items table */}
      <div className="mt-7 overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="bg-slate-50 text-left text-slate-500">
              <th className="rounded-l-md px-3 py-2.5 font-semibold">#</th>
              <th className="px-3 py-2.5 font-semibold">Description</th>
              <th className="px-3 py-2.5 text-right font-semibold">Quantity</th>
              <th className="px-3 py-2.5 text-right font-semibold">Unit Price</th>
              {showTax && (
                <th className="px-3 py-2.5 text-right font-semibold">Tax (%)</th>
              )}
              <th className="rounded-r-md px-3 py-2.5 text-right font-semibold">
                Amount ({invoice.currency})
              </th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={item.id} className="border-b border-slate-100">
                <td className="px-3 py-3 text-slate-400">{idx + 1}</td>
                <td className="px-3 py-3 font-medium text-slate-800">
                  {item.description || "—"}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                  {item.quantity}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                  {formatMoney(item.unitPrice)}
                </td>
                {showTax && (
                  <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                    {item.taxPercent}%
                  </td>
                )}
                <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-800">
                  {formatMoney(lineTotal(item))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-xs space-y-2 text-[13px]">
          {/* Configurable breakdown */}
          {invoice.breakdown.length > 0 && (
            <div className="space-y-1.5 border-b border-slate-200 pb-2.5">
              {invoice.breakdown.map((line) => (
                <div
                  key={line.id}
                  className="flex justify-between gap-3 text-slate-500"
                >
                  <span className="truncate">{line.label || "—"}</span>
                  <span className="whitespace-nowrap tabular-nums">
                    {formatMoney(line.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatMoney(totals.subtotal)}</span>
          </div>
          {showTax && (
            <div className="flex justify-between text-slate-600">
              <span>
                Tax ({totals.taxRate.toFixed(totals.taxRate % 1 === 0 ? 0 : 2)}%)
              </span>
              <span className="tabular-nums">{formatMoney(totals.tax)}</span>
            </div>
          )}
          {totals.discount > 0 && (
            <div className="flex justify-between text-slate-600">
              <span>Discount</span>
              <span className="tabular-nums">
                -{formatMoney(totals.discount)}
              </span>
            </div>
          )}
          <div className="mt-2 flex justify-between border-t border-slate-300 pt-3 text-base font-bold text-slate-900">
            <span>Grand Total</span>
            <span className="tabular-nums">{formatMoney(totals.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Notes & Terms */}
      {(invoice.notes || invoice.terms) && (
        <div className="mt-8 space-y-5">
          {invoice.notes && (
            <div>
              <h4 className="mb-1 text-sm font-semibold text-slate-700">Notes</h4>
              <p className="whitespace-pre-line text-[13px] leading-5 text-slate-500">
                {invoice.notes}
              </p>
            </div>
          )}
          {invoice.terms && (
            <div>
              <h4 className="mb-1 text-sm font-semibold text-slate-700">
                Terms &amp; Conditions
              </h4>
              <p className="whitespace-pre-line text-[13px] leading-5 text-slate-500">
                {invoice.terms}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Signature */}
      {invoice.signature && (
        <div className="mt-10 flex justify-end">
          <div className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={invoice.signature}
              alt="Signature"
              style={{ width: invoice.signatureSize }}
              className="mx-auto h-auto max-h-24 object-contain"
            />
            <div className="mt-1 border-t border-slate-400 pt-1.5 text-[12px] font-medium text-slate-600">
              {invoice.from.companyName || "Authorized Signature"}
            </div>
            <div className="text-[11px] text-slate-400">Authorized Signature</div>
          </div>
        </div>
      )}

      <p className="mt-10 text-center text-[13px] text-slate-500 print:hidden">
        Thank you for your business!
      </p>
    </div>
  );
}
