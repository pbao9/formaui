"use client"

import * as React from "react"
import { CreditUsageCard, type CreditUsageSurfaceVariant } from "./credit-usage-card"

export default function CreditUsageCardDemo() {
  const [variant, setVariant] = React.useState<CreditUsageSurfaceVariant>("solid")
  const [totalCredits, setTotalCredits] = React.useState(100000)

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex justify-end">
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
        <CreditUsageCard
          title="AI & API Credit Pool"
          period="Oct 1 – Oct 31, 2026 · Production Key"
          totalCredits={totalCredits}
          usedCredits={86400}
          dailyBurnRate={3400}
          variant={variant}
          categories={[
            { id: "1", name: "LLM Completions", used: 51200, colorClass: "bg-primary" },
            { id: "2", name: "Vector Embeddings", used: 22800, colorClass: "bg-sky-500" },
            { id: "3", name: "Image & Audio Generation", used: 12400, colorClass: "bg-amber-500" },
          ]}
          onTopUp={() => setTotalCredits((prev) => prev + 50000)}
          topUpLabel="Add 50,000 credits"
        />
      </div>
    </div>
  )
}
