"use client"

import * as React from "react"
import { cn } from "cn"

export type MetalPreset = "chromatic" | "silver" | "gold" | "obsidian"
export type MetalVariant = "circle" | "pill" | "card"

export interface MetalSurfaceProps
  extends React.HTMLAttributes<HTMLDivElement> {
  preset?: MetalPreset
  variant?: MetalVariant
  strength?: number
  disableGlow?: boolean
  paused?: boolean
  children?: React.ReactNode
}

const PRESET_TINTS: Record<
  MetalPreset,
  {
    base: [number, number, number]
    hi: [number, number, number]
    lo: [number, number, number]
    chroma: number
  }
> = {
  chromatic: {
    base: [195, 200, 215],
    hi: [255, 255, 255],
    lo: [28, 30, 38],
    chroma: 1,
  },
  silver: {
    base: [212, 214, 220],
    hi: [255, 255, 255],
    lo: [38, 40, 46],
    chroma: 0.15,
  },
  gold: {
    base: [232, 196, 110],
    hi: [255, 246, 200],
    lo: [68, 44, 14],
    chroma: 0.35,
  },
  obsidian: {
    base: [68, 72, 86],
    hi: [210, 220, 245],
    lo: [10, 10, 14],
    chroma: 0.45,
  },
}

export function MetalSurface({
  preset = "chromatic",
  variant = "circle",
  strength = 1,
  disableGlow = false,
  paused = false,
  className,
  children,
  ...rest
}: MetalSurfaceProps) {
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)

  React.useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = host.clientWidth || 96
    let h = host.clientHeight || 96

    const resize = () => {
      w = Math.max(24, host.clientWidth || 96)
      h = Math.max(24, host.clientHeight || 96)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    let targetLx = 0.25
    let targetLy = 0.2
    let lx = 0.25
    let ly = 0.2
    let hovered = false

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width)
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height)
      targetLx = Math.max(-0.6, Math.min(1.6, nx))
      targetLy = Math.max(-0.6, Math.min(1.6, ny))
      hovered = nx >= -0.3 && nx <= 1.3 && ny >= -0.3 && ny <= 1.3
    }
    window.addEventListener("pointermove", onMove, { passive: true })

    const cfg = PRESET_TINTS[preset]
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let visible = true

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint)
      if (!visible || paused) return
      const t = reduced ? 0.6 : now / 1000
      if (!hovered && !reduced) {
        targetLx = 0.5 + Math.cos(t * 0.9) * 0.42
        targetLy = 0.5 + Math.sin(t * 0.7) * 0.42
      }
      lx += (targetLx - lx) * 0.14
      ly += (targetLy - ly) * 0.14

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const lightX = lx * w
      const lightY = ly * h
      const diag = Math.hypot(w, h)

      const angle = Math.atan2(ly - 0.5, lx - 0.5)
      const gx1 = w / 2 - Math.cos(angle) * diag * 0.55
      const gy1 = h / 2 - Math.sin(angle) * diag * 0.55
      const gx2 = w / 2 + Math.cos(angle) * diag * 0.55
      const gy2 = h / 2 + Math.sin(angle) * diag * 0.55

      const baseGrad = ctx.createLinearGradient(gx1, gy1, gx2, gy2)
      baseGrad.addColorStop(0, `rgb(${cfg.lo[0]},${cfg.lo[1]},${cfg.lo[2]})`)
      baseGrad.addColorStop(0.28, `rgb(${cfg.base[0]},${cfg.base[1]},${cfg.base[2]})`)
      baseGrad.addColorStop(0.5, `rgb(${cfg.hi[0]},${cfg.hi[1]},${cfg.hi[2]})`)
      baseGrad.addColorStop(0.72, `rgb(${cfg.lo[0] + 24},${cfg.lo[1] + 24},${cfg.lo[2] + 30})`)
      baseGrad.addColorStop(1, `rgb(${cfg.base[0]},${cfg.base[1]},${cfg.base[2]})`)
      ctx.fillStyle = baseGrad
      ctx.fillRect(0, 0, w, h)

      if (cfg.chroma > 0 && !disableGlow) {
        ctx.globalCompositeOperation = "screen"
        const s = Math.max(0, Math.min(1.5, strength)) * cfg.chroma
        const bands: ReadonlyArray<[number, string]> = [
          [-0.14, `rgba(255,70,150,${(0.36 * s).toFixed(3)})`],
          [0.0, `rgba(90,200,255,${(0.42 * s).toFixed(3)})`],
          [0.14, `rgba(140,255,190,${(0.32 * s).toFixed(3)})`],
        ]
        for (const [shift, col] of bands) {
          const sx = lightX + Math.cos(angle + shift * 8) * diag * 0.14
          const sy = lightY + Math.sin(angle + shift * 8) * diag * 0.14
          const rg = ctx.createRadialGradient(sx, sy, 2, sx, sy, diag * 0.65)
          rg.addColorStop(0, col)
          rg.addColorStop(1, "rgba(0,0,0,0)")
          ctx.fillStyle = rg
          ctx.fillRect(0, 0, w, h)
        }
        ctx.globalCompositeOperation = "source-over"
      }

      const spec = ctx.createRadialGradient(
        lightX,
        lightY,
        1,
        lightX,
        lightY,
        diag * 0.55
      )
      spec.addColorStop(0, `rgba(255,255,255,${(0.78 * Math.min(1.2, strength)).toFixed(3)})`)
      spec.addColorStop(0.35, `rgba(255,255,255,${(0.22 * Math.min(1.2, strength)).toFixed(3)})`)
      spec.addColorStop(1, "rgba(255,255,255,0)")
      ctx.fillStyle = spec
      ctx.fillRect(0, 0, w, h)
    }

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
          })
        : null
    io?.observe(host)
    raf = requestAnimationFrame(paint)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      window.removeEventListener("pointermove", onMove)
    }
  }, [preset, strength, disableGlow, paused])

  const radiusClass =
    variant === "circle"
      ? "rounded-full"
      : variant === "pill"
        ? "rounded-full"
        : "rounded-2xl"

  return (
    <div
      ref={hostRef}
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden p-[2px] shadow-lg transition-transform duration-200 active:scale-[0.97]",
        radiusClass,
        className
      )}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
      <div
        className={cn(
          "relative z-10 flex size-full items-center justify-center bg-zinc-950/75 text-zinc-100 backdrop-blur-[2px]",
          radiusClass
        )}
      >
        {children}
      </div>
    </div>
  )
}

