"use client"

import * as React from "react"
import { cn } from "cn"
import { AlertCircle, PiggyBank, TrendingUp } from "lucide-react"

export type BudgetSurfaceVariant = "solid" | "glass"

export type BudgetCategory = {
  id: string
  name: string
  allocated: number
  spent: number
  committed?: number
}

export type BudgetTrackerProps = Omit<React.ComponentProps<"div">, "children"> & {
  costCenter: string
  period: string
  allocated: number
  spent: number
  committed?: number
  currency?: string
  locale?: string
  categories?: BudgetCategory[]
  variant?: BudgetSurfaceVariant
}

export function BudgetTracker({
  costCenter,
  period,
  allocated,
  spent,
  committed = 0,
  currency = "USD",
  locale = "en-US",
  categories = [],
  variant = "solid",
  className,
  ...props
}: BudgetTrackerProps) {
  const isGlass = variant === "glass"
  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency]
  )

  const totalUsed = spent + committed
  const remaining = allocated - totalUsed
  const spentPct = Math.min(100, Math.round((spent / Math.max(1, allocated)) * 100))
  const committedPct = Math.min(
    100 - spentPct,
    Math.round((committed / Math.max(1, allocated)) * 100)
  )
  const overBudget = remaining < 0

  return (
    <div
      data-slot="budget-tracker"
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
            <PiggyBank className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{costCenter}</h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{period}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
            overBudget
              ? "bg-red-500/15 text-red-700 dark:text-red-300"
              : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {overBudget ? <AlertCircle className="size-3" aria-hidden /> : <TrendingUp className="size-3" aria-hidden />}
          {overBudget ? "Over budget" : "On track"}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Spent", value: fmt.format(spent), dot: "bg-primary" },
          { label: "Committed", value: fmt.format(committed), dot: "bg-amber-500" },
          {
            label: overBudget ? "Variance" : "Remaining",
            value: fmt.format(remaining),
            dot: overBudget ? "bg-red-500" : "bg-emerald-500",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={cn(
              "rounded-xl p-3",
              isGlass ? "glass glass-soft" : "bg-muted/50"
            )}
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
          <span>Budget utilization</span>
          <span className="font-medium text-foreground tabular-nums">
            {Math.round((totalUsed / Math.max(1, allocated)) * 100)}% of {fmt.format(allocated)}
          </span>
        </div>
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${spentPct}%` }} />
          <div className="h-full bg-amber-500/80 transition-all" style={{ width: `${committedPct}%` }} />
        </div>
      </div>

      {categories.length > 0 && (
        <div className="mt-4 space-y-2.5 border-t border-border/60 pt-4">
          {categories.map((cat) => {
            const used = cat.spent + (cat.committed ?? 0)
            const catPct = Math.min(100, Math.round((used / Math.max(1, cat.allocated)) * 100))
            const isOver = used > cat.allocated
            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{cat.name}</span>
                  <span className={cn("tabular-nums", isOver ? "font-medium text-red-600 dark:text-red-300" : "text-muted-foreground")}>
                    {fmt.format(used)} / {fmt.format(cat.allocated)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full", isOver ? "bg-red-500" : "bg-primary/80")}
                    style={{ width: `${catPct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
