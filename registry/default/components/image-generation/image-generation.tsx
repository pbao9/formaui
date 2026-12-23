"use client"

import * as React from "react"
import { cn } from "cn"

export type ImageGenerationPreset =
  | "pixels-organic"
  | "pixels-mechanic"
  | "sweep-gradient"

export type ImageGenerationPhase = "idle" | "generating" | "reveal" | "visible"

export interface ImageGenerationHandle {
  reveal: () => void
  hide: () => void
  regenerate: () => void
}

export interface ImageGenerationProps
  extends React.HTMLAttributes<HTMLDivElement> {
  preset?: ImageGenerationPreset
  src?: string
  strength?: number
  autoReveal?: boolean
  durationMs?: number
  onPhaseChange?: (phase: ImageGenerationPhase) => void
  children?: React.ReactNode
}

function hashCell(x: number, y: number, seed: number): number {
  let h = Math.imul(x + seed * 31, 374761393) ^ Math.imul(y + seed * 17, 668265261)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function paintProceduralArtwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number
) {
  const palettes: ReadonlyArray<[string, string, string, string]> = [
    ["#0f172a", "#3b82f6", "#ec4899", "#fde047"],
    ["#090d16", "#06b6d4", "#6366f1", "#f472b6"],
    ["#14100d", "#ea580c", "#f59e0b", "#fef08a"],
  ]
  const pal = palettes[seed % palettes.length]

  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, pal[0])
  bg.addColorStop(0.55, pal[1])
  bg.addColorStop(1, pal[2])
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const sunX = w * (0.28 + ((seed * 29) % 45) / 100)
  const sunY = h * 0.36
  const sun = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Math.max(w, h) * 0.45)
  sun.addColorStop(0, pal[3])
  sun.addColorStop(0.45, pal[2])
  sun.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = "rgba(9, 9, 14, 0.55)"
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w; x += 12) {
    const u = x / w
    const ridge =
      h * 0.62 +
      Math.sin(u * 5.2 + seed * 1.3) * h * 0.08 +
      Math.cos(u * 11.4 - seed) * h * 0.03
    ctx.lineTo(x, ridge)
  }
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()
}

export const ImageGeneration = React.forwardRef<
  ImageGenerationHandle,
  ImageGenerationProps
