"use client"

import * as React from "react"
import { cn } from "cn"
import { Briefcase, CalendarClock, Check, ChevronRight } from "lucide-react"

export type DealPipelineSurfaceVariant = "solid" | "glass"

export type PipelineStage = {
  id: string
  label: string
  probability: number
  daysInStage?: number
}

export type DealPipelineBarProps = Omit<React.ComponentProps<"div">, "children"> & {
  dealName: string
  accountName: string
  dealValue: string
  closeDate?: string
  stages: PipelineStage[]
  activeStageId: string
  variant?: DealPipelineSurfaceVariant
  onStageChange?: (stageId: string) => void
}

export function DealPipelineBar({
  dealName,
  accountName,
  dealValue,
  closeDate,
  stages,
  activeStageId,
  variant = "solid",
  onStageChange,
  className,
  ...props
}: DealPipelineBarProps) {
  const isGlass = variant === "glass"
  const activeIdx = Math.max(
    0,
    stages.findIndex((s) => s.id === activeStageId)
  )
  const activeStage = stages[activeIdx]

  return (
    <div
      data-slot="deal-pipeline-bar"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Briefcase className="size-4 shrink-0 text-primary" aria-hidden />
            <h3 className="truncate text-sm font-semibold">{dealName}</h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{accountName}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={cn(
              "rounded-full px-3 py-1 font-semibold tabular-nums",
              isGlass ? "glass glass-soft" : "bg-secondary text-secondary-foreground"
            )}
          >
            {dealValue}
          </span>
          {activeStage && (
            <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 font-medium text-emerald-700 tabular-nums dark:text-emerald-300">
              {activeStage.probability}% prob
            </span>
          )}
          {closeDate && (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <CalendarClock className="size-3.5" aria-hidden />
              {closeDate}
            </span>
          )}
        </div>
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-5">
        {stages.map((stage, idx) => {
          const isCompleted = idx < activeIdx
          const isCurrent = idx === activeIdx
          return (
            <li key={stage.id}>
              <button
                type="button"
                onClick={() => onStageChange?.(stage.id)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-xl px-3 py-2.5 text-left text-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isCurrent
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : isCompleted
                      ? isGlass
                        ? "glass glass-soft bg-emerald-500/15 text-foreground"
                        : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                      : isGlass
                        ? "glass glass-soft glass-hover text-muted-foreground"
                        : "border border-border/70 bg-muted/40 text-muted-foreground hover:bg-muted"
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{stage.label}</p>
                  <p
                    className={cn(
                      "text-[10px] tabular-nums",
                      isCurrent ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}
                  >
                    {stage.probability}%
                    {stage.daysInStage !== undefined ? ` · ${stage.daysInStage}d` : ""}
                  </p>
                </div>
                {isCompleted ? (
                  <Check className="size-3.5 shrink-0" aria-hidden />
                ) : (
                  <ChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden />
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
