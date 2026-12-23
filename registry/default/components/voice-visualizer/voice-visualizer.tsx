"use client"

import * as React from "react"
import { cn } from "cn"

export type VoiceLook = "glow" | "dither" | "mosaic" | "dots" | "lines"
export type VoicePalette =
  | "colorful"
  | "ocean"
  | "sunset"
  | "forest"
  | "candy"
  | "ice"
  | "gold"
  | "mono"
export type VoiceSource = "demo" | "mic" | "manual"

export interface VoiceVisualizerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  look?: VoiceLook
  palette?: VoicePalette
  source?: VoiceSource
  level?: number
  active?: boolean
  height?: number
  pixelSize?: number
  theme?: "dark" | "light" | "auto"
  children?: React.ReactNode
}

const VOICE_PALETTES: Record<VoicePalette, ReadonlyArray<readonly [number, number, number]>> = {
  colorful: [
    [255, 55, 115],
    [55, 145, 255],
    [45, 205, 130],
    [135, 80, 255],
    [255, 145, 45],
  ],
  ocean: [
    [50, 125, 255],
    [40, 180, 240],
    [100, 95, 235],
    [60, 150, 255],
    [90, 210, 250],
  ],
  sunset: [
    [255, 75, 55],
    [255, 145, 45],
    [255, 195, 65],
    [245, 85, 115],
    [255, 120, 75],
  ],
  forest: [
    [45, 185, 105],
    [35, 210, 150],
    [95, 205, 85],
    [30, 160, 135],
    [125, 220, 105],
  ],
  candy: [
    [245, 75, 175],
    [255, 110, 165],
    [195, 85, 245],
    [255, 135, 205],
    [225, 70, 215],
  ],
  ice: [
    [95, 205, 245],
    [140, 225, 255],
    [70, 175, 235],
    [115, 215, 255],
    [165, 235, 255],
  ],
  gold: [
    [245, 190, 55],
    [255, 215, 95],
    [225, 155, 35],
    [255, 230, 130],
    [240, 175, 55],
  ],
  mono: [
    [220, 220, 220],
    [175, 175, 175],
    [200, 200, 200],
    [155, 155, 155],
    [235, 235, 235],
  ],
}

const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16
)

function syntheticVoiceBands(t: number): [number, number, number, number, number] {
  const cadence = 0.5 + 0.5 * Math.sin(t * 2.1 + Math.sin(t * 0.7) * 1.4)
  const syllable = Math.pow(0.5 + 0.5 * Math.sin(t * 7.8 + Math.cos(t * 3.1)), 1.6)
  const gate = 0.22 + 0.78 * cadence * (0.45 + 0.55 * syllable)
  return [
    gate * (0.45 + 0.55 * Math.abs(Math.sin(t * 3.4 + 0.2))),
    gate * (0.55 + 0.45 * Math.abs(Math.sin(t * 4.7 + 1.1))),
    gate * (0.65 + 0.35 * Math.abs(Math.sin(t * 5.3 + 2.3))),
    gate * (0.5 + 0.5 * Math.abs(Math.sin(t * 4.1 + 3.4))),
    gate * (0.4 + 0.6 * Math.abs(Math.sin(t * 3.1 + 4.5))),
  ]
}

export function useMicrophone() {
  const [stream, setStream] = React.useState<MediaStream | null>(null)
  const [state, setState] = React.useState<
    "idle" | "requesting" | "live" | "denied" | "error" | "unsupported"
  >(() =>
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getUserMedia === "function"
      ? "idle"
      : "unsupported"
  )
  const streamRef = React.useRef<MediaStream | null>(null)

  const stop = React.useCallback(() => {
    const s = streamRef.current
    streamRef.current = null
    s?.getTracks().forEach((tr) => tr.stop())
    setStream(null)
    setState(
      typeof navigator !== "undefined" &&
        typeof navigator.mediaDevices?.getUserMedia === "function"
        ? "idle"
        : "unsupported"
    )
  }, [])

  const start = React.useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.mediaDevices?.getUserMedia !== "function"
    ) {
      setState("unsupported")
      return null
    }
    if (streamRef.current) return streamRef.current
    setState("requesting")
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })
      streamRef.current = s
      setStream(s)
      setState("live")
      return s
    } catch (err) {
      const name = err instanceof Error ? err.name : ""
      setState(
        name === "NotAllowedError" || name === "SecurityError"
          ? "denied"
          : "error"
      )
      return null
    }
  }, [])

  React.useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((tr) => tr.stop())
      streamRef.current = null
    }
  }, [])

  return { stream, state, start, stop }
}

