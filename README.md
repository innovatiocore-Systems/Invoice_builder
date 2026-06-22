# BillCraft — Invoice Generator

A Next.js app for creating professional invoices and quotations with a live
preview and one-click PDF download.

## Features

- **Live preview** — the invoice document updates as you type.
- **Invoice / Quotation** toggle.
- **General info** — number, issue/due dates, currency (NPR, USD, EUR, GBP, INR, AUD), PO number.
- **From / Bill To** parties with company, address, email, phone, and PAN.
- **Line items** — description, quantity, unit price, tax %, with add / duplicate / delete.
- **Configurable summary breakdown** above the subtotal.
- **Auto totals** — subtotal, tax, discount, grand total. Tax is hidden when zero.
- **Logo & signature** image upload with size controls.
- **One-click PDF download** generated client-side (no browser print headers).
- **Save Draft** to `localStorage`.

## Tech stack

- Next.js 15 (App Router) + React 19
- TypeScript
- Tailwind CSS v4
- jsPDF + html2canvas-pro (client-side PDF export)

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
npm start
```
