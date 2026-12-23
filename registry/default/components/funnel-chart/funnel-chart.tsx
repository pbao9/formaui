"use client"

import * as React from "react"
import { cn } from "cn"
import { motion, useReducedMotion } from "motion/react"

export type FunnelStage = {
  id: string
  label: string
  value: number
  color?: string
}

export type FunnelChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  stages: FunnelStage[]
  title?: string
  subtitle?: string
  unit?: string
  height?: number
}

const defaultPalette = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#8b5cf6"]

export function FunnelChart({
  stages,
  title,
  subtitle,
  unit = "",
  height = 220,
  className,
  ...props
}: FunnelChartProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const reducedMotion = useReducedMotion()
  const maxVal = Math.max(1, stages[0]?.value ?? 1)
  const vbW = 640
  const vbH = height
  const padY = 24
  const usableH = vbH - padY * 2
  const segW = stages.length > 0 ? vbW / stages.length : vbW

  const yBounds = (val: number) => {
    const ratio = Math.max(0.08, Math.min(1, val / maxVal))
    const h = ratio * usableH
    const top = padY + (usableH - h) / 2
    return { top, bottom: top + h }
  }

  return (
    <figure
      data-slot="funnel-chart"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      {(title || subtitle) && (
        <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
            {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
          </div>
          {stages.length > 1 && (
            <div className="font-mono text-xs text-muted-foreground tabular-nums">
              Overall: {Math.round(((stages[stages.length - 1].value ?? 0) / maxVal) * 100)}%
            </div>
          )}
        </figcaption>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          role="img"
          aria-label={title ?? "Conversion funnel chart"}
          className="h-auto w-full min-w-[420px]"
        >
          {stages.map((stage, i) => {
            const x0 = i * segW
            const x1 = (i + 1) * segW
            const curr = yBounds(stage.value)
            const nextVal = i < stages.length - 1 ? stages[i + 1].value : stage.value * 0.88
            const next = yBounds(nextVal)
            const cx = (x0 + x1) / 2
            const color = stage.color ?? defaultPalette[i % defaultPalette.length]
            const dimmed = activeIndex !== null && activeIndex !== i

            const d = [
              `M ${x0} ${curr.top}`,
              `C ${cx} ${curr.top}, ${cx} ${next.top}, ${x1} ${next.top}`,
              `L ${x1} ${next.bottom}`,
              `C ${cx} ${next.bottom}, ${cx} ${curr.bottom}, ${x0} ${curr.bottom}`,
              "Z",
            ].join(" ")

            return (
              <motion.g
                key={stage.id}
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.9 }}
                animate={{ opacity: dimmed ? 0.32 : 0.92, scaleY: 1 }}
                transition={{
                  opacity: { duration: 0.18, ease: [0.23, 1, 0.32, 1] },
                  scaleY: {
                    duration: 0.42,
                    delay: reducedMotion ? 0 : i * 0.055,
                    ease: [0.23, 1, 0.32, 1],
                  },
                }}
                style={{ transformOrigin: `${cx}px ${vbH / 2}px` }}
                className="cursor-pointer"
              >
                <path d={d} fill={color} />
                {i > 0 && (
                  <line
                    x1={x0}
                    y1={padY / 2}
                    x2={x0}
                    y2={vbH - padY / 2}
                    stroke="currentColor"
                    strokeOpacity={0.14}
                    strokeDasharray="3 3"
                  />
                )}
              </motion.g>
            )
          })}
        </svg>
      </div>

      <div
        className="mt-4 grid gap-2"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, stages.length)}, minmax(0, 1fr))` }}
      >
        {stages.map((stage, i) => {
          const prev = i > 0 ? stages[i - 1].value : stage.value
          const stepRate = prev > 0 ? Math.round((stage.value / prev) * 100) : 100
          const drop = i > 0 ? 100 - stepRate : 0
          const color = stage.color ?? defaultPalette[i % defaultPalette.length]

          return (
            <motion.button
              key={stage.id}
              type="button"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              transition={{
                duration: 0.28,
                delay: reducedMotion ? 0 : i * 0.045,
                ease: [0.23, 1, 0.32, 1],
              }}
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(i)}
              onBlur={() => setActiveIndex(null)}
              className={cn(
                "cursor-pointer rounded-xl border p-2.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                activeIndex === i && "bg-muted"
              )}
            >
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="truncate">{stage.label}</span>
              </div>
              <div className="mt-1 font-mono text-base font-semibold tabular-nums">
                {stage.value.toLocaleString()}
                {unit}
              </div>
              <div className="mt-1 text-[11px] font-mono tabular-nums text-muted-foreground">
                {i === 0 ? "100% entry" : `${stepRate}% kept · -${drop}%`}
              </div>
            </motion.button>
          )
        })}
      </div>
    </figure>
  )
}
