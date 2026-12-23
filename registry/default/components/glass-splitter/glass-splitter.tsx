"use client"

import * as React from "react"
import { cn } from "cn"

export type GlassSplitterProps = Omit<React.ComponentProps<"div">, "children"> & {
  start: React.ReactNode
  end: React.ReactNode
  orientation?: "horizontal" | "vertical"
  defaultSize?: number
  min?: number
  max?: number
  label?: string
  onSizeChange?: (size: number) => void
}

export function GlassSplitter({
  start,
  end,
  orientation = "horizontal",
  defaultSize = 50,
  min = 20,
  max = 80,
  label = "Resize panels",
  onSizeChange,
  className,
  ...props
}: GlassSplitterProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const startId = React.useId()
  const [size, setSize] = React.useState(defaultSize)
  const horizontal = orientation === "horizontal"

  const resize = (next: number) => {
    const limited = Math.min(max, Math.max(min, next))
    setSize(limited)
    onSizeChange?.(limited)
  }

  return (
    <div
      ref={root}
      data-slot="glass-splitter"
      className={cn(
        "glass flex w-full overflow-hidden rounded-3xl text-foreground",
        horizontal ? "flex-row" : "flex-col",
        className
      )}
      {...props}
    >
      <div id={startId} className="min-h-0 min-w-0 overflow-auto" style={{ flexBasis: `${size}%` }}>
        {start}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-controls={startId}
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(size)}
        aria-valuemin={min}
        aria-valuemax={max}
        onDoubleClick={() => resize(defaultSize)}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId) || !root.current) return
          const bounds = root.current.getBoundingClientRect()
          resize(
            horizontal
              ? ((event.clientX - bounds.left) / bounds.width) * 100
              : ((event.clientY - bounds.top) / bounds.height) * 100
          )
        }}
        onKeyDown={(event) => {
          const next = {
            [horizontal ? "ArrowLeft" : "ArrowUp"]: size - 5,
            [horizontal ? "ArrowRight" : "ArrowDown"]: size + 5,
            Home: min,
            End: max,
          }[event.key]
          if (next === undefined) return
          event.preventDefault()
          resize(next)
        }}
        className={cn(
          "group relative grid shrink-0 touch-none place-items-center bg-foreground/12 after:absolute",
          horizontal
            ? "w-px cursor-col-resize after:inset-y-0 after:-inset-x-2.5"
            : "h-px cursor-row-resize after:inset-x-0 after:-inset-y-2.5"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute z-10 rounded-full bg-foreground/45 transition-colors group-hover:bg-foreground/80 group-active:bg-primary",
            horizontal ? "h-9 w-1.5" : "h-1.5 w-9"
          )}
        />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{end}</div>
    </div>
  )
}
