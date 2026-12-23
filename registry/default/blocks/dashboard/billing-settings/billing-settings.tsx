"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, CreditCard, Download, LoaderCircle, Plus, Sparkles, Trash2 } from "lucide-react"

export type BillingInterval = "monthly" | "annual"

export type BillingPlanSummary = {
  id: string
  name: string
  description?: string
  status: "active" | "trialing" | "past_due" | "canceled"
  monthlyPrice: number
  annualPrice: number
  renewsAt: string
  seatsUsed?: number
  seatsLimit?: number
}

export type UsageMetric = {
  id: string
  label: string
  used: number
  limit: number
  unit?: string
}

export type PaymentMethod = {
  id: string
  brand: string
  last4: string
  expiry: string
  holderName?: string
  isDefault?: boolean
}

export type BillingInvoice = {
  id: string
  number: string
  date: string
  amount: number
  status: "paid" | "open" | "failed" | "void"
}

export type BillingSettingsProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  plan: BillingPlanSummary
  interval?: BillingInterval
  defaultInterval?: BillingInterval
  annualSavingsLabel?: string
  currency?: string
  locale?: string
  usage?: UsageMetric[]
  paymentMethods?: PaymentMethod[]
  invoices?: BillingInvoice[]
  onIntervalChange?: (interval: BillingInterval) => void
  onChangePlan?: () => void
  onCancelPlan?: () => void
  onAddPaymentMethod?: () => void
  onSetDefaultPaymentMethod?: (id: string) => void
  onRemovePaymentMethod?: (id: string) => void
  onDownloadInvoice?: (invoice: BillingInvoice) => Promise<void> | void
}

const planStatusMap: Record<
  BillingPlanSummary["status"],
  { label: string; className: string }
