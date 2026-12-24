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

export type DitherPieDatum = {
  id: string
  label: string
  value: number
  color?: string
}

export type DitherPieChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  data: DitherPieDatum[]
  title?: string
  subtitle?: string
  pitch?: number
  size?: number
  unit?: string
  showDial?: boolean
  formatValue?: (value: number) => string
}

export function DitherPieChart({
  data,
  title,
  subtitle,
  pitch = 4,
  size = 248,
  unit = "",
  showDial = true,
  formatValue = formatCompactNumber,
  className,
  ...props
}: DitherPieChartProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const prevValuesRef = React.useRef<number[]>(data.map((d) => Math.max(0, d.value)))
  const initializedRef = React.useRef(false)
  const reducedMotion = useReducedMotion()

  const resolvedData = React.useMemo(
    () =>
      data.map((item, idx) => ({
        ...item,
        resolvedColor: resolveColor(item.color, idx),
        safeValue: Math.max(0, item.value),
      })),
    [data]
  )

  const total = React.useMemo(
    () => resolvedData.reduce((sum, item) => sum + item.safeValue, 0),
    [resolvedData]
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
      const radius = size * (showDial ? 0.38 : 0.44)
      const dialR = size * 0.45
      const sum = values.reduce((a, b) => a + b, 0)
      if (sum <= 0 || sweepProgress <= 0.001) return

      const isDark = document.documentElement.classList.contains("dark")

      if (showDial) {
        ctx.save()
        ctx.strokeStyle = isDark ? "rgba(255,255,255,0.18)" : "rgba(15,23,42,0.18)"
        ctx.setLineDash([2, 4])
        ctx.beginPath()
        ctx.arc(cx, cy, dialR, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])

        for (let k = 0; k < 4; k++) {
          const ang = (k * Math.PI) / 2 - Math.PI / 2
          ctx.beginPath()
          ctx.moveTo(cx + Math.cos(ang) * (dialR - 4), cy + Math.sin(ang) * (dialR - 4))
          ctx.lineTo(cx + Math.cos(ang) * (dialR + 5), cy + Math.sin(ang) * (dialR + 5))
          ctx.stroke()
        }
        ctx.restore()
      }

      const maxSweep = Math.PI * 2 * Math.min(1, sweepProgress)
      const slices: { start: number; end: number; mid: number; color: string; index: number }[] = []
      let cursor = -Math.PI / 2
      for (let i = 0; i < values.length; i++) {
        const sweep = (values[i] / sum) * maxSweep
        if (sweep > 0.0001) {
          slices.push({
            start: cursor,
            end: cursor + sweep,
            mid: cursor + sweep / 2,
            color: resolvedData[i]?.resolvedColor ?? resolveColor(undefined, i),
            index: i,
          })
        }
        cursor += sweep
      }

      const cols = Math.ceil(size / step)
      const rows = Math.ceil(size / step)
      for (let r = 0; r < rows; r++) {
        const y = r * step + step / 2
        const dy = y - cy
        for (let c = 0; c < cols; c++) {
          const x = c * step + step / 2
          const dx = x - cx
          const dist = Math.hypot(dx, dy)
          if (dist > radius) continue

          let angle = Math.atan2(dy, dx)
          if (angle < -Math.PI / 2) angle += Math.PI * 2

          let hit: (typeof slices)[number] | null = null
          for (const slice of slices) {
            if (angle >= slice.start && angle <= slice.end) {
              hit = slice
              break
            }
          }
          if (!hit) continue

          const radialT = dist / radius
          let density = 0.42 + radialT * 0.52
          if (highlight !== null && hit.index !== highlight) density *= 0.34
          if (highlight !== null && hit.index === highlight) density = Math.min(0.98, density + 0.16)

          if (shouldFillDitherCell(c, r, density)) {
            ctx.fillStyle = hit.color
            ctx.fillRect(c * step, r * step, step, step)
          }
        }
      }
    },
    [pitch, resolvedData, showDial, size]
  )

  React.useEffect(() => {
    const nextValues = resolvedData.map((d) => d.safeValue)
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
        if (t < 1) rafId = window.requestAnimationFrame(tick)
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
      if (t < 1) rafId = window.requestAnimationFrame(tick)
      else prevValuesRef.current = nextValues
    }
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [resolvedData, activeIndex, drawFrame])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - rect.left - size / 2
    const dy = event.clientY - rect.top - size / 2
    const radius = size * (showDial ? 0.38 : 0.44)
    if (Math.hypot(dx, dy) > radius || total <= 0) {
      setActiveIndex(null)
      return
    }
    let angle = Math.atan2(dy, dx)
    if (angle < -Math.PI / 2) angle += Math.PI * 2
    let cursor = -Math.PI / 2
    for (let i = 0; i < resolvedData.length; i++) {
      const sweep = (resolvedData[i].safeValue / total) * Math.PI * 2
      if (angle >= cursor && angle <= cursor + sweep) {
        setActiveIndex(i)
        return
      }
      cursor += sweep
    }
    setActiveIndex(null)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (resolvedData.length === 0) return
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % resolvedData.length))
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex((prev) =>
        prev === null ? resolvedData.length - 1 : (prev - 1 + resolvedData.length) % resolvedData.length
      )
    } else if (event.key === "Escape") {
      setActiveIndex(null)
    }
  }

  const activeItem = activeIndex !== null ? resolvedData[activeIndex] : null

  return (
    <figure
      data-slot="dither-pie-chart"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <div>
          {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>
        <div aria-live="polite" className="font-mono text-xs text-muted-foreground tabular-nums">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeItem ? activeItem.id : "total"}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="inline-block"
            >
              {activeItem
                ? `${activeItem.label}: ${formatValue(activeItem.safeValue)}${unit} (${Math.round((activeItem.safeValue / Math.max(1, total)) * 100)}%)`
                : `Total: ${formatValue(total)}${unit}`}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div
          role="group"
          tabIndex={0}
          aria-label={`${title ?? "Dither pie chart"}. Use arrow keys to inspect wedges.`}
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
          className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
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
        </div>

        <ul className="w-full min-w-0 flex-1 space-y-1.5" aria-label="Wedges">
          {resolvedData.map((item, idx) => {
            const share = total > 0 ? Math.round((item.safeValue / total) * 100) : 0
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
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ duration: 0.12 }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => setActiveIndex(null)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    activeIndex === idx && "bg-muted"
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
                  <span className="font-mono tabular-nums">
                    {formatValue(item.safeValue)}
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
          <caption>{title ?? "Dither Pie Chart data"}</caption>
          <thead>
            <tr>
              <th>Label</th>
              <th>Value</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            {resolvedData.map((item) => (
              <tr key={item.id}>
                <th>{item.label}</th>
                <td>
                  {formatValue(item.safeValue)}
                  {unit}
                </td>
                <td>{total > 0 ? `${Math.round((item.safeValue / total) * 100)}%` : "0%"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