export function VoiceVisualizer({
  look = "glow",
  palette = "colorful",
  source = "demo",
  level = 0.65,
  active = true,
  height = 84,
  pixelSize = 4,
  theme = "dark",
  className,
  children,
  ...rest
}: VoiceVisualizerProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const hostRef = React.useRef<HTMLDivElement | null>(null)
  const { stream: micStream, start: startMic, stop: stopMic } = useMicrophone()

  React.useEffect(() => {
    if (source === "mic" && active) {
      void startMic()
    } else {
      stopMic()
    }
  }, [source, active, startMic, stopMic])

  React.useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let analyser: AnalyserNode | null = null
    let audioCtx: AudioContext | null = null
    let freqData: Uint8Array<ArrayBuffer> | null = null

    if (source === "mic" && micStream) {
      try {
        audioCtx = new AudioContext()
        const src = audioCtx.createMediaStreamSource(micStream)
        analyser = audioCtx.createAnalyser()
        analyser.fftSize = 128
        analyser.smoothingTimeConstant = 0.72
        src.connect(analyser)
        freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
      } catch {
        analyser = null
      }
    }

    const pal = VOICE_PALETTES[palette]
    const smoothBands = [0, 0, 0, 0, 0]
    let width = host.clientWidth || 360
    const dpr = Math.min(2, window.devicePixelRatio || 1)

    const resize = () => {
      width = Math.max(120, host.clientWidth || 360)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    let raf = 0
    let visible = true
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const render = (now: number) => {
      raf = requestAnimationFrame(render)
      if (!visible) return
      const t = reduced ? 1.2 : now / 1000

      let target: [number, number, number, number, number]
      if (!active) {
        target = [0, 0, 0, 0, 0]
      } else if (source === "mic" && analyser && freqData) {
        analyser.getByteFrequencyData(freqData)
        const binSize = Math.max(1, Math.floor(freqData.length / 5))
        const raw: [number, number, number, number, number] = [0, 0, 0, 0, 0]
        for (let b = 0; b < 5; b++) {
          let sum = 0
          for (let j = 0; j < binSize; j++) sum += freqData[b * binSize + j]
          raw[b] = Math.min(1, (sum / (binSize * 255)) * 2.1)
        }
        target = raw
      } else if (source === "manual") {
        const lv = Math.max(0, Math.min(1, level))
        target = [
          lv * (0.7 + 0.3 * Math.sin(t * 2.6)),
          lv * (0.85 + 0.15 * Math.sin(t * 3.1 + 1)),
          lv,
          lv * (0.85 + 0.15 * Math.sin(t * 2.9 + 2)),
          lv * (0.7 + 0.3 * Math.sin(t * 2.4 + 3)),
        ]
      } else {
        target = syntheticVoiceBands(t)
      }

      for (let i = 0; i < 5; i++) {
        smoothBands[i] += (target[i] - smoothBands[i]) * 0.16
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const lobePositions = [0.18, 0.34, 0.5, 0.66, 0.82]

      if (look === "glow") {
        ctx.globalCompositeOperation = theme === "light" ? "source-over" : "lighter"
        for (let i = 0; i < 5; i++) {
          const amp = smoothBands[i]
          if (amp < 0.01) continue
          const cx =
            lobePositions[i] * width + Math.sin(t * (1.2 + i * 0.25) + i) * 14
          const rx = width * (0.14 + amp * 0.11)
          const ry = height * (0.28 + amp * 0.72)
          const [r, g, b] = pal[i]
          const grad = ctx.createRadialGradient(cx, height, 2, cx, height, Math.max(rx, ry))
          grad.addColorStop(0, `rgba(${r},${g},${b},${(0.75 * amp).toFixed(3)})`)
          grad.addColorStop(0.45, `rgba(${r},${g},${b},${(0.32 * amp).toFixed(3)})`)
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
          ctx.save()
          ctx.translate(cx, height)
          ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry))
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(0, 0, Math.max(rx, ry), Math.PI, 0)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
        ctx.globalCompositeOperation = "source-over"
      } else if (look === "lines") {
        const barCount = Math.max(24, Math.floor(width / 7))
        const step = width / barCount
        for (let i = 0; i < barCount; i++) {
          const u = (i + 0.5) / barCount
          let energy = 0
          let cr = 0
          let cg = 0
          let cb = 0
          for (let l = 0; l < 5; l++) {
            const dist = (u - lobePositions[l]) / 0.2
            const w = Math.exp(-dist * dist * 1.8) * smoothBands[l]
            energy += w
            cr += pal[l][0] * w
            cg += pal[l][1] * w
            cb += pal[l][2] * w
          }
          const e = Math.min(1, energy * (0.75 + 0.25 * Math.sin(t * 6 + i * 0.6)))
          if (e < 0.03) continue
          const barH = Math.max(3, e * height * 0.85)
          const r = Math.round(cr / Math.max(1e-4, energy))
          const g = Math.round(cg / Math.max(1e-4, energy))
          const b = Math.round(cb / Math.max(1e-4, energy))
          ctx.fillStyle = `rgba(${r},${g},${b},${(0.35 + 0.65 * e).toFixed(3)})`
          const x = i * step + step * 0.25
          ctx.fillRect(x, height - barH, Math.max(2, step * 0.5), barH)
        }
      } else {
        const cell = Math.max(3, pixelSize)
        const cols = Math.ceil(width / cell)
        const rows = Math.ceil(height / cell)
        for (let row = 0; row < rows; row++) {
          const py = (row + 0.5) * cell
          const yFromBottom = 1 - py / height
          for (let col = 0; col < cols; col++) {
            const px = (col + 0.5) * cell
            const u = px / width
            let field = 0
            let cr = 0
            let cg = 0
            let cb = 0
            for (let l = 0; l < 5; l++) {
              const amp = smoothBands[l]
              if (amp < 0.01) continue
              const lx =
                lobePositions[l] + Math.sin(t * (1.1 + l * 0.3) + l) * 0.03
              const dx = (u - lx) / (0.13 + amp * 0.07)
              const dy = yFromBottom / (0.25 + amp * 0.72)
              const w = Math.exp(-(dx * dx + dy * dy) * 2.2) * amp
              field += w
              cr += pal[l][0] * w
              cg += pal[l][1] * w
              cb += pal[l][2] * w
            }
            const lum = Math.min(1, field * 1.15)
            if (lum < 0.04) continue
            const bayer = BAYER_4X4[(row & 3) * 4 + (col & 3)]
            if (look === "dither" && lum < bayer * 0.92 + 0.04) continue
            const r = Math.round(cr / Math.max(1e-4, field))
            const g = Math.round(cg / Math.max(1e-4, field))
            const b = Math.round(cb / Math.max(1e-4, field))
            const alpha = look === "dither" ? 0.92 : Math.min(1, lum * 1.15)
            ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`
            const sz =
              look === "dots"
                ? cell * (0.28 + 0.65 * Math.sqrt(lum))
                : look === "mosaic"
                  ? cell * (0.4 + 0.55 * lum)
                  : cell * 0.78
            if (look === "dots") {
              ctx.beginPath()
              ctx.arc(px, py, sz / 2, 0, Math.PI * 2)
              ctx.fill()
            } else {
              ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz)
            }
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
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io?.disconnect()
      if (audioCtx) void audioCtx.close()
    }
  }, [look, palette, source, level, active, height, pixelSize, theme, micStream])

  return (
    <div
      ref={hostRef}
      className={cn("relative overflow-hidden", className)}
      {...rest}
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
        style={{ height }}
      />
    </div>
  )
}
