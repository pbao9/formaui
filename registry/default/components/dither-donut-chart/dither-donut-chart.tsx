"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import {
  createDitherSwatchDataUrl,
  easeInOutCubic,
  easeOutQuart,
  formatCompactNumber,
  prefersReducedMotion,
  resolveColor,
  setupCrispCanvas,
  shouldFillDitherCell,
  snapPitch,
} from "@/components/forma-ui/dither-engine"

export type DitherDonutDatum = {
  id: string
  label: string
  value: number
  color?: string
}

export type DitherDonutChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  data: DitherDonutDatum[]
  title?: string
  subtitle?: string
  totalLabel?: string
  unit?: string
  pitch?: number
  size?: number
  thickness?: number
  formatValue?: (value: number) => string
}

export function DitherDonutChart({
  data,
  title,
  subtitle,
  totalLabel = "Total",
  unit = "",
  pitch = 4,
  size = 240,
  thickness = 0.36,
  formatValue = formatCompactNumber,
  className,
  ...props
}: DitherDonutChartProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const [hiddenIds, setHiddenIds] = React.useState<Set<string>>(() => new Set())
  const prevValuesRef = React.useRef<number[]>(data.map((d) => Math.max(0, d.value)))
  const initializedRef = React.useRef(false)
  const reducedMotion = useReducedMotion()

  const visibleData = React.useMemo(
    () =>
      data.map((item, idx) => ({
        ...item,
        resolvedColor: resolveColor(item.color, idx),
        effectiveValue: hiddenIds.has(item.id) ? 0 : Math.max(0, item.value),
      })),
    [data, hiddenIds]
  )

  const total = React.useMemo(
    () => visibleData.reduce((acc, item) => acc + item.effectiveValue, 0),
    [visibleData]
  )

  const drawFrame = React.useCallback(
    (values: number[], highlight: number | null, sweepProgress = 1) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const setup = setupCrispCanvas(canvas, size, size)
      if (!setup) return
      const { ctx, dpr } = setup
      const step = snapPitch(pitch, dpr)
      const cx = size / 2
      const cy = size / 2
      const outerR = size * 0.45
      const innerR = outerR * (1 - Math.min(0.65, Math.max(0.18, thickness)))
      const sum = values.reduce((a, b) => a + b, 0)
      if (sum <= 0 || sweepProgress <= 0.001) return

      const maxSweep = Math.PI * 2 * Math.min(1, sweepProgress)
      const slices: { start: number; end: number; color: string; index: number }[] = []
      let cursor = -Math.PI / 2
      for (let i = 0; i < values.length; i++) {
        const share = values[i] / sum
        const sweep = share * maxSweep
        if (sweep > 0.0001) {
          slices.push({
            start: cursor,
            end: cursor + sweep,
            color: visibleData[i]?.resolvedColor ?? resolveColor(undefined, i),
            index: i,
          })
        }
        cursor += sweep
      }

      const gapAngle = slices.length > 1 ? 0.025 : 0
      const cols = Math.ceil(size / step)
      const rows = Math.ceil(size / step)

      for (let r = 0; r < rows; r++) {
        const y = r * step + step / 2
        const dy = y - cy
        for (let c = 0; c < cols; c++) {
          const x = c * step + step / 2
          const dx = x - cx
          const dist = Math.hypot(dx, dy)
          if (dist < innerR || dist > outerR) continue

          let angle = Math.atan2(dy, dx)
          if (angle < -Math.PI / 2) angle += Math.PI * 2

          let hit: (typeof slices)[number] | null = null
          for (const slice of slices) {
            if (angle >= slice.start + gapAngle / 2 && angle <= slice.end - gapAngle / 2) {
              hit = slice
              break
            }
          }
          if (!hit) continue

          const verticalT = Math.max(0, Math.min(1, (y - (cy - outerR)) / (outerR * 2)))
          const radialT = (dist - innerR) / (outerR - innerR)
          let density = 0.88 - verticalT * 0.46 + (1 - Math.abs(radialT - 0.5) * 2) * 0.1
          if (highlight !== null && hit.index !== highlight) {
            density *= 0.35
          }
          if (highlight !== null && hit.index === highlight) {
            density = Math.min(0.98, density + 0.14)
          }

          if (shouldFillDitherCell(c, r, density)) {
            ctx.fillStyle = hit.color
            ctx.fillRect(c * step, r * step, step, step)
          }
        }
      }
    },
    [pitch, size, thickness, visibleData]
  )

  React.useEffect(() => {
    const nextValues = visibleData.map((d) => d.effectiveValue)
    const fromValues =
      prevValuesRef.current.length === nextValues.length ? prevValuesRef.current : nextValues

    if (prefersReducedMotion()) {
      initializedRef.current = true
      prevValuesRef.current = nextValues
      drawFrame(nextValues, activeIndex, 1)
      return
    }

    if (!initializedRef.current) {
      initializedRef.current = true
      prevValuesRef.current = nextValues
      let rafId = 0
      const start = performance.now()
      const duration = 560

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        drawFrame(nextValues, activeIndex, easeOutQuart(t))
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick)
        }
      }

      rafId = window.requestAnimationFrame(tick)
      return () => window.cancelAnimationFrame(rafId)
    }

    let rafId = 0
    const start = performance.now()
    const duration = 280

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = easeInOutCubic(t)
      const current = nextValues.map((target, i) => fromValues[i] + (target - fromValues[i]) * eased)
      drawFrame(current, activeIndex, 1)
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        prevValuesRef.current = nextValues
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [visibleData, activeIndex, drawFrame])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const cx = size / 2
    const cy = size / 2
    const outerR = size * 0.45
    const innerR = outerR * (1 - Math.min(0.65, Math.max(0.18, thickness)))
    const dist = Math.hypot(x - cx, y - cy)
    if (dist < innerR || dist > outerR || total <= 0) {
      setActiveIndex(null)
      return
    }

    let angle = Math.atan2(y - cy, x - cx)
    if (angle < -Math.PI / 2) angle += Math.PI * 2
    let cursor = -Math.PI / 2
    for (let i = 0; i < visibleData.length; i++) {
      const sweep = (visibleData[i].effectiveValue / total) * Math.PI * 2
      if (angle >= cursor && angle <= cursor + sweep) {
        setActiveIndex(i)
        return
      }
      cursor += sweep
    }
    setActiveIndex(null)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (visibleData.length === 0) return
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % visibleData.length))
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex((prev) =>
        prev === null ? visibleData.length - 1 : (prev - 1 + visibleData.length) % visibleData.length
      )
    } else if (event.key === "Escape") {
      setActiveIndex(null)
    }
  }

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else if (next.size < data.length - 1) next.add(id)
      return next
    })
  }

  const activeDatum = activeIndex !== null ? visibleData[activeIndex] : null
  const activeShare =
    activeDatum && total > 0 ? Math.round((activeDatum.effectiveValue / total) * 100) : null

  return (
    <figure
      data-slot="dither-donut-chart"
      className={cn(
        "rounded-2xl border bg-card p-5 text-card-foreground",
        className
      )}
      {...props}
    >
      {(title || subtitle) && (
        <figcaption className="mb-4 space-y-0.5">
          {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </figcaption>
      )}

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <div
          role="group"
          tabIndex={0}
          aria-label={`${title ?? "Dither donut chart"}. Use arrow keys to inspect slices.`}
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
          className="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          style={{ width: size, height: size }}
        >
          <canvas
            ref={canvasRef}
            width={size}
            height={size}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setActiveIndex(null)}
            className="block cursor-crosshair"
            style={{ width: size, height: size }}
          />
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeDatum ? activeDatum.id : "total"}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                className="flex flex-col items-center"
              >
                <span className="max-w-28 truncate text-[11px] font-medium text-muted-foreground">
                  {activeDatum ? activeDatum.label : totalLabel}
                </span>
                <span className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums">
                  {activeDatum
                    ? `${formatValue(activeDatum.effectiveValue)}${unit}`
                    : `${formatValue(total)}${unit}`}
                </span>
                {activeShare !== null && (
                  <span className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                    {activeShare}% share
                  </span>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <ul className="w-full min-w-0 flex-1 space-y-1.5" aria-label="Series">
          {visibleData.map((item, idx) => {
            const hidden = hiddenIds.has(item.id)
            const share = total > 0 && !hidden ? Math.round((item.effectiveValue / total) * 100) : 0
            const isHighlighted = activeIndex === idx
            return (
              <motion.li
                key={item.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.24,
                  delay: reducedMotion ? 0 : idx * 0.035,
                  ease: [0.23, 1, 0.32, 1],
                }}
              >
                <motion.button
                  type="button"
                  aria-pressed={!hidden}
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ duration: 0.12 }}
                  onMouseEnter={() => !hidden && setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onClick={() => toggleSeries(item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isHighlighted && "bg-muted",
                    hidden && "opacity-45"
                  )}
                >
                  <span
                    aria-hidden
                    className="size-3.5 shrink-0 rounded-[3px] border border-foreground/10"
                    style={{
                      backgroundImage: `url("${createDitherSwatchDataUrl(item.resolvedColor)}")`,
                      backgroundSize: "cover",
                    }}
                  />
                  <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                  <span className="font-mono text-foreground tabular-nums">
                    {formatValue(item.value)}
                    {unit}
                  </span>
                  <span className="w-9 text-right font-mono text-muted-foreground tabular-nums">
                    {share}%
                  </span>
                </motion.button>
              </motion.li>
            )
          })}
        </ul>
      </div>

      <div className="sr-only">
        <table>
          <caption>{title ?? "Dither Donut Chart data"}</caption>
          <thead>
            <tr>
              <th>Label</th>
              <th>Value</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            {visibleData.map((item) => (
              <tr key={item.id}>
                <th>{item.label}</th>
                <td>
                  {formatValue(item.value)}
                  {unit}
                </td>
                <td>{total > 0 ? `${Math.round((item.effectiveValue / total) * 100)}%` : "0%"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
