"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type AreaTrendPoint = {
  label: string
  value: number
}

export type AreaTrendCardProps = Omit<React.ComponentProps<"figure">, "children"> & {
  title: string
  value: string
  delta?: number
  deltaLabel?: string
  data: AreaTrendPoint[]
  color?: string
  unit?: string
  height?: number
}

export function AreaTrendCard({
  title,
  value,
  delta,
  deltaLabel,
  data,
  color = "#2563eb",
  unit = "",
  height = 96,
  className,
  ...props
}: AreaTrendCardProps) {
  const [hoverIndex, setHoverIndex] = React.useState<number | null>(null)
  const reducedMotion = useReducedMotion()
  const gradientId = React.useId()
  const vbW = 320
  const vbH = height
  const padX = 6
  const padY = 8

  const values = data.map((d) => d.value)
  const min = Math.min(...values, 0)
  const max = Math.max(...values, 1)
  const span = Math.max(1, max - min)

  const coords = data.map((point, index) => {
    const x =
      data.length > 1
        ? padX + (index / (data.length - 1)) * (vbW - padX * 2)
        : vbW / 2
    const y = padY + (1 - (point.value - min) / span) * (vbH - padY * 2)
    return { x, y, point }
  })

  const linePath = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ")

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${vbH} L ${coords[0].x.toFixed(1)} ${vbH} Z`
      : ""

  const activePoint = hoverIndex !== null ? coords[hoverIndex] : null
  const isPositive = (delta ?? 0) >= 0

  return (
    <figure
      data-slot="area-trend-card"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-muted-foreground">{title}</div>
          <div aria-live="polite" className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
            {activePoint ? `${activePoint.point.value.toLocaleString()}${unit}` : value}
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {activePoint ? activePoint.point.label : deltaLabel ?? "Current period"}
          </div>
        </div>

        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-xs font-medium tabular-nums",
              isPositive
                ? "bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
                : "bg-red-500/14 text-red-700 dark:text-red-300"
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="size-3.5" aria-hidden />
            ) : (
              <ArrowDownRight className="size-3.5" aria-hidden />
            )}
            {Math.abs(delta)}%
          </span>
        )}
      </div>

      <div className="mt-4">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          role="img"
          aria-label={`${title} trend sparkline`}
          onMouseLeave={() => setHoverIndex(null)}
          onMouseMove={(event) => {
            if (coords.length === 0) return
            const rect = event.currentTarget.getBoundingClientRect()
            const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
            setHoverIndex(Math.round(ratio * (coords.length - 1)))
          }}
          className="block h-auto w-full cursor-crosshair overflow-visible"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {areaPath && (
            <motion.path
              d={areaPath}
              fill={`url(#${gradientId})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.45, delay: reducedMotion ? 0 : 0.1, ease: [0.23, 1, 0.32, 1] }}
            />
          )}
          {linePath && (
            <motion.path
              d={linePath}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={reducedMotion ? { opacity: 0 } : { pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.62, ease: [0.23, 1, 0.32, 1] }}
            />
          )}
          <AnimatePresence>
            {activePoint && (
              <motion.g
                key="crosshair"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <motion.line
                  y1={0}
                  y2={vbH}
                  stroke={color}
                  strokeOpacity={0.35}
                  strokeDasharray="2 3"
                  animate={{ x1: activePoint.x, x2: activePoint.x }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 36 }
                  }
                />
                <motion.circle
                  r={4}
                  fill={color}
                  stroke="var(--background)"
                  strokeWidth={2}
                  animate={{ cx: activePoint.x, cy: activePoint.y }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 460, damping: 36 }
                  }
                />
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>
    </figure>
  )
}
