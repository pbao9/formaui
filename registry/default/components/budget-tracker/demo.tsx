"use client"

import * as React from "react"
import { BudgetTracker, type BudgetSurfaceVariant } from "./budget-tracker"

export default function BudgetTrackerDemo() {
  const [variant, setVariant] = React.useState<BudgetSurfaceVariant>("solid")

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
            ? "rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950/60"
            : ""
        }
      >
        <BudgetTracker
          costCenter="Engineering & Cloud Infrastructure"
          period="Q4 2026 · Cost Center CC-401"
          allocated={180000}
          spent={114500}
          committed={38200}
          variant={variant}
          categories={[
            { id: "1", name: "Cloud Compute & Storage", allocated: 90000, spent: 64000, committed: 18000 },
            { id: "2", name: "SaaS & Dev Tooling", allocated: 45000, spent: 28500, committed: 12200 },
            { id: "3", name: "Security Audits", allocated: 45000, spent: 22000, committed: 8000 },
          ]}
        />
      </div>
    </div>
  )
}
