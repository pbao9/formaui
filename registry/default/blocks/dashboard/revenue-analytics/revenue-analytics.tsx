"use client"

import * as React from "react"
import { cn } from "cn"
import { ChartLine, Table2 } from "lucide-react"

export type RevenuePoint = {
  date: string
  value: number
  previous?: number
}

export type RevenueRange = { label: string; days: number }

export type RevenueAnalyticsProps = Omit<React.ComponentProps<"section">, "children"> & {
  title: string
  data: RevenuePoint[]
  ranges?: RevenueRange[]
  defaultDays?: number
  currency?: string
  locale?: string
  currentLabel?: string
  previousLabel?: string
}

const defaultRanges = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
]

function niceScale(max: number) {
  if (max <= 0) return { top: 1, ticks: [0, 1] }
  const rough = max / 4
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step = magnitude * ([1, 2, 2.5, 5, 10].find((size) => size * magnitude >= rough) ?? 10)
  const count = Math.ceil(max / step)
  return { top: step * count, ticks: Array.from({ length: count + 1 }, (_, index) => index * step) }
}

const linePath = (values: number[], top: number) =>
  values
    .map(
      (value, index) =>
        `${index ? "L" : "M"}${(index / Math.max(values.length - 1, 1)) * 100},${100 - (value / top) * 100}`
    )
    .join("")

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function RevenueAnalytics({
  title,
  data,
  ranges = defaultRanges,
  defaultDays = 30,
  currency = "USD",
  locale = "en-US",
  currentLabel = "This period",
  previousLabel = "Previous period",
  className,
  ...props
}: RevenueAnalyticsProps) {
  const [days, setDays] = React.useState(defaultDays)
  const [view, setView] = React.useState<"chart" | "table">("chart")
  const [active, setActive] = React.useState<number | null>(null)
  const id = React.useId()

  const points = data.slice(-days)
  const compared = points.length > 0 && points.every((point) => point.previous !== undefined)
  const total = points.reduce((sum, point) => sum + point.value, 0)
  const previousTotal = points.reduce((sum, point) => sum + (point.previous ?? 0), 0)
  const change = compared && previousTotal > 0 ? total / previousTotal - 1 : null
  const { top, ticks } = niceScale(
    Math.max(0, ...points.flatMap((point) => [point.value, point.previous ?? 0]))
  )
  const last = points.length - 1
  const index = active === null ? null : Math.min(active, last)
  const point = index === null ? null : points[index]
  const xOf = (position: number) => (position / Math.max(last, 1)) * 100

  const money = (value: number, compact = false) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: compact && top >= 10_000 ? 1 : 0,
      notation: compact && top >= 10_000 ? "compact" : "standard",
    }).format(value)
  const day = (date: string, options: Intl.DateTimeFormatOptions = {}) =>
    new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
      ...options,
    }).format(new Date(date))

  const labelIndexes = [...new Set([0, 0.25, 0.5, 0.75, 1].map((part) => Math.round(part * last)))]

  const moveTo = (next: number) => setActive(Math.min(last, Math.max(0, next)))

  return (
    <section
      data-slot="revenue-analytics"
      aria-labelledby={`${id}-title`}
      className={cn("w-full rounded-2xl border bg-card p-5 text-card-foreground sm:p-6", className)}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id={`${id}-title`} className="text-muted-foreground">
            {title}
          </h2>
          <p className="text-4xl font-semibold tracking-tight">{money(total)}</p>
          {change !== null && (
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                {new Intl.NumberFormat(locale, {
                  style: "percent",
                  maximumFractionDigits: 1,
                  signDisplay: "exceptZero",
                }).format(change)}
              </span>{" "}
              against {money(previousTotal)} before
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <fieldset className="flex rounded-lg bg-muted p-1 text-sm">
            <legend className="sr-only">Date range</legend>
            {ranges.map((range) => (
              <label
                key={range.days}
                className="flex h-9 cursor-pointer items-center rounded-md px-3 whitespace-nowrap has-checked:bg-card has-checked:font-medium has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name={`${id}-range`}
                  checked={days === range.days}
                  onChange={() => {
                    setDays(range.days)
                    setActive(null)
                  }}
                  className="sr-only"
                />
                {range.label}
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            aria-label={view === "chart" ? "Show as table" : "Show as chart"}
            onClick={() => setView(view === "chart" ? "table" : "chart")}
            className={cn(
              "grid size-11 cursor-pointer place-items-center rounded-lg bg-muted text-muted-foreground hover:text-foreground",
              focusClass
            )}
          >
            {view === "chart" ? <Table2 className="size-4.5" /> : <ChartLine className="size-4.5" />}
          </button>
        </div>
      </div>

      {points.length === 0 ? (
        <p className="grid h-64 place-items-center text-muted-foreground">
          No revenue recorded in this period.
        </p>
      ) : view === "table" ? (
        <div
          role="region"
          aria-label={`${title}, table`}
          tabIndex={0}
          className={cn("mt-6 h-78 overflow-auto rounded-lg border", focusClass)}
        >
          <table className="w-full text-sm tabular-nums">
            <thead className="sticky top-0 bg-muted">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-left font-medium">
                  Date
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">
                  {currentLabel}
                </th>
                {compared && (
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">
                    {previousLabel}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y">
              {points.map((row) => (
                <tr key={row.date}>
                  <th scope="row" className="px-4 py-2 text-left font-normal">
                    {day(row.date)}
                  </th>
                  <td className="px-4 py-2 text-right">{money(row.value)}</td>
                  {compared && (
                    <td className="px-4 py-2 text-right text-muted-foreground">
                      {money(row.previous ?? 0)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="mt-6 flex gap-3 text-xs text-muted-foreground tabular-nums">
            <div aria-hidden className="relative h-64 shrink-0">
              <span className="invisible">{money(top, true)}</span>
              {ticks.map((tick) => (
                <span
                  key={tick}
                  className="absolute right-0 -translate-y-1/2"
                  style={{ top: `${100 - (tick / top) * 100}%` }}
                >
                  {money(tick, true)}
                </span>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <div
                role="slider"
                tabIndex={0}
                aria-label={`${title} by day`}
                aria-valuemin={0}
                aria-valuemax={last}
                aria-valuenow={index ?? last}
                aria-valuetext={`${day(points[index ?? last].date)}: ${money(points[index ?? last].value)}${
                  compared ? `, ${previousLabel.toLowerCase()} ${money(points[index ?? last].previous ?? 0)}` : ""
                }`}
                className={cn("relative h-64 touch-pan-y rounded-sm", focusClass)}
                onPointerMove={(event) => {
                  const bounds = event.currentTarget.getBoundingClientRect()
                  moveTo(Math.round(((event.clientX - bounds.left) / bounds.width) * last))
                }}
                onPointerLeave={() => setActive(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) setActive(last)
                }}
                onBlur={() => setActive(null)}
                onKeyDown={(event) => {
                  const current = index ?? last
                  const target = {
                    ArrowLeft: current - 1,
                    ArrowDown: current - 1,
                    ArrowRight: current + 1,
                    ArrowUp: current + 1,
                    PageDown: current - 7,
                    PageUp: current + 7,
                    Home: 0,
                    End: last,
                  }[event.key]
                  if (target === undefined) return
                  event.preventDefault()
                  moveTo(target)
                }}
              >
                {ticks.map((tick) => (
                  <span
                    key={tick}
                    aria-hidden
                    className="absolute inset-x-0 h-px bg-border"
                    style={{ top: `${100 - (tick / top) * 100}%` }}
                  />
                ))}
                <svg
                  aria-hidden
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 size-full overflow-visible"
                >
                  <path
                    d={`${linePath(points.map(({ value }) => value), top)}L100,100L0,100Z`}
                    className="fill-primary/10"
                  />
                  {compared && (
                    <path
                      d={linePath(points.map(({ previous }) => previous ?? 0), top)}
                      fill="none"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                      className="stroke-muted-foreground/70"
                    />
                  )}
                  <path
                    d={linePath(points.map(({ value }) => value), top)}
                    fill="none"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="stroke-primary"
                  />
                </svg>
                {point && index !== null && (
                  <div aria-hidden className="pointer-events-none">
                    <span
                      className="absolute inset-y-0 w-px bg-foreground/40"
                      style={{ left: `${xOf(index)}%` }}
                    />
                    <span
                      className="absolute size-2.5 -translate-1/2 rounded-full bg-primary ring-2 ring-card"
                      style={{ left: `${xOf(index)}%`, top: `${100 - (point.value / top) * 100}%` }}
                    />
                    <div
                      className="absolute top-0 z-10 w-max rounded-xl border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg"
                      style={{
                        left: `${xOf(index)}%`,
                        transform: `translateX(${index > last / 2 ? "calc(-100% - 12px)" : "12px"})`,
                      }}
                    >
                      <p className="text-xs text-muted-foreground">
                        {day(point.date, { weekday: "short" })}
                      </p>
                      <p className="mt-1 flex items-center gap-2">
                        <span className="h-0.5 w-3 rounded-full bg-primary" />
                        <span className="font-semibold">{money(point.value)}</span>
                      </p>
                      {compared && (
                        <p className="flex items-center gap-2">
                          <span className="w-3 border-t-2 border-dashed border-muted-foreground/70" />
                          <span>{money(point.previous ?? 0)}</span>
                          <span className="text-xs text-muted-foreground">before</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div aria-hidden className="relative mt-2 h-5">
                {labelIndexes.map((position, order) => (
                  <span
                    key={position}
                    className={cn(
                      "absolute whitespace-nowrap",
                      order % 2 === 1 && "max-sm:hidden",
                      position === 0
                        ? ""
                        : position === last
                          ? "-translate-x-full"
                          : "-translate-x-1/2"
                    )}
                    style={{ left: `${xOf(position)}%` }}
                  >
                    {day(points[position].date)}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {compared && (
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <li className="flex items-center gap-2">
                <span aria-hidden className="h-0.5 w-4 rounded-full bg-primary" />
                {currentLabel}
              </li>
              <li className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="w-4 border-t-2 border-dashed border-muted-foreground/70"
                />
                {previousLabel}
              </li>
            </ul>
          )}
        </>
      )}
    </section>
  )
}
