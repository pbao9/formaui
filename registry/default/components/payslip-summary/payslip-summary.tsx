"use client"

import * as React from "react"
import { cn } from "cn"
import { Download, Eye, EyeOff, Wallet } from "lucide-react"

export type PayslipSurfaceVariant = "solid" | "glass"

export type PayslipLine = {
  id: string
  label: string
  amount: number
}

export type PayslipSummaryProps = Omit<React.ComponentProps<"div">, "children"> & {
  employeeName: string
  employeeId: string
  payPeriod: string
  payDate: string
  currency?: string
  locale?: string
  earnings: PayslipLine[]
  deductions: PayslipLine[]
  variant?: PayslipSurfaceVariant
  onDownload?: () => void
}

export function PayslipSummary({
  employeeName,
  employeeId,
  payPeriod,
  payDate,
  currency = "USD",
  locale = "en-US",
  earnings,
  deductions,
  variant = "solid",
  onDownload,
  className,
  ...props
}: PayslipSummaryProps) {
  const [hidden, setHidden] = React.useState(false)
  const isGlass = variant === "glass"
  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency }),
    [locale, currency]
  )

  const gross = earnings.reduce((s, i) => s + i.amount, 0)
  const totalDeductions = deductions.reduce((s, i) => s + i.amount, 0)
  const net = gross - totalDeductions
  const display = (value: number) => (hidden ? "••••••" : fmt.format(value))

  return (
    <div
      data-slot="payslip-summary"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Wallet className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{employeeName}</h3>
            <span className="font-mono text-[11px] text-muted-foreground">{employeeId}</span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {payPeriod} · Paid {payDate}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHidden((h) => !h)}
            aria-label={hidden ? "Show salary figures" : "Hide salary figures"}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
            )}
          >
            {hidden ? <Eye className="size-3.5" aria-hidden /> : <EyeOff className="size-3.5" aria-hidden />}
            {hidden ? "Reveal" : "Mask"}
          </button>
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Download className="size-3.5" aria-hidden />
              PDF
            </button>
          )}
        </div>
      </div>

      <div
        className={cn(
          "mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4",
          isGlass ? "glass glass-soft" : "bg-primary/8"
        )}
      >
        <div>
          <p className="text-xs text-muted-foreground">Net Take-Home Pay</p>
          <p className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums">{display(net)}</p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>Gross: <span className="font-medium text-foreground tabular-nums">{display(gross)}</span></p>
          <p>Deductions: <span className="font-medium text-red-600 tabular-nums dark:text-red-300">-{display(totalDeductions)}</span></p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Earnings</p>
          <ul className="space-y-1.5 text-xs">
            {earnings.map((line) => (
              <li key={line.id} className="flex justify-between gap-2">
                <span className="text-muted-foreground">{line.label}</span>
                <span className="font-medium tabular-nums">{display(line.amount)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Taxes & Deductions
          </p>
          <ul className="space-y-1.5 text-xs">
            {deductions.map((line) => (
              <li key={line.id} className="flex justify-between gap-2">
                <span className="text-muted-foreground">{line.label}</span>
                <span className="font-medium text-red-600 tabular-nums dark:text-red-300">
                  -{display(line.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
