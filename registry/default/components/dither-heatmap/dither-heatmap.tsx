"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import {
  easeOutQuart,
  formatCompactNumber,
  prefersReducedMotion,
  setupCrispCanvas,
  shouldFillDitherCell,
  snapPitch,
} from "@/components/forma-ui/dither-engine"

export type DitherHeatmapCell = {
  row: number
  col: number
  value: number
  label?: string
}

export type DitherHeatmapProps = Omit<React.ComponentProps<"figure">, "children"> & {
  rows: string[]
  cols: string[]
  cells: DitherHeatmapCell[]
  title?: string
  subtitle?: string
  color?: string
  pitch?: number
  cellSize?: number
  unit?: string
  formatValue?: (value: number) => string
}

export function DitherHeatmap({
  rows,
  cols,
  cells,
  title,
  subtitle,
  color = "#2563eb",
  pitch = 3,
  cellSize = 26,
  unit = "",
  formatValue = formatCompactNumber,
  className,
  ...props
}: DitherHeatmapProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [active, setActive] = React.useState<{ row: number; col: number } | null>(null)
  const initializedRef = React.useRef(false)
  const reducedMotion = useReducedMotion()

  const cellMap = React.useMemo(() => {
    const map = new Map<string, DitherHeatmapCell>()
    for (const c of cells) {
      map.set(`${c.row}:${c.col}`, c)
    }
    return map
  }, [cells])

  const maxVal = React.useMemo(
    () => Math.max(1, ...cells.map((c) => Math.max(0, c.value))),
    [cells]
  )

  const gap = 4
  const padLeft = 42
  const padTop = 22
  const canvasW = padLeft + cols.length * (cellSize + gap)
  const canvasH = padTop + rows.length * (cellSize + gap)

  const drawFrame = React.useCallback(
    (progress: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const setup = setupCrispCanvas(canvas, canvasW, canvasH)
      if (!setup) return
      const { ctx, dpr } = setup
      const step = snapPitch(pitch, dpr)

      const isDark = document.documentElement.classList.contains("dark")
      const emptyBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.05)"
      const textColor = isDark ? "rgba(255,255,255,0.55)" : "rgba(15,23,42,0.55)"
      const ringColor = isDark ? "#ffffff" : "#0f172a"

      ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace"
      ctx.fillStyle = textColor

      ctx.textAlign = "center"
      ctx.textBaseline = "bottom"
      cols.forEach((label, cIdx) => {
        const x = padLeft + cIdx * (cellSize + gap) + cellSize / 2
        ctx.fillText(label, x, padTop - 6)
      })

      ctx.textAlign = "right"
      ctx.textBaseline = "middle"
      rows.forEach((label, rIdx) => {
        const y = padTop + rIdx * (cellSize + gap) + cellSize / 2
        ctx.fillText(label, padLeft - 8, y)
      })

      const maxDiag = Math.max(1, rows.length + cols.length - 2)

      for (let r = 0; r < rows.length; r++) {
        for (let c = 0; c < cols.length; c++) {
          const x = padLeft + c * (cellSize + gap)
          const y = padTop + r * (cellSize + gap)
          const entry = cellMap.get(`${r}:${c}`)
          const ratio = entry ? Math.max(0, entry.value) / maxVal : 0

          ctx.fillStyle = emptyBg
          ctx.fillRect(x, y, cellSize, cellSize)

          const diagNorm = (r + c) / maxDiag
          const staggerStart = diagNorm * 0.42
          const cellT =
            progress >= 1
              ? 1
              : easeOutQuart(
                  Math.max(0, Math.min(1, (progress - staggerStart) / (1 - staggerStart)))
                )

          if (ratio > 0 && cellT > 0.01) {
            const isActiveCell = active !== null && active.row === r && active.col === c
            const dimmed = active !== null && !isActiveCell
            let density = (0.14 + ratio * 0.82) * cellT
            if (dimmed) density *= 0.48
            if (isActiveCell) density = Math.min(0.98, density + 0.12)

            for (let dy = 0; dy < cellSize; dy += step) {
              const rowIdx = Math.round((y + dy) / step)
              for (let dx = 0; dx < cellSize; dx += step) {
                const colIdx = Math.round((x + dx) / step)
                if (shouldFillDitherCell(colIdx, rowIdx, density)) {
                  ctx.fillStyle = color
                  ctx.fillRect(
                    x + dx,
                    y + dy,
                    Math.min(step, cellSize - dx),
                    Math.min(step, cellSize - dy)
                  )
                }
              }
            }
          }

          if (active && active.row === r && active.col === c) {
            ctx.strokeStyle = ringColor
            ctx.lineWidth = 1.5
            ctx.strokeRect(x + 0.75, y + 0.75, cellSize - 1.5, cellSize - 1.5)
          }
        }
      }
    },
    [active, canvasH, canvasW, cellMap, cellSize, color, cols, maxVal, pitch, rows]
  )

  React.useEffect(() => {
    if (initializedRef.current || prefersReducedMotion()) {
      initializedRef.current = true
      drawFrame(1)
      return
    }

    initializedRef.current = true
    let rafId = 0
    const start = performance.now()
    const duration = 620

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      drawFrame(t)
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [drawFrame])

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left - padLeft
    const y = event.clientY - rect.top - padTop
    if (x < 0 || y < 0) {
      setActive(null)
      return
    }
    const c = Math.floor(x / (cellSize + gap))
    const r = Math.floor(y / (cellSize + gap))
    if (r >= 0 && r < rows.length && c >= 0 && c < cols.length) {
      setActive({ row: r, col: c })
    } else {
      setActive(null)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (rows.length === 0 || cols.length === 0) return
    const cur = active ?? { row: 0, col: 0 }
    if (event.key === "ArrowRight") {
      event.preventDefault()
      setActive({ row: cur.row, col: (cur.col + 1) % cols.length })
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      setActive({ row: cur.row, col: (cur.col - 1 + cols.length) % cols.length })
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      setActive({ row: (cur.row + 1) % rows.length, col: cur.col })
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActive({ row: (cur.row - 1 + rows.length) % rows.length, col: cur.col })
    } else if (event.key === "Escape") {
      setActive(null)
    }
  }

  const activeCell = active ? cellMap.get(`${active.row}:${active.col}`) : null

  return (
    <figure
      data-slot="dither-heatmap"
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
              key={active ? `${active.row}:${active.col}` : "peak"}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="inline-block"
            >
              {active
                ? `${rows[active.row]} · ${cols[active.col]}: ${formatValue(activeCell?.value ?? 0)}${unit}`
                : `Peak: ${formatValue(maxVal)}${unit}`}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div
        role="grid"
        tabIndex={0}
        aria-label={`${title ?? "Dither heatmap"}. Use arrow keys to inspect cells.`}
        onKeyDown={handleKeyDown}
        onBlur={() => setActive(null)}
        className="overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <canvas
          ref={canvasRef}
          width={canvasW}
          height={canvasH}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActive(null)}
          className="block cursor-crosshair"
          style={{ width: canvasW, height: canvasH }}
        />
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
        <span>Less</span>
        <div className="flex items-center gap-1" aria-hidden>
          {[0.15, 0.35, 0.58, 0.78, 0.95].map((alpha) => (
            <span
              key={alpha}
              className="size-3 rounded-[2px]"
              style={{ backgroundColor: color, opacity: alpha }}
            />
          ))}
        </div>
        <span>More</span>
      </div>
    </figure>
  )
}
