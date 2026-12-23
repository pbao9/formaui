"use client"

import * as React from "react"
import { cn } from "cn"
import { Check } from "lucide-react"

import { buttonVariants } from "@/components/forma-ui/button"

export type PricingPlan = {
  id: string
  name: string
  description: string
  monthly: number | null
  yearly: number | null
  features: string[]
  cta: string
  href?: string
  recommended?: boolean
}

export type BillingPeriod = "monthly" | "yearly"

export type PricingCardsProps = Omit<React.ComponentProps<"section">, "title" | "onSelect"> & {
  title: React.ReactNode
  description?: React.ReactNode
  plans: PricingPlan[]
  currency?: string
  locale?: string
  yearlyNote?: string
  customPriceLabel?: string
  recommendedLabel?: string
  defaultPeriod?: BillingPeriod
  linkComponent?: React.ElementType
  onSelectPlan?: (plan: PricingPlan, period: BillingPeriod, event: React.MouseEvent) => void
}

const periods = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
] as const

export function PricingCards({
  title,
  description,
  plans,
  currency = "USD",
  locale = "en-US",
  yearlyNote,
  customPriceLabel = "Let’s talk",
  recommendedLabel = "Recommended",
  defaultPeriod = "yearly",
  linkComponent: Link = "a",
  onSelectPlan,
  className,
  ...props
}: PricingCardsProps) {
  const [period, setPeriod] = React.useState<BillingPeriod>(defaultPeriod)
  const id = React.useId()
  const format = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value)

  return (
    <section
      data-slot="pricing-cards"
      aria-labelledby={`${id}-title`}
      className={cn("@container w-full text-foreground", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-5 py-14 @2xl:px-8 @2xl:py-20">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <h2
              id={`${id}-title`}
              className="max-w-[20ch] text-4xl font-semibold tracking-tight text-balance @2xl:text-5xl"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-4 max-w-[52ch] text-lg text-pretty text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <div>
            <fieldset className="flex w-fit rounded-full border bg-card p-1 text-sm">
              <legend className="sr-only">Billing period</legend>
              {periods.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex h-10 cursor-pointer items-center rounded-full px-5 font-medium transition-colors has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name={`${id}-period`}
                    value={value}
                    checked={period === value}
                    onChange={() => setPeriod(value)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            {yearlyNote && <p className="mt-2 text-sm text-muted-foreground">{yearlyNote}</p>}
          </div>
        </div>
        <ul className="mt-12 grid gap-4 @4xl:auto-cols-fr @4xl:grid-flow-col @4xl:gap-0">
          {plans.map((plan) => {
            const price = plan[period]
            return (
              <li
                key={plan.id}
                className={cn(
                  "flex flex-col rounded-3xl p-7",
                  plan.recommended
                    ? "bg-card text-card-foreground shadow-xl ring-2 shadow-black/8 ring-primary @4xl:-my-5 @4xl:py-12"
                    : "bg-foreground/5"
                )}
              >
                <h3 className="text-xl font-semibold">{plan.name}</h3>
                {plan.recommended && (
                  <p className="mt-1 text-sm font-medium text-primary">{recommendedLabel}</p>
                )}
                <p className="mt-2 text-pretty text-muted-foreground">{plan.description}</p>
                <p className="mt-6 flex min-h-12 items-baseline gap-1.5" aria-live="polite">
                  <span className="text-4xl font-semibold tracking-tight tabular-nums">
                    {price === null ? customPriceLabel : format(price)}
                  </span>
                  {price !== null && <span className="text-muted-foreground">a month</span>}
                </p>
                <p className="min-h-5 text-sm text-muted-foreground">
                  {period === "yearly" && price !== null && price > 0
                    ? `${format(price * 12)} billed once a year`
                    : null}
                </p>
                <Link
                  href={plan.href}
                  onClick={(event: React.MouseEvent) => onSelectPlan?.(plan, period, event)}
                  className={cn(
                    buttonVariants({ variant: plan.recommended ? "solid" : "outline" }),
                    "mt-6 w-full"
                  )}
                >
                  {plan.cta}
                </Link>
                <ul className="mt-7 space-y-3 text-[0.9375rem] leading-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
