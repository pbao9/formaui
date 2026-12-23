"use client"

import * as React from "react"
import { cn } from "cn"
import { RotateCcw, Trash2 } from "lucide-react"

export type SignaturePadVariant = "solid" | "glass"

type StrokePoint = {
  x: number
  y: number
  pressure: number
}

type Stroke = {
  points: StrokePoint[]
  color: string
  width: number
}

export type SignaturePadProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  onChange?: (dataUrl: string | null) => void
  penColor?: string
  penWidth?: number
  height?: number
  placeholder?: string
  disabled?: boolean
  showToolbar?: boolean
  variant?: SignaturePadVariant
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const { points, color, width } = stroke
  if (points.length === 0) return

  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineCap = "round"
  ctx.lineJoin = "round"

  if (points.length === 1) {
    ctx.beginPath()
    ctx.arc(points[0].x, points[0].y, width / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }

  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)

  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2
    const midY = (points[i].y + points[i + 1].y) / 2
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY)
  }

  const last = points[points.length - 1]
  ctx.lineTo(last.x, last.y)
  ctx.stroke()
}

export function SignaturePad({
  onChange,
  penColor,
  penWidth = 2.5,
  height = 200,
  placeholder = "Sign here",
  disabled = false,
  showToolbar = true,
  variant = "solid",
  className,
  ...props
}: SignaturePadProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const strokesRef = React.useRef<Stroke[]>([])
  const activeStrokeRef = React.useRef<Stroke | null>(null)
  const drawingRef = React.useRef(false)
  const [strokeCount, setStrokeCount] = React.useState(0)

  const isGlass = variant === "glass"

  const redraw = React.useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)
    for (const stroke of strokesRef.current) {
      drawStroke(ctx, stroke)
    }
    if (activeStrokeRef.current) {
      drawStroke(ctx, activeStrokeRef.current)
    }
    ctx.restore()
  }, [])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const dpr = window.devicePixelRatio || 1
      const targetWidth = Math.round(rect.width * dpr)
      const targetHeight = Math.round(rect.height * dpr)
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth
        canvas.height = targetHeight
        redraw()
      }
    }

    syncSize()
    const observer = new ResizeObserver(syncSize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [redraw])

  const emitExport = () => {
    const canvas = canvasRef.current
    if (!canvas || strokesRef.current.length === 0) {
      onChange?.(null)
      return
    }
    onChange?.(canvas.toDataURL("image/png"))
  }

  const getPoint = (event: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      pressure: event.pointerType === "pen" && event.pressure > 0 ? event.pressure : 0.5,
    }
  }

  const resolveColor = () => {
    if (penColor) return penColor
    const canvas = canvasRef.current
    if (!canvas) return "#0f172a"
    return window.getComputedStyle(canvas).color || "#0f172a"
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drawingRef.current = true
    const point = getPoint(event)
    const width =
      event.pointerType === "pen" ? Math.max(1, penWidth * (0.6 + point.pressure * 0.8)) : penWidth
    activeStrokeRef.current = {
      points: [point],
      color: resolveColor(),
      width,
    }
    redraw()
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !activeStrokeRef.current) return
    activeStrokeRef.current.points.push(getPoint(event))
    redraw()
  }

  const finishStroke = () => {
    if (!drawingRef.current || !activeStrokeRef.current) return
    drawingRef.current = false
    strokesRef.current = [...strokesRef.current, activeStrokeRef.current]
    activeStrokeRef.current = null
    setStrokeCount(strokesRef.current.length)
    redraw()
    emitExport()
  }

  const handleUndo = () => {
    if (disabled || strokesRef.current.length === 0) return
    strokesRef.current = strokesRef.current.slice(0, -1)
    setStrokeCount(strokesRef.current.length)
    redraw()
    emitExport()
  }

  const handleClear = () => {
    if (disabled || strokesRef.current.length === 0) return
    strokesRef.current = []
    activeStrokeRef.current = null
    setStrokeCount(0)
    redraw()
    emitExport()
  }

  return (
    <div
      data-slot="signature-pad"
      data-variant={variant}
      className={cn(
        "w-full overflow-hidden rounded-2xl text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        disabled && "opacity-60",
        className
      )}
      {...props}
    >
      <div className="relative w-full" style={{ height }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Signature drawing area"
          tabIndex={disabled ? -1 : 0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className={cn(
            "block size-full touch-none rounded-t-2xl text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
            disabled ? "cursor-not-allowed" : "cursor-crosshair"
          )}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-6 bottom-8 left-6 border-b border-dashed border-border/80"
        />
        {strokeCount === 0 && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground/70 select-none"
          >
            {placeholder}
          </span>
        )}
      </div>

      {showToolbar && (
        <div
          className={cn(
            "flex items-center justify-between gap-2 border-t border-border/60 px-3 py-2 text-xs",
            isGlass ? "bg-background/20" : "bg-muted/35"
          )}
        >
          <span className="text-muted-foreground">
            {strokeCount === 0
              ? "Draw with mouse, touch, or pen"
              : `${strokeCount} ${strokeCount === 1 ? "stroke" : "strokes"}`}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={disabled || strokeCount === 0}
              onClick={handleUndo}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Undo
            </button>
            <button
              type="button"
              disabled={disabled || strokeCount === 0}
              onClick={handleClear}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40"
            >
              <Trash2 className="size-3.5" aria-hidden />
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