> = {
  active: {
    label: "Active",
    className: "bg-emerald-600/12 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  },
  trialing: {
    label: "Trial",
    className: "bg-primary/12 text-primary",
  },
  past_due: {
    label: "Past due",
    className: "bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
  },
  canceled: {
    label: "Canceled",
    className: "bg-muted text-muted-foreground",
  },
}

const invoiceStatusMap: Record<BillingInvoice["status"], { label: string; className: string }> = {
  paid: {
    label: "Paid",
    className: "bg-emerald-600/12 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  },
  open: {
    label: "Open",
    className: "bg-amber-500/15 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200",
  },
  failed: {
    label: "Failed",
    className: "bg-red-600/12 text-red-800 dark:bg-red-400/15 dark:text-red-200",
  },
  void: {
    label: "Void",
    className: "bg-muted text-muted-foreground",
  },
}

const focusRingClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function BillingSettings({
  title = "Billing & subscription",
  description = "Manage your plan, track resource usage, update payment methods, and download invoices.",
  plan,
  interval: controlledInterval,
  defaultInterval = "annual",
  annualSavingsLabel = "Save 20%",
  currency = "USD",
  locale = "en-US",
  usage = [],
  paymentMethods = [],
  invoices = [],
  onIntervalChange,
  onChangePlan,
  onCancelPlan,
  onAddPaymentMethod,
  onSetDefaultPaymentMethod,
  onRemovePaymentMethod,
  onDownloadInvoice,
  className,
  ...props
}: BillingSettingsProps) {
  const [uncontrolledInterval, setUncontrolledInterval] =
    React.useState<BillingInterval>(defaultInterval)
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null)
  const id = React.useId()

  const activeInterval = controlledInterval ?? uncontrolledInterval

  const setInterval = (next: BillingInterval) => {
    if (controlledInterval === undefined) {
      setUncontrolledInterval(next)
    }
    onIntervalChange?.(next)
  }

  const formatMoney = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value)

  const formatNumber = (value: number) => new Intl.NumberFormat(locale).format(value)

  const displayedPrice = activeInterval === "annual" ? plan.annualPrice : plan.monthlyPrice
  const planBadge = planStatusMap[plan.status]

  const handleDownload = async (invoice: BillingInvoice) => {
    if (!onDownloadInvoice || downloadingId) return
    setDownloadingId(invoice.id)
    try {
      await onDownloadInvoice(invoice)
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <section
      data-slot="billing-settings"
      aria-labelledby={`${id}-heading`}
      className={cn("@container w-full max-w-5xl space-y-6 text-foreground", className)}
      {...props}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id={`${id}-heading`} className="text-2xl font-semibold tracking-tight @xl:text-3xl">
            {title}
          </h2>
          {description && (
            <p className="mt-1.5 max-w-[60ch] text-sm text-pretty text-muted-foreground @xl:text-base">
              {description}
            </p>
          )}
        </div>
        <fieldset className="flex w-fit items-center rounded-full border bg-card p-1 text-sm">
          <legend className="sr-only">Billing cycle</legend>
          {(
            [
              { value: "monthly", label: "Monthly" },
              { value: "annual", label: "Annual" },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 font-medium transition-colors",
                "has-checked:bg-foreground has-checked:text-background",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              )}
            >
              <input
                type="radio"
                name={`${id}-interval`}
                value={option.value}
                checked={activeInterval === option.value}
                onChange={() => setInterval(option.value)}
                className="sr-only"
              />
              <span>{option.label}</span>
              {option.value === "annual" && annualSavingsLabel && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-medium",
                    activeInterval === "annual"
                      ? "bg-background/15 text-background"
                      : "bg-primary/12 text-primary"
                  )}
                >
                  {annualSavingsLabel}
                </span>
              )}
            </label>
          ))}
        </fieldset>
      </div>

      <div className="rounded-3xl border bg-card p-6 text-card-foreground @xl:p-8">
        <div className="flex flex-col justify-between gap-6 @2xl:flex-row @2xl:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-lg font-semibold">
                <Sparkles className="size-4 text-primary" aria-hidden />
                {plan.name}
              </span>
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                  planBadge.className
                )}
              >
                {planBadge.label}
              </span>
            </div>
            {plan.description && (
              <p className="max-w-[54ch] text-sm text-muted-foreground">{plan.description}</p>
            )}
            <p className="text-sm text-muted-foreground">
              {plan.status === "canceled" ? "Access ends on" : "Next billing date:"}{" "}
              <span className="font-medium text-foreground">{plan.renewsAt}</span>
              {plan.seatsUsed !== undefined && plan.seatsLimit !== undefined && (
                <>
                  {" · "}
                  <span className="tabular-nums">
                    {plan.seatsUsed} of {plan.seatsLimit} seats used
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 @2xl:items-end">
            <div aria-live="polite" className="flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold tracking-tight tabular-nums @xl:text-4xl">
                {formatMoney(displayedPrice)}
              </span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            {activeInterval === "annual" && displayedPrice > 0 && (
              <p className="-mt-2.5 text-xs text-muted-foreground tabular-nums">
                {formatMoney(displayedPrice * 12)} billed annually
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              {onChangePlan && (
                <button
                  type="button"
                  onClick={onChangePlan}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
                    focusRingClass
                  )}
                >
                  Change plan
                </button>
              )}
              {onCancelPlan && plan.status !== "canceled" && (
                <button
                  type="button"
                  onClick={onCancelPlan}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-input bg-card px-4 text-sm font-medium text-card-foreground transition-colors hover:bg-accent",
                    focusRingClass
                  )}
                >
                  Cancel plan
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {usage.length > 0 && (
        <div className="rounded-3xl border bg-card p-6 text-card-foreground @xl:p-8">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-base font-semibold">Current cycle usage</h3>
            <span className="text-xs text-muted-foreground">Resets {plan.renewsAt}</span>
          </div>
          <ul className="mt-5 grid gap-5 @xl:grid-cols-2">
            {usage.map((metric) => {
              const ratio = metric.limit > 0 ? metric.used / metric.limit : 0
              const percent = Math.min(100, Math.round(ratio * 100))
              const barColor =
                ratio >= 1
                  ? "bg-red-600 dark:bg-red-500"
                  : ratio >= 0.8
                    ? "bg-amber-500"
                    : "bg-primary"
              const suffix = metric.unit ? ` ${metric.unit}` : ""

              return (
                <li key={metric.id} className="space-y-2 rounded-2xl border bg-background/50 p-4">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium text-foreground">{metric.label}</span>
                    <span className="text-muted-foreground tabular-nums">
                      <strong className="font-semibold text-foreground">
                        {formatNumber(metric.used)}
                      </strong>{" "}
                      / {formatNumber(metric.limit)}
                      {suffix}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={metric.label}
                    aria-valuenow={metric.used}
                    aria-valuemin={0}
                    aria-valuemax={metric.limit}
                    className="h-2 w-full overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      style={{ width: `${percent}%` }}
                      className={cn("h-full rounded-full transition-[width] duration-300", barColor)}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {percent}% of monthly quota used
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="rounded-3xl border bg-card p-6 text-card-foreground @xl:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Payment methods</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Default card is charged automatically at renewal.
            </p>
          </div>
          {onAddPaymentMethod && (
            <button
              type="button"
              onClick={onAddPaymentMethod}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-card px-3.5 text-sm font-medium text-card-foreground transition-colors hover:bg-accent",
                focusRingClass
              )}
            >
              <Plus className="size-4" aria-hidden />
              Add card
            </button>
          )}
        </div>

        {paymentMethods.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            No payment methods saved yet.
          </p>
        ) : (
          <ul className="mt-5 divide-y rounded-2xl border">
            {paymentMethods.map((method) => (
              <li
                key={method.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl border bg-background text-muted-foreground">
                    <CreditCard className="size-5" aria-hidden />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {method.brand} ending in{" "}
                        <span className="font-mono tabular-nums">{method.last4}</span>
                      </span>
                      {method.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-xs font-medium text-primary">
                          <Check className="size-3" aria-hidden />
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Expires {method.expiry}
                      {method.holderName ? ` · ${method.holderName}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!method.isDefault && onSetDefaultPaymentMethod && (
                    <button
                      type="button"
                      onClick={() => onSetDefaultPaymentMethod(method.id)}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center rounded-lg border border-input bg-card px-3 text-xs font-medium text-card-foreground transition-colors hover:bg-accent",
                        focusRingClass
                      )}
                    >
                      Set default
                    </button>
                  )}
                  {onRemovePaymentMethod && (
                    <button
                      type="button"
                      aria-label={`Remove ${method.brand} ending in ${method.last4}`}
                      onClick={() => onRemovePaymentMethod(method.id)}
                      className={cn(
                        "grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-red-600/10 hover:text-red-700 dark:hover:text-red-300",
                        focusRingClass
                      )}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border bg-card text-card-foreground">
        <div className="p-6 pb-4 @xl:p-8 @xl:pb-4">
          <h3 className="text-base font-semibold">Invoice history</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Receipts for past subscription charges and overages.
          </p>
        </div>
        {invoices.length === 0 ? (
          <p className="px-6 pb-6 text-sm text-muted-foreground @xl:px-8 @xl:pb-8">
            No invoices available yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-y bg-muted/40 text-xs font-medium text-muted-foreground">
                  <th scope="col" className="px-6 py-3 @xl:px-8">
                    Invoice
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Amount
                  </th>
                  {onDownloadInvoice && (
                    <th scope="col" className="px-6 py-3 text-right @xl:px-8">
                      <span className="sr-only">Download</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {invoices.map((invoice) => {
                  const statusInfo = invoiceStatusMap[invoice.status]
                  const isDownloading = downloadingId === invoice.id
                  return (
                    <tr key={invoice.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-6 py-3.5 font-mono text-xs font-medium text-foreground @xl:px-8 @xl:text-sm">
                        {invoice.number}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-muted-foreground">
                        {invoice.date}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                            statusInfo.className
                          )}
                        >
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium tabular-nums">
                        {formatMoney(invoice.amount)}
                      </td>
                      {onDownloadInvoice && (
                        <td className="px-6 py-3.5 text-right @xl:px-8">
                          <button
                            type="button"
                            disabled={downloadingId !== null}
                            onClick={() => handleDownload(invoice)}
                            aria-label={`Download invoice ${invoice.number}`}
                            className={cn(
                              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-card px-3 text-xs font-medium text-card-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50",
                              focusRingClass
                            )}
                          >
                            {isDownloading ? (
                              <LoaderCircle className="size-3.5 animate-spin" aria-hidden />
                            ) : (
                              <Download className="size-3.5" aria-hidden />
                            )}
                            PDF
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
