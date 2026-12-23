"use client"

import * as React from "react"
import { GradebookSummary, type GradebookSurfaceVariant } from "./gradebook-summary"

export default function GradebookSummaryDemo() {
  const [variant, setVariant] = React.useState<GradebookSurfaceVariant>("solid")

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
            ? "rounded-3xl bg-gradient-to-br from-emerald-100 via-sky-100 to-violet-100 p-5 dark:from-slate-900 dark:via-emerald-950/60 dark:to-slate-900"
            : ""
        }
      >
        <GradebookSummary
          studentName="Le Phuong Anh"
          courseName="Enterprise Systems & CRM Strategy"
          term="Fall Cohort 2026"
          passingThreshold={75}
          variant={variant}
          categories={[
            { id: "1", name: "Weekly Quizzes", weight: 20, score: 185, maxScore: 200 },
            { id: "2", name: "Lab Assignments", weight: 30, score: 278, maxScore: 300 },
            { id: "3", name: "Midterm Case Study", weight: 20, score: 88, maxScore: 100 },
            { id: "4", name: "Final Capstone", weight: 30, score: 94, maxScore: 100 },
          ]}
        />
      </div>
    </div>
  )
}
