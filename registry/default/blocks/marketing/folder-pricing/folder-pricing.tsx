"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowRight, Check, Flame } from "lucide-react"

import { NumberTicker } from "@/components/forma-ui/number-ticker"

export type FolderPricingSpec = {
  text: string
  icon?: React.ReactNode
}

export type FolderPricingPlan = {
  id: string
  name: string
  monthly: number | null
  specs: FolderPricingSpec[]
  cta: string
  href?: string
  badge?: string
}

export type FolderPricingCycle = {
  id: string
  label: string
  months: number
  discount: number
}

export type FolderPricingProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  eyebrow?: React.ReactNode
  description?: React.ReactNode
  plans: FolderPricingPlan[]
  cycles?: FolderPricingCycle[]
  defaultCycle?: string
  currency?: string
  locale?: string
  customPriceLabel?: string
  linkComponent?: React.ElementType
  onSelectPlan?: (
    plan: FolderPricingPlan,
    cycle: FolderPricingCycle,
    event: React.MouseEvent
  ) => void
}

const defaultCycles: FolderPricingCycle[] = [
  { id: "5y", label: "5 years", months: 60, discount: 45 },
  { id: "4y", label: "4 years", months: 48, discount: 40 },
  { id: "3y", label: "3 years", months: 36, discount: 35 },
  { id: "2y", label: "2 years", months: 24, discount: 30 },
  { id: "1y", label: "1 year", months: 12, discount: 20 },
]

const monthToMonth: FolderPricingCycle = { id: "monthly", label: "1 month", months: 1, discount: 0 }

