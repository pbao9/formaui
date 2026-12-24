"use client"

import * as React from "react"
import { cn } from "cn"

export type ResizablePanelsProps = Omit<React.ComponentProps<"div">, "children"> & {
  start: React.ReactNode
  end: React.ReactNode
  orientation?: "horizontal" | "vertical"
  defaultSize?: number
  min?: number
  max?: number
  onSizeChange?: (size: number) => void
}

export function ResizablePanels({
  start,
  end,
  orientation = "horizontal",
  defaultSize = 50,
  min = 20,
  max = 80,
  onSizeChange,
  className,
  ...props
}: ResizablePanelsProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState(defaultSize)
  const horizontal = orientation === "horizontal"

  const resize = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next))
    setSize(clamped)
    onSizeChange?.(clamped)
  }

  return (
    <div
      ref={root}
      data-slot="resizable"
      className={cn(
        "flex size-full overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]",
        !horizontal && "flex-col",
        className
      )}
      {...props}
    >
      <div className="min-h-0 min-w-0 overflow-auto" style={{ flexBasis: `${size}%` }}>
        {start}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label="Resize panels"
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(size)}
        aria-valuemin={min}
        aria-valuemax={max}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId) || !root.current) return
          const rect = root.current.getBoundingClientRect()
          resize(
            horizontal
              ? ((event.clientX - rect.left) / rect.width) * 100
              : ((event.clientY - rect.top) / rect.height) * 100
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
          "relative shrink-0 touch-none bg-border hover:bg-ring focus-visible:bg-ring focus-visible:outline-2 focus-visible:outline-ring after:absolute",
          horizontal
            ? "w-px cursor-col-resize after:inset-y-0 after:-inset-x-2"
            : "h-px cursor-row-resize after:inset-x-0 after:-inset-y-2"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-1/2 left-1/2 z-10 -translate-1/2 rounded-full border border-input bg-card",
            horizontal ? "h-8 w-1.5" : "h-1.5 w-8"
          )}
        />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{end}</div>
    </div>
  )
}
