"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import InvoiceForm from "@/components/InvoiceForm";
import InvoicePreview from "@/components/InvoicePreview";
import { Invoice, Party, LineItem, BreakdownLine, DocType } from "@/lib/types";

const newId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const INITIAL: Invoice = {
  docType: "invoice",
  invoiceNumber: "INV-2024-0018",
  issueDate: "2024-05-16",
  dueDate: "2024-05-30",
  currency: "NPR",
  poNumber: "PO-2024-045",
  from: {
    companyName: "Acme Solutions Pvt. Ltd.",
    address: "New Baneshwor, Kathmandu\nBagmati Province, Nepal",
    email: "info@acmesolutions.com",
    phone: "+977 9841 234567",
    panVat: "604123456",
    logoText: "A",
  },
  to: {
    companyName: "TechNova Pvt. Ltd.",
    address: "Sanepa, Lalitpur\nBagmati Province, Nepal",
    email: "billing@technova.com",
    phone: "+977 9812 345678",
    panVat: "302345678",
    logoText: "T",
  },
  items: [
    { id: newId(), description: "Website Design", quantity: 1, unitPrice: 25000, taxPercent: 13 },
    { id: newId(), description: "Website Development", quantity: 1, unitPrice: 80000, taxPercent: 13 },
    { id: newId(), description: "Domain & Hosting (1 Year)", quantity: 1, unitPrice: 5000, taxPercent: 13 },
  ],
  breakdown: [
    { id: newId(), label: "Website Design", amount: 25000 },
    { id: newId(), label: "Website Development", amount: 80000 },
    { id: newId(), label: "Domain & Hosting (1 Year)", amount: 5000 },
  ],
  discount: 0,
  notes: "Thank you for your business!",
  terms:
    "1. Payment is due within the due date specified above.\n2. Late payments may incur additional charges.",
  logo: "",
  logoSize: 48,
  signature: "",
  signatureSize: 150,
};

export default function Page() {
  const [invoice, setInvoice] = useState<Invoice>(INITIAL);

  const update = (patch: Partial<Invoice>) =>
    setInvoice((prev) => ({ ...prev, ...patch }));

  const updateParty = (which: "from" | "to", patch: Partial<Party>) =>
    setInvoice((prev) => ({ ...prev, [which]: { ...prev[which], ...patch } }));

  const updateItem = (id: string, patch: Partial<LineItem>) =>
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));

  const addItem = () =>
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: newId(), description: "", quantity: 1, unitPrice: 0, taxPercent: 13 },
      ],
    }));

  const removeItem = (id: string) =>
    setInvoice((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((i) => i.id !== id)
          : prev.items,
    }));

  const duplicateItem = (id: string) =>
    setInvoice((prev) => {
      const idx = prev.items.findIndex((i) => i.id === id);
      if (idx === -1) return prev;
      const copy = { ...prev.items[idx], id: newId() };
      const items = [...prev.items];
      items.splice(idx + 1, 0, copy);
      return { ...prev, items };
    });

  const updateBreakdown = (id: string, patch: Partial<BreakdownLine>) =>
    setInvoice((prev) => ({
      ...prev,
      breakdown: prev.breakdown.map((b) =>
        b.id === id ? { ...b, ...patch } : b
      ),
    }));

  const addBreakdown = () =>
    setInvoice((prev) => ({
      ...prev,
      breakdown: [...prev.breakdown, { id: newId(), label: "", amount: 0 }],
    }));

  const removeBreakdown = (id: string) =>
    setInvoice((prev) => ({
      ...prev,
      breakdown: prev.breakdown.filter((b) => b.id !== id),
    }));

  const setDocType = (docType: DocType) => update({ docType });

  const saveDraft = () => {
    try {
      localStorage.setItem("billcraft:draft", JSON.stringify(invoice));
      alert("Draft saved locally.");
    } catch {
      alert("Could not save draft.");
    }
  };

  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    const el = document.getElementById("invoice-print");
    if (!el || downloading) return;
    setDownloading(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);

      const canvas = await html2canvas(el, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        onclone: (doc) => {
          // Honour print-only hidden elements in the export too.
          doc
            .querySelectorAll(".print\\:hidden")
            .forEach((node) => ((node as HTMLElement).style.display = "none"));
          // Strip the on-screen card chrome so the PDF is clean and compact.
          const card = doc.getElementById("invoice-print");
          if (card) {
            card.style.border = "none";
            card.style.borderRadius = "0";
            card.style.boxShadow = "none";
            card.style.padding = "20px";
            card.style.margin = "0";
          }
        },
      });

      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const imgW = pageW - margin * 2;
      const imgH = (canvas.height * imgW) / canvas.width;
      const usableH = pageH - margin * 2;
      const img = canvas.toDataURL("image/jpeg", 0.95);

      if (imgH <= usableH) {
        // Fits on a single page.
        pdf.addImage(img, "JPEG", margin, margin, imgW, imgH);
      } else if (imgH <= usableH * 1.08) {
        // Slightly over — shrink a touch to avoid a near-empty extra page.
        const f = usableH / imgH;
        const w = imgW * f;
        pdf.addImage(img, "JPEG", (pageW - w) / 2, margin, w, usableH);
      } else {
        // Genuinely long — paginate across pages.
        let heightLeft = imgH;
        let position = margin;
        pdf.addImage(img, "JPEG", margin, position, imgW, imgH);
        heightLeft -= usableH;
        while (heightLeft > 0) {
          position -= usableH;
          pdf.addPage();
          pdf.addImage(img, "JPEG", margin, position, imgW, imgH);
          heightLeft -= usableH;
        }
      }

      const label = invoice.docType === "invoice" ? "Invoice" : "Quotation";
      const safeNo = (invoice.invoiceNumber || "draft").replace(/[^\w-]+/g, "-");
      pdf.save(`${label}-${safeNo}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Could not generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 overflow-x-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-6 py-4 backdrop-blur print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Create {invoice.docType === "invoice" ? "Invoice" : "Quotation"}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Fill in the details below to create a new {invoice.docType}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Invoice / Quotation toggle */}
            <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-sm font-medium">
              {(["invoice", "quotation"] as DocType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setDocType(t)}
                  className={`rounded-md px-4 py-1.5 capitalize transition ${
                    invoice.docType === t
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              onClick={saveDraft}
              className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-4 w-4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <path d="M17 21v-8H7v8M7 3v5h8" />
              </svg>
              Save Draft
            </button>

            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {downloading ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4 animate-spin" strokeLinecap="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-4 w-4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
              )}
              {downloading ? "Generating…" : "Download PDF"}
            </button>
          </div>
        </header>

        {/* Content: form + live preview */}
        <div className="grid grid-cols-1 gap-6 p-6 2xl:grid-cols-2 print:block print:gap-0 print:p-0">
          <div className="print:hidden">
            <InvoiceForm
              invoice={invoice}
              update={update}
              updateParty={updateParty}
              updateItem={updateItem}
              addItem={addItem}
              removeItem={removeItem}
              duplicateItem={duplicateItem}
              updateBreakdown={updateBreakdown}
              addBreakdown={addBreakdown}
              removeBreakdown={removeBreakdown}
            />
          </div>
          <div className="2xl:sticky 2xl:top-24 2xl:self-start print:static print:top-0">
            <InvoicePreview invoice={invoice} />
          </div>
        </div>
      </main>
    </div>
  );
}
