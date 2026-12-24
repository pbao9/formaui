"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from "lucide-react"
import { Dialog } from "radix-ui"

export type LightboxImage = { src: string; alt: string; thumbnail?: string; caption?: string }

export type LightboxProps = {
  images: LightboxImage[]
  className?: string
  thumbnailClassName?: string
}

const control =
  "grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white [&_svg]:size-5"
const arrow = cn(control, "absolute top-1/2 -translate-y-1/2 bg-black/50")
const swipeDistance = 50

export function Lightbox({ images, className, thumbnailClassName }: LightboxProps) {
  const [index, setIndex] = React.useState<number | null>(null)
  const [zoomed, setZoomed] = React.useState(false)
  const swipeStart = React.useRef<number | null>(null)
  const image = index === null ? undefined : images[index]
  const many = images.length > 1

  const show = (next: number | null) => {
    setIndex(next === null ? null : (next + images.length) % images.length)
    setZoomed(false)
  }
  const step = (offset: number) => {
    if (many && index !== null) show(index + offset)
  }

  return (
    <Dialog.Root open={image !== undefined} onOpenChange={(open) => !open && show(null)}>
      <ul data-slot="lightbox" className={cn("flex flex-wrap gap-3", className)}>
        {images.map((entry, position) => (
          <li key={entry.src}>
            <button
              type="button"
              aria-label={`View ${entry.alt}`}
              aria-haspopup="dialog"
              onClick={() => show(position)}
              className={cn(
                "block size-28 cursor-pointer overflow-hidden rounded-2xl bg-muted shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)] hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                thumbnailClassName
              )}
            >
              <img src={entry.thumbnail ?? entry.src} alt="" className="size-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/95" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") step(-1)
            if (event.key === "ArrowRight") step(1)
          }}
          className="fixed inset-0 z-50 flex flex-col text-white outline-none"
        >
          <div className="flex items-center gap-1 p-3">
            <Dialog.Title className="min-w-0 flex-1 truncate text-sm font-medium">
              {image?.caption ?? image?.alt}
            </Dialog.Title>
            {many && (
              <span aria-live="polite" className="px-2 text-sm tabular-nums">
                {(index ?? 0) + 1} / {images.length}
              </span>
            )}
            <button
              type="button"
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              onClick={() => setZoomed(!zoomed)}
              className={control}
            >
              {zoomed ? <ZoomOut /> : <ZoomIn />}
            </button>
            <a href={image?.src} download aria-label="Download" className={control}>
              <Download />
            </a>
            <Dialog.Close aria-label="Close" className={control}>
              <X />
            </Dialog.Close>
          </div>
          <div className="relative min-h-0 flex-1">
            <div
              onPointerDown={(event) => {
                swipeStart.current = zoomed ? null : event.clientX
              }}
              onPointerUp={(event) => {
                if (swipeStart.current === null) return
                const distance = event.clientX - swipeStart.current
                if (Math.abs(distance) > swipeDistance) step(distance > 0 ? -1 : 1)
              }}
              className={cn("flex size-full p-3", zoomed ? "overflow-auto" : "touch-pan-y")}
            >
              {image && (
                <img
                  src={image.src}
                  alt={image.alt}
                  draggable={false}
                  onDoubleClick={() => setZoomed(!zoomed)}
                  className={cn(
                    "m-auto",
                    zoomed ? "w-[200%] max-w-none" : "size-full min-h-0 object-contain"
                  )}
                />
              )}
            </div>
            {many && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => step(-1)}
                  className={cn(arrow, "left-3")}
                >
                  <ChevronLeft />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => step(1)}
                  className={cn(arrow, "right-3")}
                >
                  <ChevronRight />
                </button>
              </>
            )}
          </div>
          {many && (
            <ul className="flex justify-center-safe gap-2 overflow-x-auto p-3">
              {images.map((entry, position) => (
                <li key={entry.src} className="shrink-0">
                  <button
                    type="button"
                    aria-label={`Show ${entry.alt}`}
                    aria-current={position === index}
                    onClick={() => show(position)}
                    className="block size-14 cursor-pointer overflow-hidden rounded-lg opacity-50 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-white aria-[current=true]:opacity-100 aria-[current=true]:ring-2 aria-[current=true]:ring-white"
                  >
                    <img
                      src={entry.thumbnail ?? entry.src}
                      alt=""
                      className="size-full object-cover"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
