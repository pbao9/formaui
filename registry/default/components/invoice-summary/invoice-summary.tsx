"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckCircle2, CreditCard, Download, FileText, Printer } from "lucide-react"

export type InvoiceSurfaceVariant = "solid" | "glass"
export type InvoiceStatus = "paid" | "pending" | "overdue" | "draft"

export type InvoiceLineItem = {
  id: string
  description: string
  sku?: string
  quantity: number
  unitPrice: number
}

export type InvoiceSummaryProps = Omit<React.ComponentProps<"div">, "children"> & {
  invoiceNumber: string
  vendorName: string
  customerName: string
  issueDate: string
  dueDate: string
  status: InvoiceStatus
  currency?: string
  locale?: string
  taxRate?: number
  discount?: number
  items: InvoiceLineItem[]
  variant?: InvoiceSurfaceVariant
  onDownload?: () => void
  onPrint?: () => void
  onPay?: () => void
}

const statusStyles: Record<InvoiceStatus, { label: string; cls: string }> = {
  paid: { label: "Paid", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  pending: { label: "Pending", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  overdue: { label: "Overdue", cls: "bg-red-500/12 text-red-700 dark:text-red-300" },
  draft: { label: "Draft", cls: "bg-muted text-muted-foreground" },
}

export function InvoiceSummary({
  invoiceNumber,
  vendorName,
  customerName,
  issueDate,
  dueDate,
  status,
  currency = "USD",
  locale = "en-US",
  taxRate = 0.1,
  discount = 0,
  items,
  variant = "solid",
  onDownload,
  onPrint,
  onPay,
  className,
  ...props
}: InvoiceSummaryProps) {
  const isGlass = variant === "glass"
  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency }),
    [locale, currency]
  )

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const taxable = Math.max(0, subtotal - discount)
  const tax = taxable * taxRate
  const total = taxable + tax
  const badge = statusStyles[status]

  return (
    <div
      data-slot="invoice-summary"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-primary" aria-hidden />
            <span className="font-mono text-sm font-semibold">{invoiceNumber}</span>
            <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", badge.cls)}>
              {badge.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {vendorName} → <span className="font-medium text-foreground">{customerName}</span>
          </p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>Issued: {issueDate}</p>
          <p className="font-medium text-foreground">Due: {dueDate}</p>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/60 text-muted-foreground">
              <th className="pb-2 font-medium">Item</th>
              <th className="pb-2 text-right font-medium">Qty</th>
              <th className="pb-2 text-right font-medium">Unit</th>
              <th className="pb-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="py-2.5 pr-3">
                  <p className="font-medium text-foreground">{item.description}</p>
                  {item.sku && <p className="font-mono text-[11px] text-muted-foreground">{item.sku}</p>}
                </td>
                <td className="py-2.5 text-right tabular-nums text-muted-foreground">{item.quantity}</td>
                <td className="py-2.5 text-right tabular-nums text-muted-foreground">
                  {fmt.format(item.unitPrice)}
                </td>
                <td className="py-2.5 text-right font-medium tabular-nums">
                  {fmt.format(item.quantity * item.unitPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        className={cn(
          "mt-4 space-y-1.5 rounded-xl p-3.5 text-xs",
          isGlass ? "glass glass-soft" : "bg-muted/50"
        )}
      >
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span className="tabular-nums">{fmt.format(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
            <span>Discount</span>
            <span className="tabular-nums">-{fmt.format(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-muted-foreground">
          <span>Tax ({Math.round(taxRate * 100)}%)</span>
          <span className="tabular-nums">{fmt.format(tax)}</span>
        </div>
        <div className="flex justify-between border-t border-border/60 pt-2 text-sm font-semibold">
          <span>Total Due</span>
          <span className="tabular-nums">{fmt.format(total)}</span>
        </div>
      </div>

      {(onDownload || onPrint || onPay) && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          {onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Printer className="size-3.5" aria-hidden />
              Print
            </button>
          )}
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Download className="size-3.5" aria-hidden />
              PDF
            </button>
          )}
          {onPay && status !== "paid" && (
            <button
              type="button"
              onClick={onPay}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <CreditCard className="size-3.5" aria-hidden />
              Record payment
            </button>
          )}
          {status === "paid" && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" aria-hidden />
              Settled
            </span>
          )}
        </div>
      )}
    </div>
  )
}
