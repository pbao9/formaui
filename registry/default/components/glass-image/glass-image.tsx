"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, Eye, RotateCw, X, ZoomIn, ZoomOut } from "lucide-react"
import { motion } from "motion/react"
import { Dialog } from "radix-ui"

export type GlassImageItem = { src: string; alt: string; thumbnail?: string }

export type GlassImageProps = {
  images: GlassImageItem[]
  className?: string
  imageClassName?: string
}

const minimumZoom = 0.5
const maximumZoom = 4

export function GlassImage({ images, className, imageClassName }: GlassImageProps) {
  const [index, setIndex] = React.useState<number | null>(null)
  const [zoom, setZoom] = React.useState(1)
  const [rotation, setRotation] = React.useState(0)
  const stage = React.useRef<HTMLDivElement>(null)
  const image = index === null ? null : images[index]

  const show = (next: number | null) => {
    setIndex(next === null ? null : (next + images.length) % images.length)
    setZoom(1)
    setRotation(0)
  }

  const scaleBy = (factor: number) =>
    setZoom((current) => Math.min(maximumZoom, Math.max(minimumZoom, current * factor)))

  const buttonClass =
    "glass-hover grid size-10 place-items-center rounded-full disabled:opacity-40 [&_svg]:size-5"

  return (
    <Dialog.Root open={image !== null} onOpenChange={(open) => !open && show(null)}>
      <div data-slot="glass-image" className={cn("flex flex-wrap gap-3", className)}>
        {images.map((entry, position) => (
          <button
            key={entry.src}
            type="button"
            aria-label={`Preview ${entry.alt}`}
            aria-haspopup="dialog"
            onClick={() => show(position)}
            className={cn("group relative overflow-hidden rounded-2xl", imageClassName)}
          >
            <motion.img
              src={entry.thumbnail ?? entry.src}
              alt=""
              className="size-full object-cover"
            />
            <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="glass glass-soft flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium text-foreground">
                <Eye className="size-4" aria-hidden />
                Preview
              </span>
            </span>
          </button>
        ))}
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-in bg-black/75 fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(event) => {
            const action = {
              ArrowLeft: () => index !== null && images.length > 1 && show(index - 1),
              ArrowRight: () => index !== null && images.length > 1 && show(index + 1),
              "+": () => scaleBy(1.4),
              "=": () => scaleBy(1.4),
              "-": () => scaleBy(1 / 1.4),
            }[event.key]
            action?.()
          }}
          className="fixed inset-0 z-50 text-foreground outline-none"
        >
          <Dialog.Title className="sr-only">{image?.alt}</Dialog.Title>
          <div
            ref={stage}
            onClick={(event) => event.target === event.currentTarget && show(null)}
            className="absolute inset-0 grid place-items-center overflow-hidden p-4 pb-24"
          >
            {image && (
              <motion.img
                key={image.src}
                src={image.src}
                alt={image.alt}
                drag={zoom > 1}
                dragConstraints={stage}
                dragMomentum={false}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{
                  opacity: 1,
                  scale: zoom,
                  rotate: rotation,
                  ...(zoom <= 1 && { x: 0, y: 0 }),
                }}
                transition={{ type: "spring", stiffness: 380, damping: 36 }}
                onDoubleClick={() => setZoom(zoom > 1 ? 1 : 2)}
                className={cn(
                  "max-h-full max-w-full rounded-xl object-contain",
                  zoom > 1 && "cursor-grab active:cursor-grabbing"
                )}
              />
            )}
          </div>
          <div
            role="toolbar"
            aria-label="Image controls"
            className="glass absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center rounded-full p-1.5"
          >
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() => show((index ?? 0) - 1)}
                  className={buttonClass}
                >
                  <ChevronLeft />
                </button>
                <span className="min-w-12 text-center text-sm tabular-nums">
                  {(index ?? 0) + 1} / {images.length}
                </span>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => show((index ?? 0) + 1)}
                  className={buttonClass}
                >
                  <ChevronRight />
                </button>
              </>
            )}
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom <= minimumZoom}
              onClick={() => scaleBy(1 / 1.4)}
              className={buttonClass}
            >
              <ZoomOut />
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={zoom >= maximumZoom}
              onClick={() => scaleBy(1.4)}
              className={buttonClass}
            >
              <ZoomIn />
            </button>
            <button
              type="button"
              aria-label="Rotate"
              onClick={() => setRotation(rotation + 90)}
              className={buttonClass}
            >
              <RotateCw />
            </button>
            <Dialog.Close aria-label="Close" className={buttonClass}>
              <X />
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
