"use client"

import * as React from "react"
import { cn } from "cn"
import { Calendar, Check, Crown, Settings, Sparkles, Users } from "lucide-react"

export type SubscriptionSurfaceVariant = "solid" | "glass"
export type SubscriptionBillingCycle = "monthly" | "annual"
export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled"

export type SubscriptionPlanCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  planName: string
  tierLabel?: string
  status?: SubscriptionStatus
  monthlyPrice: number
  annualPrice?: number
  billingCycle?: SubscriptionBillingCycle
  defaultBillingCycle?: SubscriptionBillingCycle
  onBillingCycleChange?: (cycle: SubscriptionBillingCycle) => void
  renewalDate: string
  seatsUsed: number
  seatsTotal: number
  features?: string[]
  currency?: string
  locale?: string
  variant?: SubscriptionSurfaceVariant
  onUpgrade?: () => void
  onManage?: () => void
}

const statusConfig: Record<SubscriptionStatus, { label: string; cls: string }> = {
  active: { label: "Active", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  trialing: { label: "Trial", cls: "bg-sky-500/12 text-sky-700 dark:text-sky-300" },
  past_due: { label: "Past due", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  canceled: { label: "Canceled", cls: "bg-red-500/12 text-red-700 dark:text-red-300" },
}

export function SubscriptionPlanCard({
  planName,
  tierLabel,
  status = "active",
  monthlyPrice,
  annualPrice,
  billingCycle,
  defaultBillingCycle = "monthly",
  onBillingCycleChange,
  renewalDate,
  seatsUsed,
  seatsTotal,
  features = [],
  currency = "USD",
  locale = "en-US",
  variant = "solid",
  onUpgrade,
  onManage,
  className,
  ...props
}: SubscriptionPlanCardProps) {
  const isGlass = variant === "glass"
  const [internalCycle, setInternalCycle] = React.useState<SubscriptionBillingCycle>(defaultBillingCycle)
  const activeCycle = billingCycle ?? internalCycle

  const handleCycleChange = (next: SubscriptionBillingCycle) => {
    if (billingCycle === undefined) {
      setInternalCycle(next)
    }
    onBillingCycleChange?.(next)
  }

  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency]
  )

  const hasAnnualOption = typeof annualPrice === "number"
  const displayedPrice = activeCycle === "annual" && hasAnnualOption ? annualPrice : monthlyPrice
  const savingsPct =
    hasAnnualOption && monthlyPrice > 0
      ? Math.max(0, Math.round(((monthlyPrice * 12 - annualPrice * 12) / (monthlyPrice * 12)) * 100))
      : 0

  const seatPct = Math.min(100, Math.round((seatsUsed / Math.max(1, seatsTotal)) * 100))
  const seatsAtLimit = seatsUsed >= seatsTotal
  const seatsNearLimit = !seatsAtLimit && seatPct >= 85
  const badge = statusConfig[status]

  return (
    <div
      data-slot="subscription-plan-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Crown className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{planName}</h3>
            {tierLabel && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-medium",
                  isGlass ? "glass glass-soft" : "bg-muted text-muted-foreground"
                )}
              >
                {tierLabel}
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3.5" aria-hidden />
            <span>Renews {renewalDate}</span>
          </div>
        </div>
        <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium", badge.cls)}>
          {badge.label}
        </span>
      </div>

      <div
        className={cn(
          "mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5",
          isGlass ? "glass glass-soft" : "bg-muted/50"
        )}
      >
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">
              {fmt.format(displayedPrice)}
            </span>
            <span className="text-xs text-muted-foreground">/ mo</span>
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {activeCycle === "annual" && hasAnnualOption
              ? `Billed annually (${fmt.format(annualPrice * 12)}/yr)`
              : "Billed monthly"}
          </p>
        </div>

        {hasAnnualOption && (
          <div
            role="radiogroup"
            aria-label="Billing cycle"
            className={cn(
              "inline-flex items-center rounded-full p-0.5 text-xs",
              isGlass ? "glass glass-soft" : "border bg-background"
            )}
          >
            {(["monthly", "annual"] as const).map((cycle) => (
              <button
                key={cycle}
                type="button"
                role="radio"
                aria-checked={activeCycle === cycle}
                onClick={() => handleCycleChange(cycle)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  activeCycle === cycle
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span>{cycle === "monthly" ? "Monthly" : "Annual"}</span>
                {cycle === "annual" && savingsPct > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.2 text-[10px] font-semibold",
                      activeCycle === "annual"
                        ? "bg-emerald-500/25 text-emerald-200 dark:text-emerald-900"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    )}
                  >
                    -{savingsPct}%
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Users className="size-3.5" aria-hidden />
            <span>Seat utilization</span>
          </span>
          <span
            className={cn(
              "font-medium tabular-nums",
              seatsAtLimit
                ? "text-red-600 dark:text-red-300"
                : seatsNearLimit
                  ? "text-amber-600 dark:text-amber-300"
                  : "text-foreground"
            )}
          >
            {seatsUsed} / {seatsTotal} seats ({seatPct}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              seatsAtLimit ? "bg-red-500" : seatsNearLimit ? "bg-amber-500" : "bg-primary"
            )}
            style={{ width: `${seatPct}%` }}
          />
        </div>
      </div>

      {features.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-1.5 border-t border-border/60 pt-4 text-xs sm:grid-cols-2">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-muted-foreground">
              <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              <span className="text-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      )}

      {(onManage || onUpgrade) && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
          {onManage && (
            <button
              type="button"
              onClick={onManage}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Settings className="size-3.5" aria-hidden />
              Manage billing
            </button>
          )}
          {onUpgrade && (
            <button
              type="button"
              onClick={onUpgrade}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Sparkles className="size-3.5" aria-hidden />
              Upgrade plan
            </button>
          )}
        </div>
      )}
    </div>
  )
}
