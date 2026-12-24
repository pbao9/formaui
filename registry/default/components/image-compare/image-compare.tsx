"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronsLeftRight } from "lucide-react"

export type ImageCompareProps = React.ComponentProps<"div"> & {
  before: string
  after: string
  alt: string
  defaultPosition?: number
}

export function ImageCompare({
  before,
  after,
  alt,
  defaultPosition = 50,
  className,
  ...props
}: ImageCompareProps) {
  const [position, setPosition] = React.useState(defaultPosition)

  return (
    <div
      data-slot="image-compare"
      className={cn("relative aspect-3/2 w-full overflow-hidden rounded-xl bg-muted", className)}
      {...props}
    >
      <img src={after} alt={`${alt}, after`} className="absolute inset-0 size-full object-cover" />
      <img
        src={before}
        alt={`${alt}, before`}
        className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      {["Before", "After"].map((label) => (
        <span
          key={label}
          aria-hidden
          className={cn(
            "pointer-events-none absolute bottom-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white",
            label === "Before" ? "left-3" : "right-3"
          )}
        >
          {label}
        </span>
      ))}
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label="Share of the before picture"
        className="peer absolute inset-0 z-10 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white peer-focus-visible:[&>span]:outline-2 peer-focus-visible:[&>span]:outline-ring"
        style={{ left: `${position}%` }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-white text-black shadow-md">
          <ChevronsLeftRight className="size-4" />
        </span>
      </div>
    </div>
  )
}
