"use client"

import * as React from "react"
import { cn } from "cn"

const frame = 288
const maximumZoom = 3

export type ImageCropperProps = {
  src: string
  onCrop: (blob: Blob) => void
  shape?: "square" | "circle"
  size?: number
  className?: string
}

export function ImageCropper({
  src,
  onCrop,
  shape = "square",
  size = 512,
  className,
}: ImageCropperProps) {
  const image = React.useRef<HTMLImageElement>(null)
  const drag = React.useRef({ x: 0, y: 0 })
  const [natural, setNatural] = React.useState({ src: "", width: 0, height: 0 })
  const [view, setView] = React.useState({ zoom: 1, x: 0, y: 0 })
  const ready = natural.src === src && natural.width > 0
  const scale = ready ? (frame / Math.min(natural.width, natural.height)) * view.zoom : 1
  const width = natural.width * scale
  const height = natural.height * scale

  const measure = React.useCallback(
    (node: HTMLImageElement | null) => {
      image.current = node
      if (!node) return
      const read = () =>
        setNatural((current) =>
          current.src === src ? current : { src, width: node.naturalWidth, height: node.naturalHeight }
        )
      if (node.complete && node.naturalWidth) read()
      else node.addEventListener("load", read, { once: true })
    },
    [src]
  )

  const place = (zoom: number, x: number, y: number) => {
    const next = (frame / Math.min(natural.width, natural.height)) * zoom
    const limitX = (natural.width * next - frame) / 2
    const limitY = (natural.height * next - frame) / 2
    setView({
      zoom,
      x: Math.min(limitX, Math.max(-limitX, x)),
      y: Math.min(limitY, Math.max(-limitY, y)),
    })
  }

  const crop = () => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = size
    canvas
      .getContext("2d")
      ?.drawImage(
        image.current!,
        ((width - frame) / 2 - view.x) / scale,
        ((height - frame) / 2 - view.y) / scale,
        frame / scale,
        frame / scale,
        0,
        0,
        size,
        size
      )
    canvas.toBlob((blob) => blob && onCrop(blob), "image/png")
  }

  return (
    <div data-slot="image-cropper" className={cn("flex w-72 flex-col gap-3", className)}>
      <div
        role="application"
        tabIndex={0}
        aria-label="Crop area. Drag or use the arrow keys to move the picture."
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { x: event.clientX - view.x, y: event.clientY - view.y }
        }}
        onPointerMove={(event) => {
          if (!ready || !event.currentTarget.hasPointerCapture(event.pointerId)) return
          place(view.zoom, event.clientX - drag.current.x, event.clientY - drag.current.y)
        }}
        onKeyDown={(event) => {
          const move = {
            ArrowLeft: [-10, 0],
            ArrowRight: [10, 0],
            ArrowUp: [0, -10],
            ArrowDown: [0, 10],
          }[event.key]
          if (!move || !ready) return
          event.preventDefault()
          place(view.zoom, view.x + move[0], view.y + move[1])
        }}
        className="relative cursor-grab touch-none overflow-hidden rounded-xl bg-muted active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{ width: frame, height: frame }}
      >
        <img
          ref={measure}
          src={src}
          alt=""
          crossOrigin="anonymous"
          draggable={false}
          className={cn("absolute top-1/2 left-1/2 max-w-none", !ready && "opacity-0")}
          style={{
            width,
            height,
            transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px))`,
          }}
        />
        {["inset-x-0 inset-y-1/3 border-y", "inset-y-0 inset-x-1/3 border-x"].map((lines) => (
          <span
            key={lines}
            aria-hidden
            className={cn("pointer-events-none absolute border-white/50", lines)}
          />
        ))}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 border-2 border-white",
            shape === "circle" && "rounded-full shadow-[0_0_0_999px_rgb(0_0_0/0.5)]"
          )}
        />
      </div>
      <label className="flex items-center gap-3 text-sm">
        Zoom
        <input
          type="range"
          min={1}
          max={maximumZoom}
          step={0.01}
          value={view.zoom}
          disabled={!ready}
          onChange={(event) => place(Number(event.target.value), view.x, view.y)}
          className="flex-1 accent-primary"
        />
      </label>
      <button type="button" disabled={!ready} onClick={crop} className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_1px_2px_oklch(0_0_0/0.16)] hover:bg-primary/90">
        Crop
      </button>
    </div>
  )
}
