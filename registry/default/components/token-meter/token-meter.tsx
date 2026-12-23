"use client"

import * as React from "react"
import { cn } from "cn"
import { AlertTriangle, Coins, Gauge } from "lucide-react"

export type TokenMeterVariant = "solid" | "glass"

export type TokenSegment = {
  id: string
  label: string
  tokens: number
  colorClass?: string
}

export type TokenMeterProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: TokenMeterVariant
  label?: string
  maxTokens: number
  systemTokens?: number
  historyTokens?: number
  outputTokens?: number
  segments?: TokenSegment[]
  warningThreshold?: number
  dangerThreshold?: number
  estimatedCostUsd?: number
  compact?: boolean
}

function formatTokens(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(value >= 100_000 ? 0 : 1)}K`
  }
  return `${Math.round(value)}`
}

function formatUsd(amount: number) {
  if (amount <= 0) return "$0.00"
  if (amount < 0.001) return "<$0.001"
  if (amount < 0.1) return `$${amount.toFixed(4)}`
  return `$${amount.toFixed(2)}`
}

const defaultColors = [
  "bg-violet-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-500",
]

export function TokenMeter({
  variant = "solid",
  label = "Context Window",
  maxTokens,
  systemTokens = 0,
  historyTokens = 0,
  outputTokens = 0,
  segments: providedSegments,
  warningThreshold = 75,
  dangerThreshold = 90,
  estimatedCostUsd,
  compact = false,
  className,
  ...props
}: TokenMeterProps) {
  const isGlass = variant === "glass"

  const resolvedSegments = React.useMemo<TokenSegment[]>(() => {
    if (providedSegments && providedSegments.length > 0) {
      return providedSegments
    }
    return [
      { id: "system", label: "System", tokens: systemTokens, colorClass: "bg-violet-500" },
      { id: "history", label: "History", tokens: historyTokens, colorClass: "bg-sky-500" },
      { id: "output", label: "Output", tokens: outputTokens, colorClass: "bg-emerald-500" },
    ]
  }, [providedSegments, systemTokens, historyTokens, outputTokens])

  const totalUsed = resolvedSegments.reduce((sum, seg) => sum + Math.max(0, seg.tokens), 0)
  const rawPct = maxTokens > 0 ? (totalUsed / maxTokens) * 100 : 0
  const clampedPct = Math.min(100, Math.max(0, rawPct))
  const displayPct = Math.round(rawPct)

  const level =
    rawPct >= dangerThreshold
      ? "danger"
      : rawPct >= warningThreshold
        ? "warning"
        : "normal"

  const badgeCls =
    level === "danger"
      ? "bg-red-500/16 text-red-700 dark:text-red-300"
      : level === "warning"
        ? "bg-amber-500/18 text-amber-800 dark:text-amber-300"
        : "bg-foreground/8 text-foreground/85"

  return (
    <div
      data-slot="token-meter"
      data-variant={variant}
      data-level={level}
      className={cn(
        "w-full rounded-2xl text-foreground",
        compact ? "space-y-2 px-3.5 py-2.5" : "space-y-3 p-4",
        isGlass ? "glass glass-soft" : "border bg-card",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-lg",
              level === "danger"
                ? "bg-red-500/16 text-red-700 dark:text-red-300"
                : level === "warning"
                  ? "bg-amber-500/18 text-amber-800 dark:text-amber-300"
                  : "bg-foreground/8 text-foreground/80"
            )}
          >
            {level === "normal" ? (
              <Gauge className="size-3.5" />
            ) : (
              <AlertTriangle className="size-3.5" />
            )}
          </span>
          <span className="text-xs font-semibold">{label}</span>
        </div>

        <div className="flex items-center gap-2 text-xs tabular-nums">
          <span className="font-mono text-[11px] text-muted-foreground">
            {formatTokens(totalUsed)} / {formatTokens(maxTokens)}
          </span>
          <span className={cn("rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold", badgeCls)}>
            {displayPct}%
          </span>
        </div>
      </div>

      <div
        role="meter"
        aria-label={label}
        aria-valuenow={totalUsed}
        aria-valuemin={0}
        aria-valuemax={maxTokens}
        aria-valuetext={`${formatTokens(totalUsed)} of ${formatTokens(maxTokens)} tokens (${displayPct}%)`}
        className="flex h-2.5 w-full overflow-hidden rounded-full bg-foreground/10"
      >
        {resolvedSegments.map((segment, index) => {
          const widthPct =
            maxTokens > 0
              ? Math.min(100, (Math.max(0, segment.tokens) / maxTokens) * 100)
              : 0
          if (widthPct <= 0) return null
          return (
            <div
              key={segment.id}
              title={`${segment.label}: ${formatTokens(segment.tokens)} tokens`}
              className={cn(
                "h-full transition-[width] duration-300 ease-out first:rounded-l-full last:rounded-r-full",
                segment.colorClass ?? defaultColors[index % defaultColors.length]
              )}
              style={{ width: `${Math.min(widthPct, clampedPct)}%` }}
            />
          )
        })}
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-3">
            {resolvedSegments.map((segment, index) => (
              <div key={segment.id} className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full",
                    segment.colorClass ?? defaultColors[index % defaultColors.length]
                  )}
                />
                <span className="text-muted-foreground">{segment.label}</span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {formatTokens(segment.tokens)}
                </span>
              </div>
            ))}
          </div>

          {estimatedCostUsd !== undefined && (
            <div className="inline-flex items-center gap-1 rounded-full bg-foreground/7 px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
              <Coins className="size-3" aria-hidden />
              <span>Est. {formatUsd(estimatedCostUsd)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
