"use client"

import * as React from "react"
import { InvoiceSummary, type InvoiceStatus, type InvoiceSurfaceVariant } from "./invoice-summary"

export default function InvoiceSummaryDemo() {
  const [variant, setVariant] = React.useState<InvoiceSurfaceVariant>("solid")
  const [status, setStatus] = React.useState<InvoiceStatus>("pending")

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStatus("pending")}
          className="cursor-pointer text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Reset status
        </button>
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-emerald-100 via-teal-50 to-sky-200/80 p-5 dark:from-slate-900 dark:via-teal-950 dark:to-slate-900"
            : ""
        }
      >
        <InvoiceSummary
          invoiceNumber="INV-2026-0892"
          vendorName="Forma Cloud ERP"
          customerName="Acme Logistics Corp."
          issueDate="Dec 12, 2026"
          dueDate="Dec 27, 2026"
          status={status}
          discount={250}
          taxRate={0.08}
          variant={variant}
          items={[
            { id: "1", description: "Enterprise ERP Seat License", sku: "ERP-SEAT-PRO", quantity: 40, unitPrice: 85 },
            { id: "2", description: "Warehouse Barcode Scanner Module", sku: "WMS-SCAN-02", quantity: 6, unitPrice: 190 },
            { id: "3", description: "Onboarding & Data Migration", sku: "SVC-MIGR", quantity: 1, unitPrice: 1200 },
          ]}
          onPrint={() => {}}
          onDownload={() => {}}
          onPay={() => setStatus("paid")}
        />
      </div>
    </div>
  )
}
