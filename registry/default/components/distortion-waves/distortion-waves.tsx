"use client"

import * as React from "react"
import { cn } from "cn"

export type DistortionWaveType = "vertical" | "center" | "horizontal" | "diagonal"

export interface DistortionWaveProps
  extends React.HTMLAttributes<HTMLDivElement> {
  type?: DistortionWaveType
  revealed?: boolean
  duration?: number
  strength?: number
  chromatic?: boolean
  revealedContent?: React.ReactNode
  children?: React.ReactNode
}

export function DistortionWave({
  type = "vertical",
  revealed = false,
  duration = 950,
  strength = 1,
  chromatic = true,
  revealedContent,
  className,
  children,
  ...rest
}: DistortionWaveProps) {
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const revealRef = React.useRef<HTMLDivElement | null>(null)
  const progressRef = React.useRef(revealed ? 1 : 0)
  const targetRef = React.useRef(revealed ? 1 : 0)

  React.useEffect(() => {
    targetRef.current = revealed ? 1 : 0
  }, [revealed])

  React.useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = host.clientWidth || 360
    let h = host.clientHeight || 220

    const resize = () => {
      w = Math.max(60, host.clientWidth || 360)
      h = Math.max(60, host.clientHeight || 220)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let last = performance.now()

    const applyClip = (p: number) => {
      const el = revealRef.current
      if (!el) return
      if (p <= 0.001) {
        el.style.clipPath = "inset(100% 0 0 0)"
        el.style.opacity = "0"
        return
      }
      el.style.opacity = "1"
      if (p >= 0.999) {
        el.style.clipPath = "none"
        return
      }
      if (type === "center") {
        const maxR = Math.hypot(w / 2, h / 2) * 1.15
        el.style.clipPath = `circle(${(p * maxR).toFixed(1)}px at 50% 50%)`
      } else if (type === "horizontal") {
        el.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`
      } else if (type === "diagonal") {
        const diag = Math.hypot(w, h) * 1.15
        el.style.clipPath = `circle(${(p * diag).toFixed(1)}px at 0% 100%)`
      } else {
        el.style.clipPath = `inset(${((1 - p) * 100).toFixed(2)}% 0 0 0)`
      }
    }

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const target = targetRef.current
      let p = progressRef.current

      if (reduced) {
        p = target
      } else if (Math.abs(target - p) > 0.0005) {
        const step = dt / Math.max(0.2, duration / 1000)
        if (target > p) p = Math.min(1, p + step)
        else p = Math.max(0, p - step * 1.25)
      } else {
        p = target
      }
      progressRef.current = p

      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      applyClip(eased)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const envelope = Math.sin(eased * Math.PI)
      if (envelope <= 0.004 || strength <= 0) return

      const s = Math.max(0, Math.min(2, strength))
      const rimAlpha = envelope * 0.85 * Math.min(1.2, s)
      const band = (28 + 26 * envelope) * s
      const bands: ReadonlyArray<{ offset: number; color: string; width: number }> =
        chromatic
          ? [
              { offset: -7 * s, color: `rgba(255,70,130,${(rimAlpha * 0.55).toFixed(3)})`, width: band * 0.55 },
              { offset: 0, color: `rgba(120,210,255,${(rimAlpha * 0.72).toFixed(3)})`, width: band * 0.7 },
              { offset: 7 * s, color: `rgba(140,100,255,${(rimAlpha * 0.55).toFixed(3)})`, width: band * 0.55 },
              { offset: 0, color: `rgba(255,255,255,${(rimAlpha * 0.9).toFixed(3)})`, width: 2.2 },
            ]
          : [
              { offset: 0, color: `rgba(220,220,235,${(rimAlpha * 0.45).toFixed(3)})`, width: band * 0.75 },
              { offset: 0, color: `rgba(255,255,255,${(rimAlpha * 0.85).toFixed(3)})`, width: 2 },
            ]

      ctx.globalCompositeOperation = "screen"
      for (const b of bands) {
        ctx.save()
        ctx.strokeStyle = b.color
        ctx.lineWidth = b.width
        ctx.filter = b.width > 4 ? `blur(${(b.width * 0.35).toFixed(1)}px)` : "none"
        ctx.beginPath()

        if (type === "center") {
          const r = Math.max(2, eased * Math.hypot(w / 2, h / 2) * 1.15 + b.offset)
          ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2)
        } else if (type === "diagonal") {
          const r = Math.max(2, eased * Math.hypot(w, h) * 1.15 + b.offset)
          ctx.arc(0, h, r, -Math.PI / 2, 0)
        } else if (type === "horizontal") {
          const x = eased * w + b.offset
          const bow = Math.sin(eased * Math.PI) * 26 * s
          ctx.moveTo(x - bow * 0.4, -10)
          ctx.quadraticCurveTo(x + bow, h / 2, x - bow * 0.4, h + 10)
        } else {
          const y = (1 - eased) * h + b.offset
          const bow = Math.sin(eased * Math.PI) * 24 * s
          ctx.moveTo(-10, y + bow * 0.4)
          ctx.quadraticCurveTo(w / 2, y - bow, w + 10, y + bow * 0.4)
        }
        ctx.stroke()
        ctx.restore()
      }
      ctx.globalCompositeOperation = "source-over"
    }

    raf = requestAnimationFrame(paint)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [type, duration, strength, chromatic])

  return (
    <div
      ref={hostRef}
      className={cn("relative overflow-hidden", className)}
      {...rest}
    >
      <div className="relative z-0">{children}</div>
      {revealedContent && (
        <div
          ref={revealRef}
          aria-hidden={!revealed}
          className="absolute inset-0 z-10"
          style={{
            pointerEvents: revealed ? "auto" : "none",
            clipPath: revealed ? "none" : "inset(100% 0 0 0)",
            opacity: revealed ? 1 : 0,
          }}
        >
          {revealedContent}
        </div>
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 size-full"
      />
    </div>
  )
}
