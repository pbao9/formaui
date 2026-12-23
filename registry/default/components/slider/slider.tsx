"use client"

import * as React from "react"
import { cn } from "cn"
import { Slider as SliderPrimitive } from "radix-ui"

export type SliderProps = Omit<
  React.ComponentProps<typeof SliderPrimitive.Root>,
  "children" | "asChild"
> & {
  thumbLabels: string[]
  formatValue?: (value: number) => string
}

export function Slider({
  className,
  thumbLabels,
  formatValue = String,
  value,
  defaultValue,
  min = 0,
  onValueChange,
  ...props
}: SliderProps) {
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? thumbLabels.map(() => min)
  )
  const current = value ?? internalValue

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      min={min}
      value={current}
      onValueChange={(next) => {
        setInternalValue(next)
        onValueChange?.(next)
      }}
      className={cn(
        "relative flex h-6 w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-foreground/15">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {current.map((thumbValue, index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-label={thumbLabels[index]}
          aria-valuetext={formatValue(thumbValue)}
          className="group/thumb relative block size-5 rounded-full border border-black/10 bg-white shadow-[0_1px_4px_oklch(0_0_0/0.3)] transition-[scale] duration-150 after:absolute after:-inset-3 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-115 motion-reduce:transition-none"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background tabular-nums opacity-0 transition-opacity group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-100 group-active/thumb:opacity-100"
          >
            {formatValue(thumbValue)}
          </span>
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  )
}
