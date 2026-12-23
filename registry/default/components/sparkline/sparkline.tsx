"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type SparklinePoint =
  | number
  | {
      value: number
      label?: string
    }

export type SparklineProps = Omit<React.ComponentProps<"div">, "children"> & {
  data: SparklinePoint[]
  height?: number
  color?: string
  strokeWidth?: number
  showArea?: boolean
  showTooltip?: boolean
  showDelta?: boolean
  delta?: number
  smooth?: boolean
  unit?: string
  ariaLabel?: string
  formatValue?: (value: number) => string
}

function defaultFormatValue(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}k`
  return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1)
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ""
  if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[Math.min(points.length - 1, i + 2)]
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

export function Sparkline({
  data,
  height = 40,
  color = "#2563eb",
  strokeWidth = 1.75,
  showArea = true,
  showTooltip = true,
  showDelta = false,
  delta,
  smooth = true,
  unit = "",
  ariaLabel = "Trend sparkline",
  formatValue = defaultFormatValue,
  className,
  ...props
}: SparklineProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const gradientId = React.useId()
  const reducedMotion = useReducedMotion()

  const normalized = React.useMemo(
    () =>
      data.map((item, index) =>
        typeof item === "number"
          ? { value: item, label: `Point ${index + 1}` }
          : { value: item.value, label: item.label ?? `Point ${index + 1}` }
      ),
    [data]
  )

  const computedDelta = React.useMemo(() => {
    if (delta !== undefined) return delta
    if (normalized.length < 2) return null
    const first = normalized[0].value
    const last = normalized[normalized.length - 1].value
    if (first === 0) return last === 0 ? 0 : 100
    return Number((((last - first) / Math.abs(first)) * 100).toFixed(1))
  }, [delta, normalized])

  const vbW = 160
  const vbH = Math.max(24, height)
  const padX = 3
  const padY = 4

  const values = normalized.map((d) => d.value)
  const minVal = values.length > 0 ? Math.min(...values) : 0
  const maxVal = values.length > 0 ? Math.max(...values) : 1
  const span = Math.max(1e-6, maxVal - minVal)

  const coords = normalized.map((point, index) => {
    const x =
      normalized.length > 1
        ? padX + (index / (normalized.length - 1)) * (vbW - padX * 2)
        : vbW / 2
    const y =
      maxVal === minVal
        ? vbH / 2
        : padY + (1 - (point.value - minVal) / span) * (vbH - padY * 2)
    return { x, y, point }
  })

  const linePath = smooth
    ? buildSmoothPath(coords)
    : coords.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ")

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${vbH} L ${coords[0].x.toFixed(1)} ${vbH} Z`
      : ""

  const activePoint = activeIndex !== null ? coords[activeIndex] : null
  const shouldRenderDelta = (showDelta || delta !== undefined) && computedDelta !== null
  const isPositive = (computedDelta ?? 0) >= 0

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!showTooltip || coords.length === 0) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      setActiveIndex((prev) => (prev === null ? 0 : Math.min(coords.length - 1, prev + 1)))
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      setActiveIndex((prev) => (prev === null ? coords.length - 1 : Math.max(0, prev - 1)))
    } else if (event.key === "Escape") {
      setActiveIndex(null)
    }
  }

  return (
    <div
      data-slot="sparkline"
      className={cn("inline-flex w-full items-center gap-2.5", className)}
      {...props}
    >
      <div
        role="img"
        tabIndex={showTooltip ? 0 : undefined}
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        onBlur={() => setActiveIndex(null)}
        className="relative min-w-0 flex-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{ height }}
      >
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          preserveAspectRatio="none"
          onPointerLeave={() => setActiveIndex(null)}
          onPointerMove={(event) => {
            if (!showTooltip || coords.length === 0) return
            const rect = event.currentTarget.getBoundingClientRect()
            if (rect.width <= 0) return
            const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
            setActiveIndex(Math.round(ratio * (coords.length - 1)))
          }}
          className={cn(
            "block size-full overflow-visible",
            showTooltip && "cursor-crosshair"
          )}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.26} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          {showArea && areaPath && (
            <motion.path
              d={areaPath}
              fill={`url(#${gradientId})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.23, 1, 0.32, 1] }}
            />
          )}

          {linePath && (
            <motion.path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              initial={reducedMotion ? { opacity: 0 } : { pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.23, 1, 0.32, 1] }}
            />
          )}

          {activePoint && (
            <g>
              <line
                x1={activePoint.x}
                x2={activePoint.x}
                y1={0}
                y2={vbH}
                stroke={color}
                strokeOpacity={0.35}
                strokeDasharray="2 2"
                vectorEffect="non-scaling-stroke"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r={3.25}
                fill={color}
                stroke="var(--background)"
                strokeWidth={1.5}
              />
            </g>
          )}
        </svg>

        <AnimatePresence>
          {showTooltip && activePoint && (
            <motion.div
              key="tooltip"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.96 }}
              transition={{ duration: 0.12 }}
              className="pointer-events-none absolute -top-8 z-20 -translate-x-1/2 rounded-md border bg-popover px-2 py-0.5 font-mono text-[11px] whitespace-nowrap text-popover-foreground shadow-sm tabular-nums"
              style={{
                left: `${Math.max(14, Math.min(86, (activePoint.x / vbW) * 100))}%`,
              }}
            >
              <span className="text-muted-foreground">{activePoint.point.label}: </span>
              <span className="font-semibold">
                {formatValue(activePoint.point.value)}
                {unit}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {shouldRenderDelta && computedDelta !== null && (
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums",
            isPositive
              ? "bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
              : "bg-red-500/14 text-red-700 dark:text-red-300"
          )}
        >
          {isPositive ? (
            <ArrowUpRight className="size-3" aria-hidden />
          ) : (
            <ArrowDownRight className="size-3" aria-hidden />
          )}
          {Math.abs(computedDelta)}%
        </span>
      )}
    </div>
  )
}
