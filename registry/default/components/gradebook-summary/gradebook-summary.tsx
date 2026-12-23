"use client"

import * as React from "react"
import { cn } from "cn"
import { BookCheck, CheckCircle2, XCircle } from "lucide-react"

export type GradebookSurfaceVariant = "solid" | "glass"

export type GradeCategory = {
  id: string
  name: string
  weight: number
  score: number
  maxScore: number
}

export type GradebookSummaryProps = Omit<React.ComponentProps<"div">, "children"> & {
  studentName: string
  courseName: string
  term: string
  passingThreshold?: number
  categories: GradeCategory[]
  variant?: GradebookSurfaceVariant
}

function letterGrade(pct: number) {
  if (pct >= 93) return "A"
  if (pct >= 90) return "A-"
  if (pct >= 87) return "B+"
  if (pct >= 83) return "B"
  if (pct >= 80) return "B-"
  if (pct >= 75) return "C+"
  if (pct >= 70) return "C"
  return "F"
}

export function GradebookSummary({
  studentName,
  courseName,
  term,
  passingThreshold = 70,
  categories,
  variant = "solid",
  className,
  ...props
}: GradebookSummaryProps) {
  const isGlass = variant === "glass"
  const totalWeight = categories.reduce((sum, c) => sum + c.weight, 0)
  const weightedPct =
    totalWeight > 0
      ? categories.reduce((sum, c) => sum + (c.score / Math.max(1, c.maxScore)) * c.weight, 0) /
        (totalWeight / 100)
      : 0

  const rounded = Math.round(weightedPct * 10) / 10
  const passed = rounded >= passingThreshold

  return (
    <div
      data-slot="gradebook-summary"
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
            <BookCheck className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{courseName}</h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {studentName} · {term}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              passed
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                : "bg-red-500/15 text-red-700 dark:text-red-300"
            )}
          >
            {passed ? <CheckCircle2 className="size-3" aria-hidden /> : <XCircle className="size-3" aria-hidden />}
            {passed ? "Passing" : "Below threshold"}
          </span>
          <span
            className={cn(
              "rounded-xl px-2.5 py-1 text-sm font-bold tabular-nums",
              isGlass ? "glass glass-soft" : "bg-primary/12 text-primary"
            )}
          >
            {letterGrade(rounded)} · {rounded}%
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {categories.map((cat) => {
          const pct = Math.min(100, Math.round((cat.score / Math.max(1, cat.maxScore)) * 100))
          return (
            <div key={cat.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">
                  {cat.name}{" "}
                  <span className="font-normal text-muted-foreground">({cat.weight}%)</span>
                </span>
                <span className="tabular-nums text-muted-foreground">
                  <strong className="text-foreground">{cat.score}</strong> / {cat.maxScore} ({pct}%)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-4 text-[11px] text-muted-foreground">
        Minimum passing grade: <strong className="text-foreground">{passingThreshold}%</strong>
      </p>
    </div>
  )
}
