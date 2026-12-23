"use client"

import * as React from "react"
import { cn } from "cn"
import { Tooltip as TooltipPrimitive } from "radix-ui"

export function Tooltip({
  delayDuration = 300,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root {...props} />
    </TooltipPrimitive.Provider>
  )
}

export const TooltipTrigger = TooltipPrimitive.Trigger

export type TooltipContentProps = React.ComponentProps<typeof TooltipPrimitive.Content> & {
  shortcut?: string
}

export function TooltipContent({
  className,
  children,
  shortcut,
  sideOffset = 6,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          "z-50 flex max-w-64 origin-(--radix-tooltip-content-transform-origin) animate-in items-center gap-2.5 rounded-lg bg-foreground px-3 py-1.5 text-xs leading-5 font-medium text-balance text-background duration-150 fade-in-0 zoom-in-95 motion-reduce:animate-none",
          className
        )}
        {...props}
      >
        {children}
        {shortcut && <kbd className="font-sans text-background/75">{shortcut}</kbd>}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}
