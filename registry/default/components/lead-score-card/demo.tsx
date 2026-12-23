"use client"

import * as React from "react"
import { LeadScoreCard, type LeadScoreSurfaceVariant } from "./lead-score-card"

export default function LeadScoreCardDemo() {
  const [variant, setVariant] = React.useState<LeadScoreSurfaceVariant>("solid")
  const [converted, setConverted] = React.useState(false)

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex items-center justify-between">
        {converted ? (
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            Converted to opportunity OPP-904
          </span>
        ) : (
          <span />
        )}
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
            ? "rounded-3xl bg-gradient-to-br from-rose-100 via-amber-50 to-sky-200/80 p-5 dark:from-slate-900 dark:via-rose-950/60 dark:to-slate-900"
            : ""
        }
      >
        <LeadScoreCard
          name="Pham Gia Huy"
          role="VP of Operations"
          company="Mekong Distribution JSC"
          email="huy.pham@mekongdist.vn"
          score={86}
          variant={variant}
          signals={[
            { id: "1", label: "Visited Enterprise Pricing 3x", points: 25, category: "intent" },
            { id: "2", label: "500+ employee ICP match", points: 35, category: "fit" },
            { id: "3", label: "Downloaded ERP ROI whitepaper", points: 26, category: "engagement" },
          ]}
          onCall={() => {}}
          onEmail={() => {}}
          onConvert={() => setConverted(true)}
        />
      </div>
    </div>
  )
}
