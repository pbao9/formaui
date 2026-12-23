"use client"

import * as React from "react"
import { cn } from "cn"
import { Award, CheckCircle2, Star } from "lucide-react"

export type PerformanceReviewSurfaceVariant = "solid" | "glass"

export type CompetencyRating = {
  id: string
  name: string
  selfRating: number
  managerRating: number
  weight?: number
}

export type PerformanceReviewCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  employeeName: string
  role: string
  cycle: string
  calibrationLabel?: string
  overallScore: number
  maxScore?: number
  competencies: CompetencyRating[]
  summary?: string
  variant?: PerformanceReviewSurfaceVariant
}

export function PerformanceReviewCard({
  employeeName,
  role,
  cycle,
  calibrationLabel = "Exceeds Expectations",
  overallScore,
  maxScore = 5,
  competencies,
  summary,
  variant = "solid",
  className,
  ...props
}: PerformanceReviewCardProps) {
  const isGlass = variant === "glass"

  return (
    <div
      data-slot="performance-review-card"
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
            <Award className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{employeeName}</h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {role} · {cycle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="size-3" aria-hidden />
            {calibrationLabel}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
              isGlass ? "glass glass-soft" : "bg-secondary text-secondary-foreground"
            )}
          >
            <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
            {overallScore.toFixed(1)}/{maxScore}
          </span>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-end gap-4 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-sky-500" aria-hidden />
            Self
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" aria-hidden />
            Manager
          </span>
        </div>

        {competencies.map((comp) => {
          const selfPct = Math.min(100, Math.round((comp.selfRating / maxScore) * 100))
          const mgrPct = Math.min(100, Math.round((comp.managerRating / maxScore) * 100))
          return (
            <div key={comp.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">
                  {comp.name}
                  {comp.weight !== undefined && (
                    <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">
                      ({comp.weight}%)
                    </span>
                  )}
                </span>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {comp.selfRating.toFixed(1)} vs <strong className="text-foreground">{comp.managerRating.toFixed(1)}</strong>
                </span>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-sky-500/80" style={{ width: `${selfPct}%` }} />
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${mgrPct}%` }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {summary && (
        <p
          className={cn(
            "mt-4 rounded-xl p-3 text-xs leading-5 text-muted-foreground",
            isGlass ? "glass glass-soft" : "bg-muted/50"
          )}
        >
          {summary}
        </p>
      )}
    </div>
  )
}
