"use client"

import * as React from "react"
import { cn } from "cn"
import { Star } from "lucide-react"

const sizes = { sm: "size-5", default: "size-7", lg: "size-9" }

export type GlassRateProps = {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  count?: number
  allowHalf?: boolean
  allowClear?: boolean
  readOnly?: boolean
  size?: keyof typeof sizes
  label?: string
  name?: string
  className?: string
}

export function GlassRate({
  value,
  defaultValue = 0,
  onValueChange,
  count = 5,
  allowHalf = false,
  allowClear = true,
  readOnly = false,
  size = "default",
  label = "Rating",
  name,
  className,
}: GlassRateProps) {
  const id = React.useId()
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [hovered, setHovered] = React.useState<number | null>(null)
  const current = value ?? internalValue
  const shown = hovered ?? current

  const change = (next: number) => {
    setInternalValue(next)
    onValueChange?.(next)
  }

  return (
    <div
      data-slot="glass-rate"
      role={readOnly ? "img" : "radiogroup"}
      aria-label={readOnly ? `${label}, ${current} of ${count}` : label}
      onPointerLeave={() => setHovered(null)}
      className={cn("glass glass-soft inline-flex rounded-full px-3 py-2", className)}
    >
      {Array.from({ length: count }, (_, index) => {
        const fill = Math.min(1, Math.max(0, shown - index))
        const steps = allowHalf ? [index + 0.5, index + 1] : [index + 1]
        return (
          <span
            key={index}
            className={cn(
              "relative mx-0.5 rounded-md transition-transform has-focus-visible:outline-2 has-focus-visible:outline-ring",
              sizes[size],
              !readOnly && hovered && Math.ceil(hovered) === index + 1 && "scale-115"
            )}
          >
            <Star aria-hidden className="size-full fill-foreground/15 stroke-foreground/45" />
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
            >
              <Star className={cn("fill-amber-400 stroke-amber-600", sizes[size])} />
            </span>
            {!readOnly && (
              <span className="absolute inset-0 flex">
                {steps.map((step) => (
                  <label
                    key={step}
                    className="h-full flex-1 cursor-pointer"
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "touch") setHovered(step)
                    }}
                  >
                    <input
                      type="radio"
                      name={name ?? id}
                      value={step}
                      checked={current === step}
                      aria-label={`${step} of ${count}`}
                      className="sr-only"
                      onChange={() => change(step)}
                      onClick={() => {
                        if (allowClear && current === step) change(0)
                      }}
                    />
                  </label>
                ))}
              </span>
            )}
          </span>
        )
      })}
    </div>
  )
}
