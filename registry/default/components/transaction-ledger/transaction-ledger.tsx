"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowDownLeft, ArrowUpRight, Receipt, ScrollText } from "lucide-react"

export type TransactionSurfaceVariant = "solid" | "glass"
export type TransactionType = "credit" | "debit"
export type TransactionStatus = "settled" | "pending" | "failed"
export type TransactionFilter = "all" | "credit" | "debit"

export type TransactionItem = {
  id: string
  description: string
  counterparty?: string
  type: TransactionType
  status: TransactionStatus
  amount: number
  timestamp: string
  reference?: string
  receiptAvailable?: boolean
}

export type TransactionLedgerProps = Omit<React.ComponentProps<"div">, "children"> & {
  title?: string
  subtitle?: string
  transactions: TransactionItem[]
  currency?: string
  locale?: string
  defaultFilter?: TransactionFilter
  variant?: TransactionSurfaceVariant
  onReceiptClick?: (transaction: TransactionItem) => void
}

const statusConfig: Record<TransactionStatus, { label: string; cls: string }> = {
  settled: { label: "Settled", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  pending: { label: "Pending", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  failed: { label: "Failed", cls: "bg-red-500/12 text-red-700 dark:text-red-300" },
}

const filterLabels: Record<TransactionFilter, string> = {
  all: "All",
  credit: "Credits",
  debit: "Debits",
}

export function TransactionLedger({
  title = "Transaction ledger",
  subtitle,
  transactions,
  currency = "USD",
  locale = "en-US",
  defaultFilter = "all",
  variant = "solid",
  onReceiptClick,
  className,
  ...props
}: TransactionLedgerProps) {
  const isGlass = variant === "glass"
  const [filter, setFilter] = React.useState<TransactionFilter>(defaultFilter)

  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency }),
    [locale, currency]
  )

  const filtered = React.useMemo(() => {
    if (filter === "all") return transactions
    return transactions.filter((tx) => tx.type === filter)
  }, [transactions, filter])

  const totals = React.useMemo(() => {
    let credits = 0
    let debits = 0
    for (const tx of transactions) {
      if (tx.status === "failed") continue
      if (tx.type === "credit") credits += tx.amount
      else debits += tx.amount
    }
    return { credits, debits, net: credits - debits }
  }, [transactions])

  return (
    <div
      data-slot="transaction-ledger"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ScrollText className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{title}</h3>
          </div>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>

        <div
          role="radiogroup"
          aria-label="Filter transactions by type"
          className={cn(
            "inline-flex rounded-full p-0.5 text-xs",
            isGlass ? "glass glass-soft" : "border bg-background"
          )}
        >
          {(["all", "credit", "debit"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={filter === option}
              onClick={() => setFilter(option)}
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                filter === option
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {filterLabels[option]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Credits", value: `+${fmt.format(totals.credits)}`, cls: "text-emerald-700 dark:text-emerald-300" },
          { label: "Debits", value: `-${fmt.format(totals.debits)}`, cls: "text-foreground" },
          {
            label: "Net flow",
            value: `${totals.net >= 0 ? "+" : "-"}${fmt.format(Math.abs(totals.net))}`,
            cls: totals.net >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-red-600 dark:text-red-300",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={cn("rounded-xl p-3", isGlass ? "glass glass-soft" : "bg-muted/50")}
          >
            <p className="text-[11px] text-muted-foreground">{stat.label}</p>
            <p className={cn("mt-0.5 text-sm font-semibold tabular-nums", stat.cls)}>{stat.value}</p>
          </div>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div
          className={cn(
            "mt-4 rounded-xl p-6 text-center text-xs text-muted-foreground",
            isGlass ? "glass glass-soft" : "bg-muted/40"
          )}
        >
          No transactions match this filter.
        </div>
      ) : (
        <div className="mt-4 divide-y divide-border/60 border-t border-border/60">
          {filtered.map((tx) => {
            const isCredit = tx.type === "credit"
            const badge = statusConfig[tx.status]
            const canDownloadReceipt = Boolean(onReceiptClick) && tx.receiptAvailable !== false

            return (
              <div key={tx.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className={cn(
                      "inline-flex size-8 shrink-0 items-center justify-center rounded-full",
                      isCredit
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                        : isGlass
                          ? "glass glass-soft text-muted-foreground"
                          : "bg-muted text-muted-foreground"
                    )}
                    aria-hidden
                  >
                    {isCredit ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-xs font-semibold">{tx.description}</p>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", badge.cls)}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {[tx.counterparty, tx.timestamp, tx.reference].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "text-xs font-semibold tabular-nums",
                      tx.status === "failed"
                        ? "text-muted-foreground line-through"
                        : isCredit
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-foreground"
                    )}
                  >
                    {isCredit ? "+" : "-"}
                    {fmt.format(tx.amount)}
                  </span>

                  {canDownloadReceipt && (
                    <button
                      type="button"
                      onClick={() => onReceiptClick?.(tx)}
                      aria-label={`View receipt for ${tx.description}`}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
                      )}
                    >
                      <Receipt className="size-3" aria-hidden />
                      <span>Receipt</span>
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
