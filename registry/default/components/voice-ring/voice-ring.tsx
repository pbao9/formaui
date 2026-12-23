"use client"

import * as React from "react"
import { cn } from "cn"

export type VoiceRingType = "ring" | "mono"
export type VoiceRingState = "idle" | "listening" | "speaking" | "thinking"

export interface VoiceRingProps
  extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  type?: VoiceRingType
  state?: VoiceRingState
  size?: number
  level?: number
  paused?: boolean
  theme?: "dark" | "light" | "auto"
}

const AURA_COLORS: ReadonlyArray<readonly [number, number, number]> = [
  [56, 189, 248],
  [129, 140, 248],
  [244, 114, 182],
  [251, 146, 60],
  [52, 211, 153],
]

const MONO_COLORS: ReadonlyArray<readonly [number, number, number]> = [
  [244, 244, 245],
  [180, 180, 190],
  [228, 228, 231],
  [161, 161, 170],
  [250, 250, 250],
]

export function VoiceRing({
  type = "ring",
  state = "speaking",
  size = 180,
  level,
  paused = false,
  theme = "dark",
  className,
  style,
  "aria-label": ariaLabel,
  ...rest
}: VoiceRingProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)

    const colors = type === "mono" ? MONO_COLORS : AURA_COLORS
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let visible = true
    let smoothAmp = 0.2

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint)
      if (!visible || paused) return
      const t = reduced ? 1.4 : now / 1000

      let targetAmp = 0.14
      if (level !== undefined) {
        targetAmp = Math.max(0, Math.min(1, level))
      } else if (state === "speaking") {
        targetAmp =
          0.35 +
          0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 5.2 + Math.sin(t * 1.9)), 1.4) +
          0.2 * Math.sin(t * 11.4)
      } else if (state === "listening") {
        targetAmp = 0.25 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.8))
      } else if (state === "thinking") {
        targetAmp = 0.3 + 0.18 * (0.5 + 0.5 * Math.sin(t * 3.8))
      } else {
        targetAmp = 0.08 + 0.06 * (0.5 + 0.5 * Math.sin(t * 1.4))
      }

      smoothAmp += (targetAmp - smoothAmp) * 0.14

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      const cx = size / 2
      const cy = size / 2
      const baseR = size * 0.31
      const speedMul = state === "thinking" ? 2.1 : state === "speaking" ? 1.35 : 0.7

      ctx.globalCompositeOperation = theme === "light" ? "source-over" : "screen"

      for (let layer = 0; layer < colors.length; layer++) {
        const [r, g, b] = colors[layer]
        const phase = (layer / colors.length) * Math.PI * 2 + t * 0.85 * speedMul
        const segments = 96

        ctx.beginPath()
        for (let i = 0; i <= segments; i++) {
          const a = (i / segments) * Math.PI * 2
          const w1 = Math.sin(a * 3 + phase * 1.3) * (3 + 11 * smoothAmp)
          const w2 = Math.cos(a * 5 - phase * 1.7 + layer) * (1.5 + 7 * smoothAmp)
          const w3 = Math.sin(a * 2 + t * 2.2 - layer * 0.8) * (2 + 5 * smoothAmp)
          const rad = baseR + (w1 + w2 + w3) * (size / 180)
          const px = cx + Math.cos(a) * rad
          const py = cy + Math.sin(a) * rad
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.closePath()

        ctx.strokeStyle = `rgba(${r},${g},${b},${(0.22 + smoothAmp * 0.25).toFixed(3)})`
        ctx.lineWidth = (10 + 12 * smoothAmp) * (size / 180)
        ctx.filter = `blur(${(6 + 5 * smoothAmp).toFixed(1)}px)`
        ctx.stroke()

        ctx.filter = "none"
        ctx.strokeStyle = `rgba(${r},${g},${b},${(0.55 + smoothAmp * 0.35).toFixed(3)})`
        ctx.lineWidth = (1.6 + 1.4 * smoothAmp) * (size / 180)
        ctx.stroke()
      }

      ctx.globalCompositeOperation = "source-over"
      const coreGrad = ctx.createRadialGradient(
        cx,
        cy,
        baseR * 0.72,
        cx,
        cy,
        baseR * 1.15
      )
      coreGrad.addColorStop(0, "rgba(255,255,255,0)")
      coreGrad.addColorStop(
        0.78,
        `rgba(255,255,255,${(0.08 + smoothAmp * 0.14).toFixed(3)})`
      )
      coreGrad.addColorStop(1, "rgba(255,255,255,0)")
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.arc(cx, cy, baseR * 1.15, 0, Math.PI * 2)
      ctx.fill()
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
  }, [type, state, size, level, paused, theme])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel ?? `Voice ring (${state})`}
      className={cn("block shrink-0", className)}
      style={{ width: size, height: size, ...style }}
      {...rest}
    />
  )
}
