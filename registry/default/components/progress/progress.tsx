"use client"

import * as React from "react"
import { cn } from "cn"
import { Progress as ProgressPrimitive } from "radix-ui"

export type ProgressProps = Omit<
  React.ComponentProps<typeof ProgressPrimitive.Root>,
  "children" | "asChild"
> & {
  label: string
  showValue?: boolean
}

export function Progress({
  label,
  showValue = true,
  value = null,
  max = 100,
  className,
  ...props
}: ProgressProps) {
  const fraction = value === null ? 0 : Math.min(1, Math.max(0, value / max))

  return (
    <div data-slot="progress" className={cn("w-full space-y-2 text-sm", className)}>
      <div className="flex justify-between gap-4" aria-hidden>
        <span className="font-medium">{label}</span>
        {showValue && value !== null && (
          <span className="text-muted-foreground tabular-nums">{Math.round(fraction * 100)}%</span>
        )}
      </div>
      <ProgressPrimitive.Root
        aria-label={label}
        value={value}
        max={max}
        className="h-2 overflow-hidden rounded-full bg-foreground/12"
        {...props}
      >
        <ProgressPrimitive.Indicator
          className="h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-out data-[state=indeterminate]:animate-pulse"
          style={{ transform: value === null ? undefined : `translateX(${fraction * 100 - 100}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  )
}
