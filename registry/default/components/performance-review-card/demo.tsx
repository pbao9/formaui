"use client"

import * as React from "react"
import {
  PerformanceReviewCard,
  type PerformanceReviewSurfaceVariant,
} from "./performance-review-card"

export default function PerformanceReviewCardDemo() {
  const [variant, setVariant] = React.useState<PerformanceReviewSurfaceVariant>("solid")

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
            ? "rounded-3xl bg-gradient-to-br from-amber-100 via-rose-100 to-indigo-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900"
            : ""
        }
      >
        <PerformanceReviewCard
          employeeName="Truong Duc Anh"
          role="Lead Platform Engineer"
          cycle="H2 2026 Review"
          overallScore={4.6}
          variant={variant}
          competencies={[
            { id: "1", name: "Technical Execution", selfRating: 4.5, managerRating: 4.8, weight: 40 },
            { id: "2", name: "Cross-Team Collaboration", selfRating: 4.2, managerRating: 4.5, weight: 30 },
            { id: "3", name: "Mentorship & Ownership", selfRating: 4.4, managerRating: 4.5, weight: 30 },
          ]}
          summary="Led zero-downtime ERP database migration and mentored three mid-level engineers through Q4 release."
        />
      </div>
    </div>
  )
}
