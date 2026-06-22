"use client";

import { Invoice, Party, LineItem, BreakdownLine, CURRENCIES } from "@/lib/types";
import { lineTotal, formatMoney } from "@/lib/calc";

interface Props {
  invoice: Invoice;
  update: (patch: Partial<Invoice>) => void;
  updateParty: (which: "from" | "to", patch: Partial<Party>) => void;
  updateItem: (id: string, patch: Partial<LineItem>) => void;
  addItem: () => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;
  updateBreakdown: (id: string, patch: Partial<BreakdownLine>) => void;
  addBreakdown: () => void;
  removeBreakdown: (id: string) => void;
}

/* ---------- small primitives ---------- */

function Card({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {title && (
        <h2 className="mb-5 text-base font-semibold text-slate-900">{title}</h2>
      )}
      {children}
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
        {hint && <span className="ml-1 font-normal text-slate-400">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function Text(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

/* ---------- image uploader ---------- */

function ImageUploader({
  label,
  hint,
  value,
  size,
  minSize,
  maxSize,
  onUpload,
  onSize,
  onRemove,
}: {
  label: string;
  hint?: string;
  value: string;
  size: number;
  minSize: number;
  maxSize: number;
  onUpload: (dataUrl: string) => void;
  onSize: (px: number) => void;
  onRemove: () => void;
}) {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onUpload(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = ""; // allow re-selecting the same file
  };

  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
        {hint && <span className="ml-1 font-normal text-slate-400">{hint}</span>}
      </span>

      <div className="flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={label}
            style={{ width: size }}
            className="h-auto max-h-28 object-contain"
          />
        ) : (
          <span className="py-4 text-xs text-slate-400">No image uploaded</span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <label className="flex-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-center text-xs font-medium text-slate-700 transition hover:bg-slate-50">
          {value ? "Replace" : "Upload"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-red-500 transition hover:bg-red-50"
          >
            Remove
          </button>
        )}
      </div>

      {value && (
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
            <span>Size</span>
            <span className="tabular-nums">{size}px</span>
          </div>
          <input
            type="range"
            min={minSize}
            max={maxSize}
            value={size}
            onChange={(e) => onSize(parseInt(e.target.value, 10))}
            className="w-full accent-indigo-600"
          />
        </div>
      )}
    </div>
  );
}

/* ---------- party block ---------- */

function PartyFields({
  party,
  onChange,
}: {
  party: Party;
  onChange: (patch: Partial<Party>) => void;
}) {
  return (
    <div className="space-y-4">
      <Field label="Company Name">
        <Text
          value={party.companyName}
          onChange={(e) => onChange({ companyName: e.target.value })}
          placeholder="Company name"
        />
      </Field>
      <Field label="Address">
        <textarea
          value={party.address}
          onChange={(e) => onChange({ address: e.target.value })}
          rows={2}
          placeholder="Street, City, Province, Country"
          className={`${inputCls} resize-none`}
        />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Email">
          <Text
            type="email"
            value={party.email}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="name@company.com"
          />
        </Field>
        <Field label="Phone">
          <Text
            value={party.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder="+977 98xxxxxxxx"
          />
        </Field>
      </div>
      <Field label="PAN">
        <Text
          value={party.panVat}
          onChange={(e) => onChange({ panVat: e.target.value })}
          placeholder="PAN number"
        />
      </Field>
    </div>
  );
}

/* ---------- main form ---------- */

export default function InvoiceForm({
  invoice,
  update,
  updateParty,
  updateItem,
  addItem,
  removeItem,
  duplicateItem,
  updateBreakdown,
  addBreakdown,
  removeBreakdown,
}: Props) {
  return (
    <div className="space-y-5">
      {/* General Information */}
      <Card title="General Information">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Invoice Number">
            <div className="relative">
              <Text
                value={invoice.invoiceNumber}
                onChange={(e) => update({ invoiceNumber: e.target.value })}
                className="pr-9"
              />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1z" />
              </svg>
            </div>
          </Field>
          <Field label="Issue Date">
            <Text
              type="date"
              value={invoice.issueDate}
              onChange={(e) => update({ issueDate: e.target.value })}
            />
          </Field>
          <Field label="Due Date">
            <Text
              type="date"
              value={invoice.dueDate}
              onChange={(e) => update({ dueDate: e.target.value })}
            />
          </Field>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Currency">
            <select
              value={invoice.currency}
              onChange={(e) => update({ currency: e.target.value })}
              className={inputCls}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="PO Number" hint="(Optional)">
            <Text
              value={invoice.poNumber}
              onChange={(e) => update({ poNumber: e.target.value })}
              placeholder="PO-0000-000"
            />
          </Field>
        </div>
      </Card>

      {/* From / Bill To */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="From (Your Business)">
          <PartyFields
            party={invoice.from}
            onChange={(patch) => updateParty("from", patch)}
          />
        </Card>
        <Card title="Bill To (Client)">
          <PartyFields
            party={invoice.to}
            onChange={(patch) => updateParty("to", patch)}
          />
        </Card>
      </div>

      {/* Logo & Signature */}
      <Card title="Logo & Signature">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <ImageUploader
            label="Company Logo"
            hint="(shown in the invoice header)"
            value={invoice.logo}
            size={invoice.logoSize}
            minSize={28}
            maxSize={140}
            onUpload={(logo) => update({ logo })}
            onSize={(logoSize) => update({ logoSize })}
            onRemove={() => update({ logo: "" })}
          />
          <ImageUploader
            label="Signature"
            hint="(shown above the signature line)"
            value={invoice.signature}
            size={invoice.signatureSize}
            minSize={80}
            maxSize={280}
            onUpload={(signature) => update({ signature })}
            onSize={(signatureSize) => update({ signatureSize })}
            onRemove={() => update({ signature: "" })}
          />
        </div>
      </Card>

      {/* Items */}
      <Card title="Items">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500">
                <th className="w-8 pb-2 font-medium">#</th>
                <th className="pb-2 font-medium">Description</th>
                <th className="w-20 pb-2 font-medium">Qty</th>
                <th className="w-28 pb-2 font-medium">Unit Price</th>
                <th className="w-20 pb-2 font-medium">Tax (%)</th>
                <th className="w-28 pb-2 text-right font-medium">Amount</th>
                <th className="w-16 pb-2" />
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="py-2 align-middle text-slate-400">{idx + 1}</td>
                  <td className="py-2 pr-2">
                    <Text
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.id, { description: e.target.value })
                      }
                      placeholder="Item description"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Text
                      type="number"
                      min={0}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, {
                          quantity: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Text
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateItem(item.id, {
                          unitPrice: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Text
                      type="number"
                      min={0}
                      value={item.taxPercent}
                      onChange={(e) =>
                        updateItem(item.id, {
                          taxPercent: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="py-2 text-right font-medium text-slate-700 tabular-nums">
                    {formatMoney(lineTotal(item))}
                  </td>
                  <td className="py-2">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => duplicateItem(item.id)}
                        title="Duplicate"
                        className="rounded p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-4 w-4" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        title="Delete"
                        disabled={invoice.items.length === 1}
                        className="rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-4 w-4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          onClick={addItem}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-2.5 text-sm font-medium text-indigo-600 transition hover:border-indigo-300 hover:bg-indigo-50"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Item
        </button>

        <div className="mt-4 flex justify-end">
          <Field label="Discount">
            <div className="w-40">
              <Text
                type="number"
                min={0}
                step="0.01"
                value={invoice.discount}
                onChange={(e) =>
                  update({ discount: parseFloat(e.target.value) || 0 })
                }
                className="text-right"
              />
            </div>
          </Field>
        </div>
      </Card>

      {/* Summary Breakdown */}
      <Card title="Summary Breakdown">
        <p className="-mt-3 mb-4 text-xs text-slate-500">
          Recap lines shown above the subtotal on the invoice. Fully
          configurable — add, edit, or remove rows.
        </p>
        <div className="space-y-2">
          {invoice.breakdown.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 py-3 text-center text-xs text-slate-400">
              No breakdown lines. Add one below.
            </p>
          ) : (
            <div className="flex items-center gap-2 px-1 text-xs font-medium text-slate-500">
              <span className="flex-1">Description</span>
              <span className="w-36 text-right">Amount</span>
              <span className="w-7 shrink-0" />
            </div>
          )}
          {invoice.breakdown.map((line) => (
            <div key={line.id} className="flex items-center gap-2">
              <div className="flex-1">
                <Text
                  value={line.label}
                  onChange={(e) =>
                    updateBreakdown(line.id, { label: e.target.value })
                  }
                  placeholder="e.g. Website Design"
                />
              </div>
              <div className="w-36 shrink-0">
                <Text
                  type="number"
                  min={0}
                  step="0.01"
                  value={line.amount}
                  onChange={(e) =>
                    updateBreakdown(line.id, {
                      amount: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="0.00"
                  className="text-right"
                />
              </div>
              <button
                onClick={() => removeBreakdown(line.id)}
                title="Delete"
                className="w-7 shrink-0 rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-4 w-4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                </svg>
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={addBreakdown}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-2.5 text-sm font-medium text-indigo-600 transition hover:border-indigo-300 hover:bg-indigo-50"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Breakdown Line
        </button>
      </Card>

      {/* Notes & Terms */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Notes">
          <textarea
            value={invoice.notes}
            onChange={(e) => update({ notes: e.target.value })}
            rows={4}
            className={`${inputCls} resize-none`}
            placeholder="Thank you for your business!"
          />
        </Card>
        <Card title="Terms & Conditions">
          <textarea
            value={invoice.terms}
            onChange={(e) => update({ terms: e.target.value })}
            rows={4}
            className={`${inputCls} resize-none`}
            placeholder="1. Payment is due within the due date specified above."
          />
        </Card>
      </div>
    </div>
  );
}
