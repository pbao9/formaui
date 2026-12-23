import * as React from "react"
import { cn } from "cn"
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react"

export type Kpi = {
  id: string
  label: string
  value: number
  previous?: number
  trend?: number[]
  format?: Intl.NumberFormatOptions
  goodWhen?: "up" | "down"
  href?: string
}

export type KpiCardsProps = Omit<React.ComponentProps<"dl">, "children"> & {
  items: Kpi[]
  comparison?: string
  locale?: string
  linkComponent?: React.ElementType
}

function Sparkline({ values }: { values: number[] }) {
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const points = values.map((value, index) => [
    (index / (values.length - 1)) * 100,
    92 - ((value - min) / span) * 84,
  ])
  const [, lastY] = points[points.length - 1]

  return (
    <span aria-hidden className="relative mt-4 mr-1 block h-10">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full overflow-visible">
        <polyline
          points={points.map((point) => point.join(",")).join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="text-muted-foreground/60"
        />
      </svg>
      <span
        style={{ top: `${lastY}%` }}
        className="absolute right-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-card"
      />
    </span>
  )
}

function Delta({
  item,
  comparison,
  locale,
}: {
  item: Kpi
  comparison: string
  locale: string
}) {
  if (item.previous === undefined) return null

  const difference = item.value - item.previous
  const direction = Math.sign(difference)
  const isPercent = item.format?.style === "percent"
  const text =
    isPercent || item.previous === 0
      ? new Intl.NumberFormat(locale, {
          maximumFractionDigits: 1,
          signDisplay: "exceptZero",
        }).format(isPercent ? difference * 100 : difference) + (isPercent ? " pts" : "")
      : new Intl.NumberFormat(locale, {
          style: "percent",
          maximumFractionDigits: 1,
          signDisplay: "exceptZero",
        }).format(difference / Math.abs(item.previous))
  const good = direction === (item.goodWhen === "down" ? -1 : 1)
  const Icon = direction === 0 ? ArrowRight : direction > 0 ? ArrowUpRight : ArrowDownRight

  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-sm">
      <span
        className={cn(
          "flex items-center gap-0.5 font-medium",
          direction !== 0 &&
            (good ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300")
        )}
      >
        <Icon className="size-4" aria-hidden />
        {text}
        {direction !== 0 && <span className="sr-only">{good ? ", better" : ", worse"}</span>}
      </span>
      <span className="text-muted-foreground">{comparison}</span>
    </span>
  )
}

export function KpiCards({
  items,
  comparison = "vs previous period",
  locale = "en-US",
  linkComponent: Link = "a",
  className,
  ...props
}: KpiCardsProps) {
  return (
    <dl
      data-slot="kpi-cards"
      className={cn(
        "flex flex-wrap gap-px overflow-hidden rounded-2xl border bg-border text-card-foreground",
        className
      )}
      {...props}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "relative flex min-w-0 flex-1 basis-54 flex-col bg-card p-5",
            item.href && "transition-colors hover:bg-accent"
          )}
        >
          <dt className="text-sm text-muted-foreground">
            {item.href ? (
              <Link
                href={item.href}
                className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
              >
                {item.label}
              </Link>
            ) : (
              item.label
            )}
          </dt>
          <dd className="mt-1 flex flex-1 flex-col">
            <span className="text-3xl font-semibold tracking-tight">
              {new Intl.NumberFormat(locale, item.format).format(item.value)}
            </span>
            <Delta item={item} comparison={comparison} locale={locale} />
            {item.trend && item.trend.length > 1 && (
              <span className="mt-auto block">
                <Sparkline values={item.trend} />
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
