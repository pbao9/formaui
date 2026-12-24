"use client"

import * as React from "react"
import { cn } from "cn"

export type BotAvatarType =
  | "cube"
  | "orb"
  | "pill"
  | "hex"
  | "visor"
  | "drop"
  | "star"
  | "flower"
  | "ghost"
  | "cloud"
  | "blob"
  | "spark"

export type BotAvatarState = "default" | "working" | "sleeping" | "happy" | "thinking"
export type BotAvatarShading = "plastic" | "flat" | "metallic"
export type BotAvatarEyeStyle = "oval" | "slanted" | "dot" | "square"

export interface BotAvatarProps
  extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "color"> {
  type?: BotAvatarType
  state?: BotAvatarState
  shading?: BotAvatarShading
  eyeStyle?: BotAvatarEyeStyle
  size?: number
  color?: string
  trackPointer?: boolean
}

const DEFAULT_COLORS: Record<BotAvatarType, string> = {
  cube: "#f4f4f5",
  orb: "#6366f1",
  pill: "#14b8a6",
  hex: "#fb7185",
  visor: "#3f3f46",
  drop: "#fb923c",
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

function getLuminance([r, g, b]: [number, number, number]): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

function traceSquircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  exp: number
) {
  const pts = 96
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2
    const ca = Math.cos(a)
    const sa = Math.sin(a)
    const px = cx + Math.sign(ca) * Math.pow(Math.abs(ca), exp) * rx
    const py = cy + Math.sign(sa) * Math.pow(Math.abs(sa), exp) * ry
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

function traceRoundedPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sides: number,
  rotation: number,
  roundness: number
) {
  const verts: [number, number][] = []
  for (let i = 0; i < sides; i++) {
    const a = rotation + (i / sides) * Math.PI * 2
    verts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  for (let i = 0; i < sides; i++) {
    const prev = verts[(i - 1 + sides) % sides]
    const curr = verts[i]
    const next = verts[(i + 1) % sides]
    const sx = curr[0] + (prev[0] - curr[0]) * roundness
    const sy = curr[1] + (prev[1] - curr[1]) * roundness
    const ex = curr[0] + (next[0] - curr[0]) * roundness
    const ey = curr[1] + (next[1] - curr[1]) * roundness
    if (i === 0) ctx.moveTo(sx, sy)
    else ctx.lineTo(sx, sy)
    ctx.quadraticCurveTo(curr[0], curr[1], ex, ey)
  }
  ctx.closePath()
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

  if (type === "cube") {
    const pulse = 1 + Math.sin(t * 2.4) * 0.015 * wobble
    traceSquircle(ctx, cx, cy, r * 0.88 * pulse, r * 0.88 * pulse, 0.56)
    return
  }

  if (type === "orb") {
    ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2)
    ctx.closePath()
    return
  }

  if (type === "pill") {
    const halfW = r * 0.96
    const halfH = r * 0.68
    ctx.roundRect(cx - halfW, cy - halfH, halfW * 2, halfH * 2, halfH)
    ctx.closePath()
    return
  }

  if (type === "hex") {
    traceRoundedPolygon(ctx, cx, cy, r * 0.94, 6, 0, 0.24)
    return
  }

  if (type === "visor") {
    traceSquircle(ctx, cx, cy, r * 0.9, r * 0.86, 0.5)
    return
  }

  if (type === "drop") {
    const pts = 96
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const px = cx + ca * r * (0.82 + 0.13 * sa)
      const py = cy + sa * r * 0.88
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    return
  }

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
  eyeStyle = "oval",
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
  const blinkOffsetRef = React.useRef<number | null>(null)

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

    if (blinkOffsetRef.current === null) {
      blinkOffsetRef.current = Math.random() * 3.6
    }

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)

    const baseRgb = hexToRgb(color ?? DEFAULT_COLORS[type])
    const luminance = getLuminance(baseRgb)
    const isVisor = type === "visor"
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
            (state === "sleeping" ? 0.015 : 0.028)

      const targetGazeX =
        state === "working"
          ? Math.sin(t * 3.8) * 0.9
          : state === "thinking"
            ? 0.58
            : state === "sleeping"
              ? 0
              : pointerRef.current.x
      const targetGazeY =
        state === "thinking"
          ? -0.48
          : state === "sleeping"
            ? 0.25
            : pointerRef.current.y

      gazeX += (targetGazeX - gazeX) * 0.14
      gazeY += (targetGazeY - gazeY) * 0.14

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      const bodyShiftX = reduced ? 0 : gazeX * size * 0.022
      const bodyShiftY = reduced ? 0 : gazeY * size * 0.018
      const cx = size / 2 + bodyShiftX
      const cy = size / 2 + bob + bodyShiftY
      const r = size * 0.44

      ctx.save()
      traceBotSilhouette(ctx, type, cx, cy, r, t, wobble)

      if (shading === "flat") {
        ctx.fillStyle = mixRgb(baseRgb, [255, 255, 255], 0)
        ctx.fill()
      } else if (shading === "metallic") {
        const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
        grad.addColorStop(0, mixRgb(baseRgb, [255, 255, 255], luminance > 0.8 ? 0.9 : 0.7))
        grad.addColorStop(0.35, mixRgb(baseRgb, [255, 255, 255], 0.1))
        grad.addColorStop(0.68, mixRgb(baseRgb, [10, 10, 18], luminance > 0.8 ? 0.24 : 0.42))
        grad.addColorStop(1, mixRgb(baseRgb, [255, 255, 255], 0.35))
        ctx.fillStyle = grad
        ctx.fill()
      } else {
        const grad = ctx.createRadialGradient(
          cx - r * 0.32 + gazeX * r * 0.1,
          cy - r * 0.36 + gazeY * r * 0.1,
          r * 0.08,
          cx,
          cy,
          r * 1.12
        )
        grad.addColorStop(0, mixRgb(baseRgb, [255, 255, 255], luminance > 0.8 ? 0.95 : 0.52))
        grad.addColorStop(0.58, mixRgb(baseRgb, [255, 255, 255], 0))
        grad.addColorStop(1, mixRgb(baseRgb, [0, 0, 0], luminance > 0.8 ? 0.18 : 0.38))
        ctx.fillStyle = grad
        ctx.fill()
      }

      if (shading !== "flat") {
        ctx.strokeStyle =
          luminance > 0.8 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.22)"
        ctx.lineWidth = Math.max(1, size * 0.02)
        ctx.stroke()
      }
      ctx.restore()

      if (isVisor) {
        const vw = r * 1.32
        const vh = r * 0.66
        const vx = cx + gazeX * size * 0.028 - vw / 2
        const vy = cy - size * 0.01 + gazeY * size * 0.024 - vh / 2
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(vx, vy, vw, vh, vh / 2)
        const vGrad = ctx.createLinearGradient(vx, vy, vx, vy + vh)
        vGrad.addColorStop(0, "#18181b")
        vGrad.addColorStop(1, "#09090b")
        ctx.fillStyle = shading === "flat" ? "#09090b" : vGrad
        ctx.fill()
        if (shading !== "flat") {
          ctx.strokeStyle = "rgba(255,255,255,0.16)"
          ctx.lineWidth = Math.max(0.8, size * 0.014)
          ctx.stroke()
        }
        ctx.restore()
      }

      const eyeSep =
        size * (isVisor ? 0.128 : 0.145) * (1 - Math.abs(gazeX) * 0.14)
      const eyeOffsetX = gazeX * size * (isVisor ? 0.055 : 0.088)
      const eyeOffsetY = gazeY * size * (isVisor ? 0.042 : 0.072)
      const baseEyeY = cy - size * 0.01 + eyeOffsetY
      const pairTilt = gazeX * gazeY * 0.14

      const blinkPhase = (t + (blinkOffsetRef.current ?? 0)) % 3.9
      const blink =
        state === "sleeping"
          ? 0.08
          : blinkPhase > 3.74
            ? Math.max(0.08, Math.abs(Math.cos(((blinkPhase - 3.74) / 0.16) * Math.PI)))
            : 1

      const darkBody = isVisor || luminance < 0.36
      const eyeColor = isVisor ? "#f0f9ff" : darkBody ? "#f8fafc" : "#111116"
      const showCatchlight = !darkBody && blink > 0.5 && size >= 32

      ctx.fillStyle = eyeColor
      ctx.strokeStyle = eyeColor
      ctx.lineCap = "round"

      for (const side of [-1, 1]) {
        const depthScaleX =
          1 - Math.max(0, -side * gazeX) * 0.24 + Math.max(0, side * gazeX) * 0.04
        const depthScaleY =
          1 - Math.max(0, -side * gazeX) * 0.12 + Math.max(0, side * gazeX) * 0.03
        const ex = cx + side * eyeSep + eyeOffsetX
        const ey = baseEyeY + side * eyeSep * Math.sin(pairTilt)

        ctx.save()
        if (isVisor && shading !== "flat") {
          ctx.shadowColor = "rgba(186, 230, 253, 0.55)"
          ctx.shadowBlur = Math.max(2, size * 0.06)
        }

        if (state === "sleeping") {
          ctx.lineWidth = Math.max(1.5, size * 0.04)
          ctx.beginPath()
          ctx.ellipse(
            ex,
            ey,
            size * 0.055 * depthScaleX,
            size * 0.055 * depthScaleY,
            0,
            0.15 * Math.PI,
            0.85 * Math.PI
          )
          ctx.stroke()
        } else if (state === "happy") {
          ctx.lineWidth = Math.max(1.5, size * 0.045)
          ctx.beginPath()
          ctx.ellipse(
            ex,
            ey + size * 0.02,
            size * 0.06 * depthScaleX,
            size * 0.06 * depthScaleY,
            0,
            1.15 * Math.PI,
            1.85 * Math.PI
          )
          ctx.stroke()
        } else if (eyeStyle === "dot") {
          const rx = size * 0.052 * depthScaleX
          const ry = Math.max(1, size * 0.052 * depthScaleY * blink)
          ctx.beginPath()
          ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2)
          ctx.fill()
        } else if (eyeStyle === "slanted") {
          const w = size * 0.088 * depthScaleX
          const h = Math.max(1.2, size * 0.132 * depthScaleY * blink)
          ctx.translate(ex, ey)
          ctx.rotate(side * -0.18 + gazeX * 0.08)
          ctx.beginPath()
          ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) / 2)
          ctx.fill()
        } else if (eyeStyle === "square") {
          const w = size * 0.092 * depthScaleX
          const h = Math.max(1.2, size * 0.104 * depthScaleY * blink)
          const corner = Math.min(w, h) * 0.28
          ctx.beginPath()
          ctx.roundRect(ex - w / 2, ey - h / 2, w, h, corner)
          ctx.fill()
        } else {
          const rx = size * 0.048 * depthScaleX
          const ry = Math.max(1, size * 0.078 * depthScaleY * blink)
          ctx.beginPath()
          ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2)
          ctx.fill()

          if (showCatchlight) {
            ctx.fillStyle = "rgba(255,255,255,0.85)"
            ctx.beginPath()
            ctx.arc(
              ex - rx * 0.3,
              ey - ry * 0.35,
              Math.max(1, size * 0.018),
              0,
              Math.PI * 2
            )
            ctx.fill()
            ctx.fillStyle = eyeColor
          }
        }
        ctx.restore()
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
  }, [type, state, shading, eyeStyle, size, color])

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
