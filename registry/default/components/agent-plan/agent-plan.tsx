"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  ListChecks,
  LoaderCircle,
  RotateCcw,
} from "lucide-react"
import { Collapsible } from "radix-ui"

export type AgentPlanVariant = "solid" | "glass"
export type AgentPlanStepStatus = "pending" | "running" | "done" | "failed"

export type AgentPlanStep = {
  id: string
  title: string
  description?: string
  status: AgentPlanStepStatus
  durationMs?: number
  detail?: string
  substeps?: string[]
}

export type AgentPlanProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: AgentPlanVariant
  title?: string
  subtitle?: string
  steps: AgentPlanStep[]
  totalDurationMs?: number
  defaultExpandedIds?: string[]
  onRetryStep?: (stepId: string) => void
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`
  const seconds = ms / 1000
  if (seconds < 60) return `${seconds.toFixed(seconds >= 10 ? 0 : 1)}s`
  const minutes = Math.floor(seconds / 60)
  const rem = Math.round(seconds % 60)
  return `${minutes}m ${rem}s`
}

const statusConfig: Record<
  AgentPlanStepStatus,
  { label: string; iconBg: string; badgeCls: string; icon: React.ReactNode }
> = {
  pending: {
    label: "Pending",
    iconBg: "bg-foreground/8 text-muted-foreground",
    badgeCls: "bg-foreground/8 text-muted-foreground",
    icon: <Clock className="size-3" />,
  },
  running: {
    label: "Running",
    iconBg: "bg-sky-500/16 text-sky-700 dark:text-sky-300",
    badgeCls: "bg-sky-500/16 text-sky-700 dark:text-sky-300",
    icon: <LoaderCircle className="size-3 animate-spin" />,
  },
  done: {
    label: "Done",
    iconBg: "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300",
    badgeCls: "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300",
    icon: <Check className="size-3" />,
  },
  failed: {
    label: "Failed",
    iconBg: "bg-red-500/16 text-red-700 dark:text-red-300",
    badgeCls: "bg-red-500/16 text-red-700 dark:text-red-300",
    icon: <CircleAlert className="size-3" />,
  },
}

export function AgentPlan({
  variant = "solid",
  title = "Execution Plan",
  subtitle,
  steps,
  totalDurationMs,
  defaultExpandedIds,
  onRetryStep,
  className,
  ...props
}: AgentPlanProps) {
  const isGlass = variant === "glass"
  const doneCount = steps.filter((step) => step.status === "done").length
  const failedCount = steps.filter((step) => step.status === "failed").length
  const runningStep = steps.find((step) => step.status === "running")
  const totalCount = steps.length
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

  const computedDuration =
    totalDurationMs ??
    steps.reduce((acc, step) => acc + (step.durationMs ?? 0), 0)

  const overallState =
    failedCount > 0
      ? "failed"
      : runningStep
        ? "running"
        : totalCount > 0 && doneCount === totalCount
          ? "done"
          : "pending"

  const defaultOpenSet = React.useMemo(
    () => new Set(defaultExpandedIds ?? []),
    [defaultExpandedIds]
  )

  return (
    <div
      data-slot="agent-plan"
      data-variant={variant}
      className={cn(
        "w-full overflow-hidden rounded-2xl text-foreground",
        isGlass ? "glass glass-soft" : "border bg-card",
        className
      )}
      {...props}
    >
      <div className="space-y-3 px-4 py-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <span
              aria-hidden
              className={cn(
                "mt-0.5 grid size-7 shrink-0 place-items-center rounded-xl",
                overallState === "done" && "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300",
                overallState === "running" && "bg-sky-500/16 text-sky-700 dark:text-sky-300",
                overallState === "failed" && "bg-red-500/16 text-red-700 dark:text-red-300",
                overallState === "pending" && "bg-foreground/8 text-foreground/80"
              )}
            >
              {overallState === "running" ? (
                <LoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <ListChecks className="size-3.5" />
              )}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold leading-tight">{title}</div>
              {subtitle && (
                <div className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {computedDuration > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-foreground/7 px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                <Clock className="size-2.5" aria-hidden />
                {formatDuration(computedDuration)}
              </span>
            )}
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
                statusConfig[overallState].badgeCls
              )}
            >
              {doneCount}/{totalCount}
            </span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Plan progress"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-300 ease-out",
              overallState === "failed"
                ? "bg-red-500"
                : overallState === "done"
                  ? "bg-emerald-500"
                  : "bg-primary"
            )}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <ol
        className={cn(
          "divide-y border-t",
          isGlass
            ? "divide-foreground/10 border-foreground/10"
            : "divide-border border-border"
        )}
      >
        {steps.map((step, index) => {
          const meta = statusConfig[step.status]
          const hasDetails = Boolean(
            step.detail || (step.substeps && step.substeps.length > 0)
          )

          return (
            <li key={step.id} data-status={step.status}>
              <Collapsible.Root
                defaultOpen={
                  defaultOpenSet.has(step.id) ||
                  step.status === "failed" ||
                  (step.status === "running" && hasDetails)
                }
              >
                <div className="flex items-center gap-2.5 px-4 py-2.5">
                  <Collapsible.Trigger
                    disabled={!hasDetails}
                    className={cn(
                      "group/step flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 text-left disabled:cursor-default",
                      hasDetails && "cursor-pointer",
                      focusClass
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full",
                        meta.iconBg
                      )}
                    >
                      {meta.icon}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono tabular-nums text-muted-foreground">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={cn(
                            "truncate text-xs font-medium",
                            step.status === "pending" && "text-muted-foreground"
                          )}
                        >
                          {step.title}
                        </span>
                      </div>
                      {step.description && (
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {step.description}
                        </p>
                      )}
                    </div>

                    {step.durationMs !== undefined && (
                      <span className="hidden shrink-0 rounded-md bg-foreground/6 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground sm:inline">
                        {formatDuration(step.durationMs)}
                      </span>
                    )}

                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                        meta.badgeCls
                      )}
                    >
                      {meta.label}
                    </span>

                    {hasDetails && (
                      <ChevronDown
                        aria-hidden
                        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/step:rotate-180"
                      />
                    )}
                  </Collapsible.Trigger>

                  {step.status === "failed" && onRetryStep && (
                    <button
                      type="button"
                      onClick={() => onRetryStep(step.id)}
                      className={cn(
                        "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-medium",
                        isGlass
                          ? "glass glass-soft glass-hover"
                          : "border bg-background hover:bg-muted",
                        focusClass
                      )}
                    >
                      <RotateCcw className="size-3" aria-hidden />
                      Retry
                    </button>
                  )}
                </div>

                {hasDetails && (
                  <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
                    <div
                      className={cn(
                        "mx-4 mb-3 ml-11 space-y-2 rounded-xl p-3 text-xs",
                        isGlass ? "bg-foreground/6" : "bg-muted/60"
                      )}
                    >
                      {step.detail && (
                        <p className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-muted-foreground">
                          {step.detail}
                        </p>
                      )}
                      {step.substeps && step.substeps.length > 0 && (
                        <ul className="space-y-1 text-[11px] text-muted-foreground">
                          {step.substeps.map((item, subIndex) => (
                            <li key={subIndex} className="flex items-start gap-2">
                              <span
                                aria-hidden
                                className="mt-1.5 size-1 shrink-0 rounded-full bg-foreground/40"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Collapsible.Content>
                )}
              </Collapsible.Root>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