>(function ImageGeneration(
  {
    preset = "pixels-organic",
    src,
    strength = 1,
    autoReveal = true,
    durationMs = 2400,
    onPhaseChange,
    className,
    children,
    ...rest
  },
  forwardedRef
) {
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const phaseRef = React.useRef<ImageGenerationPhase>(
    autoReveal ? "generating" : "idle"
  )
  const progressRef = React.useRef(0)
  const seedRef = React.useRef(0)
  const loadedImageRef = React.useRef<HTMLImageElement | null>(null)
  const offscreenRef = React.useRef<HTMLCanvasElement | null>(null)

  const setPhase = React.useCallback(
    (next: ImageGenerationPhase) => {
      if (phaseRef.current !== next) {
        phaseRef.current = next
        onPhaseChange?.(next)
      }
    },
    [onPhaseChange]
  )

  React.useImperativeHandle(
    forwardedRef,
    () => ({
      reveal() {
        progressRef.current = 0
        setPhase("generating")
      },
      hide() {
        progressRef.current = 0
        setPhase("idle")
      },
      regenerate() {
        seedRef.current += 1
        progressRef.current = 0
        setPhase("generating")
      },
    }),
    [setPhase]
  )

  React.useEffect(() => {
    if (!src) {
      loadedImageRef.current = null
      return
    }
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      loadedImageRef.current = img
    }
    img.src = src
  }, [src])

  React.useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = host.clientWidth || 280
    let h = host.clientHeight || 280

    const ensureOffscreen = () => {
      let off = offscreenRef.current
      if (!off) {
        off = document.createElement("canvas")
        offscreenRef.current = off
      }
      off.width = Math.max(1, Math.round(w))
      off.height = Math.max(1, Math.round(h))
      return off
    }

    const resize = () => {
      w = Math.max(80, host.clientWidth || 280)
      h = Math.max(80, host.clientHeight || 280)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ensureOffscreen()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let last = performance.now()
    let visible = true

    const paint = (now: number) => {
      raf = requestAnimationFrame(paint)
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000

      const phase = phaseRef.current
      if (phase === "generating" || phase === "reveal") {
        if (reduced) {
          progressRef.current = 1
          setPhase("visible")
        } else {
          progressRef.current = Math.min(
            1,
            progressRef.current + dt / Math.max(0.4, durationMs / 1000)
          )
          if (progressRef.current >= 1) setPhase("visible")
          else if (progressRef.current > 0.35 && phase === "generating") {
            setPhase("reveal")
          }
        }
      }

      const off = ensureOffscreen()
      const offCtx = off.getContext("2d")
      if (offCtx) {
        if (loadedImageRef.current && loadedImageRef.current.complete) {
          const img = loadedImageRef.current
          const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
          const dw = img.naturalWidth * scale
          const dh = img.naturalHeight * scale
          offCtx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
        } else {
          paintProceduralArtwork(offCtx, w, h, seedRef.current)
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const p = progressRef.current
      if (phaseRef.current === "idle") {
        ctx.fillStyle = "#18181b"
        ctx.fillRect(0, 0, w, h)
        return
      }

      if (phaseRef.current === "visible" || p >= 0.999) {
        ctx.drawImage(off, 0, 0, w, h)
        return
      }

      const str = Math.max(0.1, Math.min(1.5, strength))

      if (preset === "sweep-gradient") {
        ctx.fillStyle = "#141418"
        ctx.fillRect(0, 0, w, h)
        const revealY = p * h
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, w, revealY)
        ctx.clip()
        ctx.drawImage(off, 0, 0, w, h)
        ctx.restore()

        const bandH = 64 * str
        const grad = ctx.createLinearGradient(0, revealY - bandH, 0, revealY + bandH)
        grad.addColorStop(0, "rgba(255,255,255,0)")
        grad.addColorStop(0.45, "rgba(96,165,250,0.45)")
        grad.addColorStop(0.55, "rgba(244,114,182,0.55)")
        grad.addColorStop(1, "rgba(255,255,255,0)")
        ctx.fillStyle = grad
        ctx.fillRect(0, revealY - bandH, w, bandH * 2)
        return
      }

      ctx.fillStyle = "#141418"
      ctx.fillRect(0, 0, w, h)

      const cell = preset === "pixels-mechanic" ? 12 : 10
      const cols = Math.ceil(w / cell)
      const rows = Math.ceil(h / cell)
      const seed = seedRef.current

      for (let row = 0; row < rows; row++) {
        const yn = row / Math.max(1, rows - 1)
        for (let col = 0; col < cols; col++) {
          const xn = col / Math.max(1, cols - 1)
          const jitter = hashCell(col, row, seed)
          const threshold =
            preset === "pixels-mechanic"
              ? yn * 0.72 + ((col % 4) / 4) * 0.14 + jitter * 0.14
              : Math.hypot(xn - 0.5, yn - 0.5) * 0.95 + jitter * 0.45
          const local = (p * 1.45 - threshold) / 0.32
          const px = col * cell
          const py = row * cell

          if (local >= 1) {
            ctx.drawImage(off, px, py, cell, cell, px, py, cell, cell)
          } else if (local > 0) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 9 + jitter * 12)
            const hue = (200 + jitter * 140 + t * 40) % 360
            ctx.fillStyle = `hsla(${hue.toFixed(0)}, 85%, ${(52 + pulse * 24).toFixed(0)}%, ${(local * 0.85 * str).toFixed(3)})`
            const sz = cell * (0.45 + 0.5 * local)
            ctx.fillRect(
              px + (cell - sz) / 2,
              py + (cell - sz) / 2,
              sz,
              sz
            )
          }
        }
      }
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
    }
  }, [preset, strength, durationMs, setPhase])

  return (
    <div
      ref={hostRef}
      className={cn("relative overflow-hidden", className)}
      {...rest}
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-label={`Generated image (${preset})`}
        role="img"
        className="pointer-events-none absolute inset-0 size-full"
      />
    </div>
  )
})
