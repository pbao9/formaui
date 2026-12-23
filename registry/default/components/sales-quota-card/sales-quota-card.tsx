"use client"

import * as React from "react"
import { cn } from "cn"
import { Award, Target, TrendingUp } from "lucide-react"

export type SalesQuotaSurfaceVariant = "solid" | "glass"

export type QuotaRep = {
  id: string
  name: string
  closed: number
  quota: number
}

export type SalesQuotaCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  title: string
  period: string
  quota: number
  closedWon: number
  weightedPipeline?: number
  currency?: string
  locale?: string
  reps?: QuotaRep[]
  variant?: SalesQuotaSurfaceVariant
}

export function SalesQuotaCard({
  title,
  period,
  quota,
  closedWon,
  weightedPipeline = 0,
  currency = "USD",
  locale = "en-US",
  reps = [],
  variant = "solid",
  className,
  ...props
}: SalesQuotaCardProps) {
  const isGlass = variant === "glass"
  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency]
  )

  const closedPct = Math.min(100, Math.round((closedWon / Math.max(1, quota)) * 100))
  const pipelinePct = Math.min(
    100 - closedPct,
    Math.round((weightedPipeline / Math.max(1, quota)) * 100)
  )
  const projectedPct = Math.round(((closedWon + weightedPipeline) / Math.max(1, quota)) * 100)

  return (
    <div
      data-slot="sales-quota-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Target className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{title}</h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{period}</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 tabular-nums dark:text-emerald-300">
          <TrendingUp className="size-3" aria-hidden />
          {projectedPct}% forecast
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <div>
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{fmt.format(closedWon)}</span>
          <span className="ml-1.5 text-xs text-muted-foreground">of {fmt.format(quota)}</span>
        </div>
        <span className="text-sm font-semibold tabular-nums">{closedPct}%</span>
      </div>

      <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${closedPct}%` }} />
        <div className="h-full bg-sky-500/75 transition-all" style={{ width: `${pipelinePct}%` }} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-emerald-500" aria-hidden />
          Closed won: <strong className="text-foreground">{fmt.format(closedWon)}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-sky-500" aria-hidden />
          Weighted pipeline: <strong className="text-foreground">{fmt.format(weightedPipeline)}</strong>
        </span>
      </div>

      {reps.length > 0 && (
        <div className="mt-4 space-y-2 border-t border-border/60 pt-4">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            <Award className="size-3 text-primary" aria-hidden />
            Rep attainment
          </p>
          {reps.map((rep) => {
            const pct = Math.round((rep.closed / Math.max(1, rep.quota)) * 100)
            return (
              <div
                key={rep.id}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs",
                  isGlass ? "glass glass-soft" : "bg-muted/40"
                )}
              >
                <span className="truncate font-medium">{rep.name}</span>
                <div className="flex items-center gap-2.5">
                  <span className="text-muted-foreground tabular-nums">{fmt.format(rep.closed)}</span>
                  <span
                    className={cn(
                      "w-11 text-right font-semibold tabular-nums",
                      pct >= 100 ? "text-emerald-700 dark:text-emerald-300" : "text-foreground"
                    )}
                  >
                    {pct}%
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
