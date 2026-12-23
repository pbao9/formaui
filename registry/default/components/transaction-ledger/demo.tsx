"use client"

import * as React from "react"
import {
  TransactionLedger,
  type TransactionItem,
  type TransactionSurfaceVariant,
} from "./transaction-ledger"

const sampleTransactions: TransactionItem[] = [
  {
    id: "tx-1",
    description: "Enterprise Plan Settlement",
    counterparty: "Acme Corp",
    type: "credit",
    status: "settled",
    amount: 4800,
    timestamp: "Oct 18, 2026 · 14:22",
    reference: "INV-2041",
  },
  {
    id: "tx-2",
    description: "GPU Inference Cluster Usage",
    counterparty: "CloudCore Compute",
    type: "debit",
    status: "settled",
    amount: 1240.5,
    timestamp: "Oct 17, 2026 · 09:05",
    reference: "CH-9812",
  },
  {
    id: "tx-3",
    description: "Annual Seat Expansion",
    counterparty: "Northstar Labs",
    type: "credit",
    status: "pending",
    amount: 1650,
    timestamp: "Oct 16, 2026 · 18:40",
    reference: "ACH-4402",
  },
  {
    id: "tx-4",
    description: "Automated Card Rebill",
    counterparty: "Vercel Pro",
    type: "debit",
    status: "failed",
    amount: 320,
    timestamp: "Oct 15, 2026 · 06:11",
    reference: "CH-9744",
    receiptAvailable: false,
  },
]

export default function TransactionLedgerDemo() {
  const [variant, setVariant] = React.useState<TransactionSurfaceVariant>("solid")
  const [lastReceipt, setLastReceipt] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {lastReceipt ? `Downloaded receipt for ${lastReceipt}` : ""}
        </span>
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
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
            ? "rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950/60"
            : ""
        }
      >
        <TransactionLedger
          title="Operating Ledger"
          subtitle="October 2026 · Primary USD Settlement Account"
          transactions={sampleTransactions}
          variant={variant}
          onReceiptClick={(tx) => setLastReceipt(tx.reference ?? tx.description)}
        />
      </div>
    </div>
  )
}
