"use client"

import * as React from "react"
import { cn } from "cn"

export type BotAvatarType = "star" | "flower" | "ghost" | "cloud" | "blob" | "spark"
export type BotAvatarState = "default" | "working" | "sleeping" | "happy" | "thinking"
export type BotAvatarShading = "plastic" | "flat" | "metallic"

export interface BotAvatarProps
  extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "color"> {
  type?: BotAvatarType
  state?: BotAvatarState
  shading?: BotAvatarShading
  size?: number
  color?: string
  trackPointer?: boolean
}

const DEFAULT_COLORS: Record<BotAvatarType, string> = {
  star: "#f59e0b",
  flower: "#ec4899",
  ghost: "#818cf8",
  cloud: "#38bdf8",
  blob: "#34d399",
  spark: "#a78bfa",
}

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.trim().match(/^#([0-9a-f]{6})$/i)
  if (!m) return [129, 140, 248]
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function mixRgb(
  c: [number, number, number],
  target: [number, number, number],
  t: number
): string {
  const r = Math.round(c[0] + (target[0] - c[0]) * t)
  const g = Math.round(c[1] + (target[1] - c[1]) * t)
  const b = Math.round(c[2] + (target[2] - c[2]) * t)
  return `rgb(${r},${g},${b})`
}

function traceBotSilhouette(
  ctx: CanvasRenderingContext2D,
  type: BotAvatarType,
  cx: number,
  cy: number,
  r: number,
  t: number,
  wobble: number
) {
  ctx.beginPath()
  if (type === "ghost") {
    const topR = r * 0.86
    ctx.arc(cx, cy - r * 0.08, topR, Math.PI, 0)
    ctx.lineTo(cx + topR, cy + r * 0.72)
    const waves = 3
    for (let i = waves; i >= 0; i--) {
      const u = i / waves
      const x = cx - topR + u * topR * 2
      const y =
        cy +
        r * 0.72 +
        (i % 2 === 0 ? 1 : -1) * r * 0.14 +
        Math.sin(t * 4 + i * 1.4) * r * 0.04 * wobble
      if (i === waves) ctx.lineTo(x, y)
      else {
        const prevU = (i + 1) / waves
        const mx = cx - topR + ((u + prevU) / 2) * topR * 2
        ctx.quadraticCurveTo(mx, cy + r * 0.9, x, y)
      }
    }
    ctx.closePath()
    return
  }

  const pts = 96
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2
    let rad = r * 0.86
    if (type === "star") {
      rad = r * (0.76 + 0.18 * Math.cos(a * 4 + t * 0.35 * wobble))
    } else if (type === "flower") {
      rad = r * (0.78 + 0.16 * Math.cos(a * 6 - t * 0.4 * wobble))
    } else if (type === "cloud") {
      rad =
        r *
        (0.8 +
          0.11 * Math.cos(a * 5 + 0.4) +
          0.06 * Math.sin(a * 3 - t * 0.7 * wobble))
    } else if (type === "spark") {
      rad = r * (0.74 + 0.22 * Math.pow(Math.abs(Math.cos(a * 2)), 1.6))
    } else {
      rad =
        r *
        (0.82 +
          0.09 * Math.sin(a * 3 + t * 1.6 * wobble) +
          0.06 * Math.cos(a * 2 - t * 1.2 * wobble))
    }
    const px = cx + Math.cos(a) * rad
    const py = cy + Math.sin(a) * rad
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

export function BotAvatar({
  type = "star",
  state = "default",
  shading = "plastic",
  size = 64,
  color,
  trackPointer = true,
  className,
  style,
  "aria-label": ariaLabel,
  ...rest
}: BotAvatarProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const pointerRef = React.useRef({ x: 0, y: 0 })

  React.useEffect(() => {
    if (!trackPointer) return
    const onMove = (e: PointerEvent) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const dx = e.clientX - (rect.left + rect.width / 2)
      const dy = e.clientY - (rect.top + rect.height / 2)
      const dist = Math.hypot(dx, dy) || 1
      const pull = Math.min(1, dist / 160)
      pointerRef.current = { x: (dx / dist) * pull, y: (dy / dist) * pull }
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [trackPointer])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)

    const baseRgb = hexToRgb(color ?? DEFAULT_COLORS[type])
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let visible = true
    let gazeX = 0
    let gazeY = 0

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint)
      if (!visible) return
      const t = reduced ? 0.5 : now / 1000

      const wobble = state === "working" ? 1.8 : state === "sleeping" ? 0.25 : 0.8
      const bob =
        reduced
          ? 0
          : Math.sin(t * (state === "working" ? 4.4 : 2.1)) *
            size *
            (state === "sleeping" ? 0.015 : 0.03)

      const targetGazeX =
        state === "working"
          ? Math.sin(t * 3.8) * 0.9
          : state === "thinking"
            ? 0.55
            : state === "sleeping"
              ? 0
              : pointerRef.current.x
      const targetGazeY =
        state === "thinking"
          ? -0.45
          : state === "sleeping"
            ? 0.25
            : pointerRef.current.y

      gazeX += (targetGazeX - gazeX) * 0.14
      gazeY += (targetGazeY - gazeY) * 0.14

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      const cx = size / 2
      const cy = size / 2 + bob
      const r = size * 0.44

      ctx.save()
      traceBotSilhouette(ctx, type, cx, cy, r, t, wobble)

      if (shading === "flat") {
        ctx.fillStyle = mixRgb(baseRgb, [255, 255, 255], 0)
        ctx.fill()
      } else if (shading === "metallic") {
        const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
        grad.addColorStop(0, mixRgb(baseRgb, [255, 255, 255], 0.7))
        grad.addColorStop(0.35, mixRgb(baseRgb, [255, 255, 255], 0.1))
        grad.addColorStop(0.68, mixRgb(baseRgb, [10, 10, 18], 0.42))
        grad.addColorStop(1, mixRgb(baseRgb, [255, 255, 255], 0.35))
        ctx.fillStyle = grad
        ctx.fill()
      } else {
        const grad = ctx.createRadialGradient(
          cx - r * 0.32,
          cy - r * 0.36,
          r * 0.08,
          cx,
          cy,
          r * 1.1
        )
        grad.addColorStop(0, mixRgb(baseRgb, [255, 255, 255], 0.52))
        grad.addColorStop(0.55, mixRgb(baseRgb, [255, 255, 255], 0))
        grad.addColorStop(1, mixRgb(baseRgb, [0, 0, 0], 0.38))
        ctx.fillStyle = grad
        ctx.fill()
      }

      if (shading !== "flat") {
        ctx.strokeStyle = "rgba(255,255,255,0.22)"
        ctx.lineWidth = Math.max(1, size * 0.02)
        ctx.stroke()
      }
      ctx.restore()

      const eyeSep = size * 0.145
      const eyeY = cy - size * 0.015 + gazeY * size * 0.055
      const eyeOffsetX = gazeX * size * 0.065
      const blinkCycle = t % 3.8
      const blink =
        state === "sleeping"
          ? 0.08
          : blinkCycle > 3.64
            ? Math.max(0.08, Math.abs(Math.cos(((blinkCycle - 3.64) / 0.16) * Math.PI)))
            : 1

      ctx.fillStyle = "#111116"
      ctx.strokeStyle = "#111116"
      ctx.lineCap = "round"

      for (const side of [-1, 1]) {
        const ex = cx + side * eyeSep + eyeOffsetX
        if (state === "sleeping") {
          ctx.lineWidth = Math.max(1.5, size * 0.04)
          ctx.beginPath()
          ctx.arc(ex, eyeY, size * 0.055, 0.15 * Math.PI, 0.85 * Math.PI)
          ctx.stroke()
        } else if (state === "happy") {
          ctx.lineWidth = Math.max(1.5, size * 0.045)
          ctx.beginPath()
          ctx.arc(ex, eyeY + size * 0.02, size * 0.06, 1.15 * Math.PI, 1.85 * Math.PI)
          ctx.stroke()
        } else {
          const rx = size * 0.048
          const ry = Math.max(1, size * 0.078 * blink)
          ctx.beginPath()
          ctx.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2)
          ctx.fill()

          if (blink > 0.5 && size >= 32) {
            ctx.fillStyle = "rgba(255,255,255,0.85)"
            ctx.beginPath()
            ctx.arc(ex - rx * 0.3, eyeY - ry * 0.35, Math.max(1, size * 0.018), 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = "#111116"
          }
        }
      }

      if (state === "sleeping" && !reduced) {
        const zPhase = (t * 0.7) % 1
        ctx.fillStyle = `rgba(255,255,255,${(Math.sin(zPhase * Math.PI) * 0.85).toFixed(2)})`
        ctx.font = `600 ${Math.max(8, Math.round(size * 0.16))}px sans-serif`
        ctx.fillText("z", cx + r * 0.45 + zPhase * 6, cy - r * 0.5 - zPhase * 10)
      }
    }

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
          })
        : null
    io?.observe(canvas)
    raf = requestAnimationFrame(paint)

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
    }
  }, [type, state, shading, size, color])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel ?? `${type} bot avatar (${state})`}
      className={cn("block shrink-0", className)}
      style={{ width: size, height: size, ...style }}
      {...rest}
    />
  )
}