export interface MetalTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  preset?: MetalPreset
  children: React.ReactNode
}

export function MetalText({
  preset = "chromatic",
  className,
  style,
  children,
  ...rest
}: MetalTextProps) {
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const [angle, setAngle] = React.useState(115)

  React.useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const deg = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI
      setAngle(Math.round(deg + 90))
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  const gradient =
    preset === "gold"
      ? `linear-gradient(${angle}deg, #8a6418 0%, #fff4c2 35%, #d6a43e 55%, #fff8dc 78%, #6c4a0d 100%)`
      : preset === "silver"
        ? `linear-gradient(${angle}deg, #52525b 0%, #fafafa 38%, #a1a1aa 56%, #ffffff 78%, #3f3f46 100%)`
        : preset === "obsidian"
          ? `linear-gradient(${angle}deg, #18181b 0%, #cbd5e1 42%, #334155 60%, #f8fafc 82%, #09090b 100%)`
          : `linear-gradient(${angle}deg, #71717a 0%, #ffffff 28%, #93c5fd 48%, #f9a8d4 66%, #ffffff 82%, #52525b 100%)`

  return (
    <span
      ref={ref}
      className={cn("inline-block bg-clip-text font-semibold text-transparent", className)}
      style={{ backgroundImage: gradient, ...style }}
      {...rest}
    >
      {children}
    </span>
  )
}
