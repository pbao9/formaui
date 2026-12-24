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

export type DitherBarSeries = {
  key: string
  label: string
  color?: string
}

export type DitherBarDatum = {
  label: string
  values: Record<string, number>
}

export type DitherBarChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  data: DitherBarDatum[]
  series: DitherBarSeries[]
  title?: string
  subtitle?: string
  headline?: string
  mode?: "stacked" | "grouped"
  pitch?: number
  height?: number
  unit?: string
  formatValue?: (value: number) => string
}

export function DitherBarChart({
  data,
  series,
  title,
  subtitle,
  headline,
  mode = "stacked",
  pitch = 4,
  height = 240,
  unit = "",
  formatValue = formatCompactNumber,
  className,
  ...props
}: DitherBarChartProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [width, setWidth] = React.useState(520)
  const [activeIdx, setActiveIdx] = React.useState<number | null>(null)
  const [hiddenKeys, setHiddenKeys] = React.useState<Set<string>>(() => new Set())
  const prevMatrixRef = React.useRef<number[][]>([])
  const initializedRef = React.useRef(false)
  const reducedMotion = useReducedMotion()

  React.useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => setWidth(Math.max(260, Math.floor(el.clientWidth)))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const activeSeries = React.useMemo(
    () =>
      series.map((s, i) => ({
        ...s,
        resolvedColor: resolveColor(s.color, i),
        hidden: hiddenKeys.has(s.key),
      })),
    [series, hiddenKeys]
  )

  const matrix = React.useMemo(
    () =>
      data.map((row) =>
        activeSeries.map((s) => (s.hidden ? 0 : Math.max(0, row.values[s.key] ?? 0)))
      ),
    [data, activeSeries]
  )

  const drawFrame = React.useCallback(
    (valuesMatrix: number[][], hoverIndex: number | null) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const setup = setupCrispCanvas(canvas, width, height)
      if (!setup) return
      const { ctx, dpr } = setup
      const step = snapPitch(pitch, dpr)

      const padTop = 14
      const padBottom = 26
      const padLeft = 40
      const padRight = 12
      const plotW = Math.max(40, width - padLeft - padRight)
      const plotH = Math.max(40, height - padTop - padBottom)

      const visibleIndices = activeSeries
        .map((s, idx) => (!s.hidden ? idx : -1))
        .filter((idx) => idx >= 0)

      let maxVal = 1
      for (const row of valuesMatrix) {
        if (mode === "stacked") {
          const sum = row.reduce((a, b) => a + b, 0)
          if (sum > maxVal) maxVal = sum
        } else {
          for (const val of row) {
            if (val > maxVal) maxVal = val
          }
        }
      }
      maxVal *= 1.1

      const isDark = document.documentElement.classList.contains("dark")
      const gridColor = isDark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.12)"
      const textColor = isDark ? "rgba(255,255,255,0.55)" : "rgba(15,23,42,0.55)"

      ctx.save()
      ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace"
      ctx.fillStyle = textColor
      ctx.textAlign = "right"
      ctx.textBaseline = "middle"

      const ticks = 4
      for (let t = 0; t <= ticks; t++) {
        const ratio = t / ticks
        const y = padTop + plotH * (1 - ratio)
        ctx.strokeStyle = gridColor
        ctx.setLineDash([2, 4])
        ctx.beginPath()
        ctx.moveTo(padLeft, Math.round(y) + 0.5)
        ctx.lineTo(width - padRight, Math.round(y) + 0.5)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillText(formatValue(Math.round(maxVal * ratio)), padLeft - 8, y)
      }

      const count = Math.max(1, valuesMatrix.length)
      const slotW = plotW / count
      const barGroupW = Math.max(step * 2, slotW * 0.66)

      for (let i = 0; i < valuesMatrix.length; i++) {
        const slotLeft = padLeft + i * slotW
        const groupLeft = slotLeft + (slotW - barGroupW) / 2
        const dimmed = hoverIndex !== null && hoverIndex !== i

        if (mode === "stacked") {
          let accHeight = 0
          for (const sIdx of visibleIndices) {
            const val = valuesMatrix[i][sIdx] ?? 0
            if (val <= 0) continue
            const segH = (val / maxVal) * plotH
            const yTop = padTop + plotH - accHeight - segH
            const yBottom = padTop + plotH - accHeight
            const xStart = Math.floor(groupLeft / step) * step
            const xEnd = Math.ceil((groupLeft + barGroupW) / step) * step
            const yStart = Math.floor(yTop / step) * step
            const yEnd = Math.ceil(yBottom / step) * step
            const color = activeSeries[sIdx].resolvedColor

            for (let py = yStart; py < yEnd; py += step) {
              const localT = Math.max(0, Math.min(1, (py - yTop) / Math.max(1, segH)))
              let density = 0.9 - localT * 0.38
              if (dimmed) density *= 0.35
              const rowIdx = Math.round(py / step)
              for (let px = xStart; px < xEnd; px += step) {
                const colIdx = Math.round(px / step)
                if (shouldFillDitherCell(colIdx, rowIdx, density)) {
                  ctx.fillStyle = color
                  ctx.fillRect(px, py, step, step)
                }
              }
            }
            accHeight += segH
          }
        } else {
          const subCount = Math.max(1, visibleIndices.length)
          const subGap = Math.min(4, step)
          const subW = Math.max(step, (barGroupW - subGap * (subCount - 1)) / subCount)
          visibleIndices.forEach((sIdx, order) => {
            const val = valuesMatrix[i][sIdx] ?? 0
            if (val <= 0) return
            const segH = (val / maxVal) * plotH
            const yTop = padTop + plotH - segH
            const subLeft = groupLeft + order * (subW + subGap)
            const xStart = Math.floor(subLeft / step) * step
            const xEnd = Math.ceil((subLeft + subW) / step) * step
            const yStart = Math.floor(yTop / step) * step
            const yEnd = Math.ceil(padTop + plotH)
            const color = activeSeries[sIdx].resolvedColor

            for (let py = yStart; py < yEnd; py += step) {
              const localT = Math.max(0, Math.min(1, (py - yTop) / Math.max(1, segH)))
              let density = 0.9 - localT * 0.42
              if (dimmed) density *= 0.35
              const rowIdx = Math.round(py / step)
              for (let px = xStart; px < xEnd; px += step) {
                const colIdx = Math.round(px / step)
                if (shouldFillDitherCell(colIdx, rowIdx, density)) {
                  ctx.fillStyle = color
                  ctx.fillRect(px, py, step, step)
                }
              }
            }
          })
        }

        ctx.fillStyle = hoverIndex === i ? (isDark ? "#fff" : "#0f172a") : textColor
        ctx.textAlign = "center"
        ctx.textBaseline = "top"
        ctx.fillText(data[i].label, slotLeft + slotW / 2, padTop + plotH + 8)
      }
      ctx.restore()
    },
    [activeSeries, data, formatValue, height, mode, pitch, width]
  )

  React.useEffect(() => {
    const prev = prevMatrixRef.current
    const sameShape =
      prev.length === matrix.length && prev.every((r, i) => r.length === matrix[i].length)

    if (prefersReducedMotion()) {
      initializedRef.current = true
      prevMatrixRef.current = matrix
      drawFrame(matrix, activeIdx)
      return
    }

    if (!initializedRef.current || !sameShape) {
      initializedRef.current = true
      prevMatrixRef.current = matrix
      let rafId = 0
      const start = performance.now()
      const duration = 580
      const rowCount = Math.max(1, matrix.length)

      const tick = (now: number) => {
        const elapsed = now - start
        const globalT = Math.min(1, elapsed / duration)
        const interp = matrix.map((row, r) => {
          const staggerStart = (r / rowCount) * 0.28
          const localT = Math.max(0, Math.min(1, (globalT - staggerStart) / (1 - staggerStart)))
          const eased = easeOutQuart(localT)
          return row.map((target) => target * eased)
        })
        drawFrame(interp, activeIdx)
        if (globalT < 1) {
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
      const interp = matrix.map((row, r) =>
        row.map((target, c) => prev[r][c] + (target - prev[r][c]) * eased)
      )
      drawFrame(interp, activeIdx)
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        prevMatrixRef.current = matrix
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [matrix, activeIdx, drawFrame])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const padLeft = 40
    const padRight = 12
    const plotW = Math.max(40, width - padLeft - padRight)
    if (x < padLeft || x > width - padRight || data.length === 0) {
      setActiveIdx(null)
      return
    }
    const idx = Math.min(data.length - 1, Math.max(0, Math.floor(((x - padLeft) / plotW) * data.length)))
    setActiveIdx(idx)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (data.length === 0) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      setActiveIdx((prev) => (prev === null ? 0 : (prev + 1) % data.length))
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      setActiveIdx((prev) => (prev === null ? data.length - 1 : (prev - 1 + data.length) % data.length))
    } else if (event.key === "Escape") {
      setActiveIdx(null)
    }
  }

  const toggleSeries = (key: string) => {
    setHiddenKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else if (next.size < series.length - 1) next.add(key)
      return next
    })
  }

  const activeDatum = activeIdx !== null ? data[activeIdx] : null

  return (
    <figure
      data-slot="dither-bar-chart"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>
        {headline && <div className="text-lg font-semibold tracking-tight tabular-nums">{headline}</div>}
      </div>

      <div
        ref={containerRef}
        role="group"
        tabIndex={0}
        aria-label={`${title ?? "Dither bar chart"}. Use arrow keys to read each bar.`}
        onKeyDown={handleKeyDown}
        onBlur={() => setActiveIdx(null)}
        className="relative w-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActiveIdx(null)}
          className="block w-full cursor-crosshair"
          style={{ height }}
        />

        <AnimatePresence>
          {activeDatum && (
            <motion.div
              key="tooltip"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 2, scale: 0.98 }}
              transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
              aria-live="polite"
              className="pointer-events-none absolute top-2 right-2 rounded-xl border bg-popover/95 px-3 py-2 text-xs text-popover-foreground shadow-sm backdrop-blur-sm"
            >
              <div className="mb-1 font-medium">{activeDatum.label}</div>
              <div className="space-y-0.5">
                {activeSeries
                  .filter((s) => !s.hidden)
                  .map((s) => (
                    <div key={s.key} className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span
                          aria-hidden
                          className="size-2 rounded-[2px]"
                          style={{ backgroundColor: s.resolvedColor }}
                        />
                        {s.label}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatValue(activeDatum.values[s.key] ?? 0)}
                        {unit}
                      </span>
                    </div>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Series">
        {activeSeries.map((s) => (
          <li key={s.key}>
            <motion.button
              type="button"
              aria-pressed={!s.hidden}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              transition={{ duration: 0.12 }}
              onClick={() => toggleSeries(s.key)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-opacity hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                s.hidden && "opacity-45"
              )}
            >
              <span
                aria-hidden
                className="size-3 rounded-[2px]"
                style={{
                  backgroundImage: `url("${createDitherSwatchDataUrl(s.resolvedColor)}")`,
                  backgroundSize: "cover",
                }}
              />
              <span>{s.label}</span>
            </motion.button>
          </li>
        ))}
      </ul>

      <div className="sr-only">
        <table>
          <caption>{title ?? "Dither Bar Chart data"}</caption>
          <thead>
            <tr>
              <th>Category</th>
              {series.map((s) => (
                <th key={s.key}>{s.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.label}>
                <th>{row.label}</th>
                {series.map((s) => (
                  <td key={s.key}>
                    {formatValue(row.values[s.key] ?? 0)}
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
