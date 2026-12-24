"use client"

import * as React from "react"
import { cn } from "cn"
import { Popover as PopoverPrimitive } from "radix-ui"

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverAnchor = PopoverPrimitive.Anchor
export const PopoverClose = PopoverPrimitive.Close

export function PopoverContent({
  className,
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn(
          "z-50 w-72 rounded-xl border bg-card p-4 text-sm text-card-foreground shadow-[0_2px_6px_oklch(0.2_0.03_262/0.08),0_16px_40px_-12px_oklch(0.2_0.03_262/0.22)] outline-none",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}
