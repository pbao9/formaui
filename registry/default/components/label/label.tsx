"use client"

import * as React from "react"
import { cn } from "cn"
import { Label as LabelPrimitive } from "radix-ui"

export type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root> & {
  hint?: React.ReactNode
  required?: boolean
}

export function Label({ className, children, hint, required, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-baseline justify-between gap-3 text-sm leading-6 font-medium text-foreground select-none peer-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <span>
        {children}
        {required && (
          <span aria-hidden className="ml-0.5 text-red-700 dark:text-red-400">
            *
          </span>
        )}
      </span>
      {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
    </LabelPrimitive.Root>
  )
}
