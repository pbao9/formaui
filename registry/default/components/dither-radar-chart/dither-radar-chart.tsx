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

export type DitherRadarAxis = {
  key: string
  label: string
  max?: number
}

export type DitherRadarSeries = {
  key: string
  label: string
  values: Record<string, number>
  color?: string
}

export type DitherRadarChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  axes: DitherRadarAxis[]
  series: DitherRadarSeries[]
  title?: string
  subtitle?: string
  rings?: number
  maxValue?: number
  pitch?: number
  size?: number
  unit?: string
  formatValue?: (value: number) => string
}

type Point2D = {
  x: number
  y: number
}

function isPointInPolygon(px: number, py: number, polygon: Point2D[]): boolean {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x
    const yi = polygon[i].y
    const xj = polygon[j].x
    const yj = polygon[j].y
    const intersects =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi
    if (intersects) inside = !inside
  }
  return inside
}

export function DitherRadarChart({
  axes,
  series,
  title,
  subtitle,
  rings = 4,
  maxValue = 100,
  pitch = 4,
  size = 300,
  unit = "",
  formatValue = formatCompactNumber,
  className,
  ...props
}: DitherRadarChartProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [activeAxisIndex, setActiveAxisIndex] = React.useState<number | null>(null)
  const [activeSeriesKey, setActiveSeriesKey] = React.useState<string | null>(null)
  const [hiddenKeys, setHiddenKeys] = React.useState<Set<string>>(() => new Set())
  const prevMatrixRef = React.useRef<number[][]>([])
  const initializedRef = React.useRef(false)
  const reducedMotion = useReducedMotion()

  const clampedSeries = React.useMemo(
    () =>
      series.slice(0, 2).map((s, idx) => ({
        ...s,
        resolvedColor: resolveColor(s.color, idx),
        hidden: hiddenKeys.has(s.key),
      })),
    [series, hiddenKeys]
  )

  const normalizedMatrix = React.useMemo(
    () =>
      clampedSeries.map((s) =>
        axes.map((axis) => {
          if (s.hidden) return 0
          const axisMax = Math.max(1, axis.max ?? maxValue)
          const raw = Math.max(0, s.values[axis.key] ?? 0)
          return Math.min(1, raw / axisMax)
        })
      ),
    [clampedSeries, axes, maxValue]
  )

  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.33
  const labelRadius = size * 0.435

  const drawFrame = React.useCallback(
    (ratiosMatrix: number[][], hoverAxis: number | null, hoverSeries: string | null, reveal = 1) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const setup = setupCrispCanvas(canvas, size, size)
      if (!setup) return
      const { ctx, dpr } = setup
      const step = snapPitch(pitch, dpr)
      const axisCount = axes.length
      if (axisCount < 3) return

      const isDark = document.documentElement.classList.contains("dark")
      const webStroke = isDark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.13)"
      const activeSpokeStroke = isDark ? "rgba(255,255,255,0.42)" : "rgba(15,23,42,0.38)"

      ctx.save()
      for (let ring = 1; ring <= rings; ring++) {
        const ringR = (radius * ring) / rings
        ctx.beginPath()
        for (let i = 0; i < axisCount; i++) {
          const angle = -Math.PI / 2 + (i * Math.PI * 2) / axisCount
          const x = cx + Math.cos(angle) * ringR
          const y = cy + Math.sin(angle) * ringR
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.strokeStyle = webStroke
        ctx.lineWidth = ring === rings ? 1.25 : 1
        ctx.setLineDash(ring === rings ? [] : [2, 3])
        ctx.stroke()
      }

      ctx.setLineDash([])
      for (let i = 0; i < axisCount; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI * 2) / axisCount
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius)
        ctx.strokeStyle = hoverAxis === i ? activeSpokeStroke : webStroke
        ctx.lineWidth = hoverAxis === i ? 1.5 : 1
        ctx.stroke()
      }
      ctx.restore()

      const cols = Math.ceil(size / step)
      const rows = Math.ceil(size / step)

      clampedSeries.forEach((s, sIdx) => {
        const ratios = ratiosMatrix[sIdx]
        if (!ratios || ratios.every((v) => v <= 0.001)) return

        const polygon: Point2D[] = axes.map((_, aIdx) => {
          const angle = -Math.PI / 2 + (aIdx * Math.PI * 2) / axisCount
          const r = radius * ratios[aIdx] * reveal
          return {
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r,
          }
        })

        let minX = size
        let maxX = 0
        let minY = size
        let maxY = 0
        for (const pt of polygon) {
          if (pt.x < minX) minX = pt.x
          if (pt.x > maxX) maxX = pt.x
          if (pt.y < minY) minY = pt.y
          if (pt.y > maxY) maxY = pt.y
        }

        const startCol = Math.max(0, Math.floor(minX / step))
        const endCol = Math.min(cols - 1, Math.ceil(maxX / step))
        const startRow = Math.max(0, Math.floor(minY / step))
        const endRow = Math.min(rows - 1, Math.ceil(maxY / step))

        const isDimmed = hoverSeries !== null && hoverSeries !== s.key
        const isFocused = hoverSeries === s.key

        ctx.fillStyle = s.resolvedColor
        for (let r = startRow; r <= endRow; r++) {
          const y = r * step + step / 2
          for (let c = startCol; c <= endCol; c++) {
            const x = c * step + step / 2
            if (!isPointInPolygon(x, y, polygon)) continue
            const distT = Math.min(1, Math.hypot(x - cx, y - cy) / Math.max(1, radius))
            let density = 0.24 + distT * 0.44
            if (clampedSeries.length > 1) density *= 0.84
            if (isDimmed) density *= 0.32
            if (isFocused) density = Math.min(0.92, density + 0.16)
            if (shouldFillDitherCell(c + sIdx * 2, r + sIdx * 2, density)) {
              ctx.fillRect(c * step, r * step, step, step)
            }
          }
        }

        ctx.save()
        ctx.globalAlpha = isDimmed ? 0.35 : 1
        ctx.beginPath()
        polygon.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y)
          else ctx.lineTo(pt.x, pt.y)
        })
        ctx.closePath()
        ctx.strokeStyle = s.resolvedColor
        ctx.lineWidth = isFocused ? 2.25 : 1.75
        ctx.lineJoin = "round"
        ctx.stroke()

        polygon.forEach((pt, aIdx) => {
          const isAxisActive = hoverAxis === aIdx
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, isAxisActive ? 4.5 : 2.75, 0, Math.PI * 2)
          ctx.fillStyle = s.resolvedColor
          ctx.fill()
          if (isAxisActive) {
            ctx.strokeStyle = isDark ? "#09090b" : "#ffffff"
            ctx.lineWidth = 1.75
            ctx.stroke()
          }
        })
        ctx.restore()
      })
    },
    [axes, clampedSeries, cx, cy, pitch, radius, rings, size]
  )

  React.useEffect(() => {
    const nextMatrix = normalizedMatrix
    const prevMatrix = prevMatrixRef.current
    const sameShape =
      prevMatrix.length === nextMatrix.length &&
      prevMatrix.every((row, i) => row.length === nextMatrix[i]?.length)
    const fromMatrix = sameShape ? prevMatrix : nextMatrix

    if (prefersReducedMotion()) {
      initializedRef.current = true
      prevMatrixRef.current = nextMatrix
      drawFrame(nextMatrix, activeAxisIndex, activeSeriesKey, 1)
      return
    }

    if (!initializedRef.current) {
      initializedRef.current = true
      prevMatrixRef.current = nextMatrix
      let rafId = 0
      const start = performance.now()
      const duration = 560
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        drawFrame(nextMatrix, activeAxisIndex, activeSeriesKey, easeOutQuart(t))
        if (t < 1) rafId = window.requestAnimationFrame(tick)
      }
      rafId = window.requestAnimationFrame(tick)
      return () => window.cancelAnimationFrame(rafId)
    }

    let rafId = 0
    const start = performance.now()
    const duration = 260
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = easeInOutCubic(t)
      const current = nextMatrix.map((row, sIdx) =>
        row.map((target, aIdx) => {
          const from = fromMatrix[sIdx]?.[aIdx] ?? 0
          return from + (target - from) * eased
        })
      )
      drawFrame(current, activeAxisIndex, activeSeriesKey, 1)
      if (t < 1) rafId = window.requestAnimationFrame(tick)
      else prevMatrixRef.current = nextMatrix
    }
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [normalizedMatrix, activeAxisIndex, activeSeriesKey, drawFrame])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (axes.length < 3) return
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX - rect.left - cx
    const dy = event.clientY - rect.top - cy
    const dist = Math.hypot(dx, dy)
    if (dist > radius * 1.18) {
      setActiveAxisIndex(null)
      return
    }
    let angle = Math.atan2(dy, dx) + Math.PI / 2
    if (angle < 0) angle += Math.PI * 2
    const sector = (Math.PI * 2) / axes.length
    const idx = Math.round(angle / sector) % axes.length
    setActiveAxisIndex(idx)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (axes.length === 0) return
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault()
      setActiveAxisIndex((prev) => (prev === null ? 0 : (prev + 1) % axes.length))
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault()
      setActiveAxisIndex((prev) =>
        prev === null ? axes.length - 1 : (prev - 1 + axes.length) % axes.length
      )
    } else if (event.key === "Escape") {
      setActiveAxisIndex(null)
    }
  }

  const toggleSeries = (key: string) => {
    setHiddenKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else if (clampedSeries.length - next.size > 1) {
        next.add(key)
      }
      return next
    })
  }

  const activeAxis = activeAxisIndex !== null ? axes[activeAxisIndex] : null

  return (
    <figure
      data-slot="dither-radar-chart"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>
        <div aria-live="polite" className="font-mono text-xs text-muted-foreground tabular-nums">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeAxis ? activeAxis.key : "idle"}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="inline-block"
            >
              {activeAxis
                ? `${activeAxis.label}: ${clampedSeries
                    .filter((s) => !s.hidden)
                    .map((s) => `${s.label} ${formatValue(s.values[activeAxis.key] ?? 0)}${unit}`)
                    .join(" · ")}`
                : `${axes.length} axes · ${clampedSeries.filter((s) => !s.hidden).length} ${
                    clampedSeries.filter((s) => !s.hidden).length === 1 ? "series" : "series"
                  }`}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col items-center gap-5">
        <div
          role="group"
          tabIndex={0}
          aria-label={`${title ?? "Dither radar chart"}. Use arrow keys to inspect axes.`}
          onKeyDown={handleKeyDown}
          className="relative shrink-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          style={{ width: size, height: size }}
        >
          <canvas
            ref={canvasRef}
            width={size}
            height={size}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setActiveAxisIndex(null)}
            className="block cursor-crosshair"
            style={{ width: size, height: size }}
          />

          {axes.map((axis, idx) => {
            const angle = -Math.PI / 2 + (idx * Math.PI * 2) / axes.length
            const lx = cx + Math.cos(angle) * labelRadius
            const ly = cy + Math.sin(angle) * labelRadius
            const isActive = activeAxisIndex === idx
            return (
              <button
                key={axis.key}
                type="button"
                onMouseEnter={() => setActiveAxisIndex(idx)}
                onMouseLeave={() => setActiveAxisIndex(null)}
                onFocus={() => setActiveAxisIndex(idx)}
                onBlur={() => setActiveAxisIndex(null)}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-md px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
                style={{ left: lx, top: ly }}
              >
                {axis.label}
              </button>
            )
          })}

          <AnimatePresence>
            {activeAxis && activeAxisIndex !== null && (
              <motion.div
                key={activeAxis.key}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 4 }}
                transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                className="pointer-events-none absolute right-2 bottom-2 z-10 rounded-xl border bg-popover/95 px-2.5 py-2 text-xs text-popover-foreground shadow-sm backdrop-blur-xs"
              >
                <div className="mb-1 font-medium">{activeAxis.label}</div>
                <div className="space-y-0.5">
                  {clampedSeries
                    .filter((s) => !s.hidden)
                    .map((s) => (
                      <div key={s.key} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <span
                            aria-hidden
                            className="size-2 rounded-xs"
                            style={{ backgroundColor: s.resolvedColor }}
                          />
                          {s.label}
                        </span>
                        <span className="font-mono font-medium tabular-nums">
                          {formatValue(s.values[activeAxis.key] ?? 0)}
                          {unit}
                        </span>
                      </div>
                    ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ul className="flex flex-wrap items-center justify-center gap-2" aria-label="Series legend">
          {clampedSeries.map((s) => {
            const isDimmed = s.hidden
            return (
              <li key={s.key}>
                <motion.button
                  type="button"
                  aria-pressed={!s.hidden}
                  whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.12 }}
                  onClick={() => toggleSeries(s.key)}
                  onMouseEnter={() => setActiveSeriesKey(s.key)}
                  onMouseLeave={() => setActiveSeriesKey(null)}
                  onFocus={() => setActiveSeriesKey(s.key)}
                  onBlur={() => setActiveSeriesKey(null)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    activeSeriesKey === s.key && "bg-muted",
                    isDimmed && "opacity-45"
                  )}
                >
                  <span
                    aria-hidden
                    className="size-3 shrink-0 rounded-[3px] border border-foreground/10"
                    style={{
                      backgroundImage: `url("${createDitherSwatchDataUrl(s.resolvedColor)}")`,
                      backgroundSize: "cover",
                    }}
                  />
                  <span>{s.label}</span>
                </motion.button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="sr-only">
        <table>
          <caption>{title ?? "Dither Radar Chart data"}</caption>
          <thead>
            <tr>
              <th>Axis</th>
              {clampedSeries.map((s) => (
                <th key={s.key}>{s.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {axes.map((axis) => (
              <tr key={axis.key}>
                <th>{axis.label}</th>
                {clampedSeries.map((s) => (
                  <td key={s.key}>
                    {formatValue(s.values[axis.key] ?? 0)}
                    {unit}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
