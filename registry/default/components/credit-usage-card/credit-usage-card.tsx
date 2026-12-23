"use client"

import * as React from "react"
import { cn } from "cn"
import { AlertTriangle, Coins, Flame, Plus, Zap } from "lucide-react"

export type CreditUsageSurfaceVariant = "solid" | "glass"

export type CreditUsageCategory = {
  id: string
  name: string
  used: number
  colorClass?: string
}

export type CreditUsageCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  title?: string
  period: string
  totalCredits: number
  usedCredits: number
  dailyBurnRate: number
  unitLabel?: string
  lowBalanceThreshold?: number
  categories?: CreditUsageCategory[]
  locale?: string
  variant?: CreditUsageSurfaceVariant
  onTopUp?: () => void
  topUpLabel?: string
}

export function CreditUsageCard({
  title = "Credit usage",
  period,
  totalCredits,
  usedCredits,
  dailyBurnRate,
  unitLabel = "credits",
  lowBalanceThreshold = 0.2,
  categories = [],
  locale = "en-US",
  variant = "solid",
  onTopUp,
  topUpLabel = "Top up credits",
  className,
  ...props
}: CreditUsageCardProps) {
  const isGlass = variant === "glass"
  const fmt = React.useMemo(() => new Intl.NumberFormat(locale), [locale])

  const safeTotal = Math.max(1, totalCredits)
  const remaining = Math.max(0, totalCredits - usedCredits)
  const usedPct = Math.min(100, Math.round((usedCredits / safeTotal) * 100))
  const remainingRatio = remaining / safeTotal
  const isDepleted = remaining === 0
  const isLowBalance = !isDepleted && remainingRatio <= lowBalanceThreshold
  const runwayDays = dailyBurnRate > 0 ? Math.floor(remaining / dailyBurnRate) : null

  return (
    <div
      data-slot="credit-usage-card"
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
            <Coins className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{title}</h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{period}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
            isDepleted
              ? "bg-red-500/15 text-red-700 dark:text-red-300"
              : isLowBalance
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {isDepleted || isLowBalance ? (
            <AlertTriangle className="size-3" aria-hidden />
          ) : (
            <Zap className="size-3" aria-hidden />
          )}
          {isDepleted ? "Depleted" : isLowBalance ? "Low balance" : "Healthy"}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          {
            label: "Remaining",
            value: fmt.format(remaining),
            dot: isDepleted ? "bg-red-500" : isLowBalance ? "bg-amber-500" : "bg-emerald-500",
          },
          {
            label: "Daily burn",
            value: `${fmt.format(dailyBurnRate)}/d`,
            dot: "bg-primary",
          },
          {
            label: "Est. runway",
            value: runwayDays === null ? "—" : `${runwayDays}d`,
            dot: runwayDays !== null && runwayDays <= 5 ? "bg-amber-500" : "bg-sky-500",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={cn("rounded-xl p-3", isGlass ? "glass glass-soft" : "bg-muted/50")}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className={cn("size-2 rounded-full", stat.dot)} aria-hidden />
              <span>{stat.label}</span>
            </div>
            <p className="mt-1 text-sm font-semibold tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>Metered consumption</span>
          <span className="font-medium text-foreground tabular-nums">
            {fmt.format(usedCredits)} / {fmt.format(totalCredits)} {unitLabel} ({usedPct}%)
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              isDepleted ? "bg-red-500" : isLowBalance ? "bg-amber-500" : "bg-primary"
            )}
            style={{ width: `${usedPct}%` }}
          />
        </div>
      </div>

      {(isLowBalance || isDepleted) && (
        <div
          role="status"
          className={cn(
            "mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs",
            isDepleted
              ? "bg-red-500/12 text-red-700 dark:text-red-300"
              : "bg-amber-500/15 text-amber-800 dark:text-amber-200"
          )}
        >
          <div className="flex items-center gap-2">
            <Flame className="size-3.5 shrink-0" aria-hidden />
            <span>
              {isDepleted
                ? "Credit balance exhausted. API requests may be throttled."
                : `Under ${Math.round(lowBalanceThreshold * 100)}% remaining at current burn rate.`}
            </span>
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="mt-4 space-y-2.5 border-t border-border/60 pt-4">
          {categories.map((cat) => {
            const sharePct = Math.min(100, Math.round((cat.used / Math.max(1, usedCredits)) * 100))
            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{cat.name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {fmt.format(cat.used)} {unitLabel} ({sharePct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", cat.colorClass ?? "bg-primary/80")}
                    style={{ width: `${sharePct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {onTopUp && (
        <div className="mt-4 flex justify-end border-t border-border/60 pt-4">
          <button
            type="button"
            onClick={onTopUp}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Plus className="size-3.5" aria-hidden />
            {topUpLabel}
          </button>
        </div>
      )}
    </div>
  )
}