function FolderTab() {
  return (
    <svg
      viewBox="0 0 1000 305"
      preserveAspectRatio="none"
      aria-hidden
      className="absolute inset-0 size-full fill-card stroke-border"
    >
      <path
        d="M2,305 V125 Q2,65 62,65 H440 C500,65 520,5 580,5 H938 Q998,5 998,65 V305"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function SpecText({ text }: { text: string }) {
  return (
    <span>
      {text.split(/(\d+(?:[.,]\d+)*)/).map((part, index) =>
        index % 2 ? (
          <span key={index} className="font-bold text-(--folder-accent)">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </span>
  )
}

export function FolderPricing({
  title,
  eyebrow,
  description,
  plans,
  cycles = defaultCycles,
  defaultCycle,
  currency = "USD",
  locale = "en-US",
  customPriceLabel = "Let’s talk",
  linkComponent: Link = "a",
  onSelectPlan,
  className,
  ...props
}: FolderPricingProps) {
  const id = React.useId()
  const [cycleId, setCycleId] = React.useState(defaultCycle)
  const cycle = cycles.find((item) => item.id === cycleId) ?? cycles[0] ?? monthToMonth
  const formatter = new Intl.NumberFormat(locale, { style: "currency", currency })
  const decimals = formatter.resolvedOptions().maximumFractionDigits ?? 2
  const discounted = (monthly: number) =>
    Number((monthly * (1 - cycle.discount / 100)).toFixed(decimals))

  return (
    <section
      data-slot="folder-pricing"
      aria-labelledby={`${id}-title`}
      className={cn(
        "@container w-full text-foreground [--folder-accent:oklch(0.57_0.19_40)] [--folder-glow:#ffb347] dark:[--folder-accent:oklch(0.75_0.16_50)]",
        className
      )}
      {...props}
    >
      <div className="mx-auto max-w-360 px-5 py-14 @2xl:py-20">
        <div className="text-center">
          {eyebrow && (
            <p className="mb-3 text-sm font-bold text-(--folder-accent)">{eyebrow}</p>
          )}
          <h2
            id={`${id}-title`}
            className="text-3xl font-bold tracking-tight text-balance @2xl:text-4xl @6xl:text-5xl"
          >
            {title}
          </h2>
          {description && (
            <p className="mx-auto mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          {cycles.length > 1 && (
            <fieldset className="mt-8 flex flex-wrap justify-center gap-2.5">
              <legend className="sr-only">Billing cycle</legend>
              {cycles.map((item) => (
                <label
                  key={item.id}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-foreground/7 px-4 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-foreground/12 has-checked:bg-(--folder-accent) has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring dark:has-checked:text-black",
                    item.discount > 0 && "pr-2"
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-cycle`}
                    value={item.id}
                    checked={cycle.id === item.id}
                    onChange={() => setCycleId(item.id)}
                    className="sr-only"
                  />
                  {item.label}
                  {item.discount > 0 && (
                    <span className="rounded-full bg-red-700 px-2.5 py-0.5 text-xs font-bold text-white tabular-nums">
                      −{item.discount}%
                    </span>
                  )}
                </label>
              ))}
            </fieldset>
          )}
        </div>
        <ul className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 @2xl:mx-0 @2xl:flex-wrap @2xl:justify-center @2xl:gap-6 @2xl:overflow-visible @2xl:px-0 @6xl:mt-20">
          {plans.map((plan) => {
            const price = plan.monthly === null ? null : discounted(plan.monthly)
            return (
              <li
                key={plan.id}
                className={cn(
                  "flex w-[85%] shrink-0 snap-start flex-col @2xl:w-[calc(50%-0.75rem)] @6xl:w-[calc(25%-1.125rem)]",
                  plan.badge &&
                    "rounded-[30px] bg-linear-to-r from-(--folder-accent) from-40% to-(--folder-glow) p-1.5 @6xl:-mt-10 @6xl:-mb-1.5"
                )}
              >
                {plan.badge && (
                  <p className="flex h-8.5 items-center justify-center gap-2 text-sm font-bold text-white dark:text-black">
                    <Flame className="size-4 shrink-0" aria-hidden />
                    {plan.badge}
                  </p>
                )}
                <div className="group flex flex-1 flex-col text-card-foreground">
                  <div className="relative min-h-27.5 px-7 pt-15 pb-3">
                    <FolderTab />
                    <h3 className="relative text-lg leading-snug font-bold">{plan.name}</h3>
                  </div>
                  <div className="relative -mt-1 flex flex-1 flex-col overflow-hidden rounded-b-3xl border-x border-b bg-card px-7 pb-8">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-linear-to-t from-(--folder-accent)/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <div className="relative mt-5 min-h-28.5 border-b pb-6" aria-live="polite">
                      {plan.monthly !== null && cycle.discount > 0 && (
                        <p className="mb-1 flex items-center gap-2 tabular-nums">
                          <s className="text-sm text-muted-foreground">
                            <span className="sr-only">Regular price </span>
                            {formatter.format(plan.monthly)}
                          </s>
                          <span className="rounded-full bg-red-700/10 px-2 py-0.5 text-xs font-bold text-red-700 dark:bg-red-400/15 dark:text-red-300">
                            −{cycle.discount}%
                          </span>
                        </p>
                      )}
                      <p className="flex items-center gap-1.5">
                        <span className="text-3xl font-bold tracking-tight text-(--folder-accent) @2xl:text-[2.125rem]">
                          {price === null ? (
                            customPriceLabel
                          ) : (
                            <NumberTicker
                              value={price}
                              currency={currency}
                              locale={locale}
                              decimals={decimals}
                            />
                          )}
                        </span>
                        {price !== null && (
                          <span className="mt-2 text-sm text-muted-foreground">/ month</span>
                        )}
                      </p>
                      {price !== null && cycle.months > 1 && (
                        <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                          Pay{" "}
                          <span className="font-semibold text-card-foreground">
                            {formatter.format(price * cycle.months)}
                          </span>{" "}
                          for {cycle.label}.
                        </p>
                      )}
                    </div>
                    <ul className="relative my-6 flex-1 space-y-2.5 text-[0.9375rem]">
                      {plan.specs.map(({ text, icon }) => (
                        <li key={text} className="flex items-start gap-2.5">
                          <span
                            aria-hidden
                            className="mt-0.5 shrink-0 text-(--folder-accent) [&_svg]:size-4.5"
                          >
                            {icon ?? <Check />}
                          </span>
                          <SpecText text={text} />
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={plan.href}
                      onClick={(event: React.MouseEvent) => onSelectPlan?.(plan, cycle, event)}
                      className={cn(
                        "relative mx-auto inline-flex h-12 items-center justify-center gap-3 rounded-full px-8 font-semibold transition-[background-color,color,filter,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97]",
                        plan.badge
                          ? "bg-linear-to-b from-(--folder-accent) to-[color-mix(in_oklab,var(--folder-accent)_85%,black)] text-white hover:brightness-92 dark:text-black"
                          : "bg-muted text-(--folder-accent) hover:bg-(--folder-accent) hover:text-white dark:hover:text-black"
                      )}
                    >
                      {plan.cta}
                      <ArrowRight className="size-5 shrink-0" aria-hidden />
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
