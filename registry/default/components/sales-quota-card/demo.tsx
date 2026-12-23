"use client"

import * as React from "react"
import { SalesQuotaCard, type SalesQuotaSurfaceVariant } from "./sales-quota-card"

export default function SalesQuotaCardDemo() {
  const [variant, setVariant] = React.useState<SalesQuotaSurfaceVariant>("solid")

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
            ? "rounded-3xl bg-gradient-to-br from-sky-200/80 via-emerald-100 to-teal-100 p-5 dark:from-slate-900 dark:via-sky-950 dark:to-slate-900"
            : ""
        }
      >
        <SalesQuotaCard
          title="APAC Enterprise Sales Quota"
          period="Q4 2026 · 8 days remaining"
          quota={500000}
          closedWon={372000}
          weightedPipeline={148000}
          variant={variant}
          reps={[
            { id: "1", name: "Bui Thanh Dat", closed: 142000, quota: 130000 },
            { id: "2", name: "Nguyen Ngoc Han", closed: 128000, quota: 140000 },
            { id: "3", name: "Ly Minh Khoa", closed: 102000, quota: 120000 },
          ]}
        />
      </div>
    </div>
  )
}
