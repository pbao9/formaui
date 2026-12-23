"use client"

import * as React from "react"
import { cn } from "cn"
import { Activity, AlertTriangle, Building2, CalendarDays, HeartPulse } from "lucide-react"

export type AccountHealthSurfaceVariant = "solid" | "glass"

export type AdoptionMetric = {
  label: string
  value: number
}

export type AccountHealthCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  accountName: string
  tier: string
  arr: string
  renewalDays: number
  healthScore: number
  nps: number
  owner: string
  adoption: AdoptionMetric[]
  riskFlags?: string[]
  variant?: AccountHealthSurfaceVariant
}

export function AccountHealthCard({
  accountName,
  tier,
  arr,
  renewalDays,
  healthScore,
  nps,
  owner,
  adoption,
  riskFlags = [],
  variant = "solid",
  className,
  ...props
}: AccountHealthCardProps) {
  const isGlass = variant === "glass"
  const health =
    healthScore >= 75
      ? { label: "Healthy", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300", bar: "bg-emerald-500" }
      : healthScore >= 50
        ? { label: "Watchlist", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300", bar: "bg-amber-500" }
        : { label: "At Risk", cls: "bg-red-500/15 text-red-700 dark:text-red-300", bar: "bg-red-500" }

  return (
    <div
      data-slot="account-health-card"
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
            <Building2 className="size-4 shrink-0 text-primary" aria-hidden />
            <h3 className="truncate text-sm font-semibold">{accountName}</h3>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {tier}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">CSM: {owner}</p>
        </div>
        <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium", health.cls)}>
          <HeartPulse className="size-3" aria-hidden />
          {health.label} · {healthScore}/100
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "ARR", value: arr },
          { label: "NPS", value: nps >= 0 ? `+${nps}` : `${nps}` },
          { label: "Renewal", value: `${renewalDays}d`, icon: CalendarDays },
        ].map((item) => (
          <div
            key={item.label}
            className={cn(
              "rounded-xl p-3",
              isGlass ? "glass glass-soft" : "bg-muted/50"
            )}
          >
            <p className="text-[11px] text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-sm font-semibold tabular-nums">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2.5">
        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          <Activity className="size-3 text-primary" aria-hidden />
          Product adoption
        </p>
        {adoption.map((metric) => (
          <div key={metric.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>{metric.label}</span>
              <span className="font-medium tabular-nums">{metric.value}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full", health.bar)} style={{ width: `${metric.value}%` }} />
            </div>
          </div>
        ))}
      </div>

      {riskFlags.length > 0 && (
        <div className="mt-4 space-y-1.5 border-t border-border/60 pt-3">
          {riskFlags.map((flag) => (
            <p key={flag} className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
              <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
              <span>{flag}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
