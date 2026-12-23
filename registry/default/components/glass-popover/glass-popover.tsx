"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion } from "motion/react"
import { Popover } from "radix-ui"

const MotionContent = motion.create(Popover.Content)

const OpenContext = React.createContext(false)

export type GlassPopoverProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function GlassPopover({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: GlassPopoverProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? internalOpen

  return (
    <OpenContext value={open}>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setInternalOpen(next)
          onOpenChange?.(next)
        }}
      >
        {children}
      </Popover.Root>
    </OpenContext>
  )
}

export const GlassPopoverTrigger = Popover.Trigger
export const GlassPopoverAnchor = Popover.Anchor
export const GlassPopoverClose = Popover.Close

export type GlassPopoverContentProps = Omit<
  React.ComponentProps<typeof MotionContent>,
  "asChild" | "children" | "forceMount"
> & {
  children?: React.ReactNode
}

export function GlassPopoverContent({
  className,
  children,
  sideOffset = 10,
  collisionPadding = 12,
  ...props
}: GlassPopoverContentProps) {
  const open = React.useContext(OpenContext)

  return (
    <AnimatePresence>
      {open && (
        <Popover.Portal forceMount>
          <MotionContent
            forceMount
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            {...props}

            data-slot="glass-popover-content"
            className={cn(
              "glass z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-3xl p-4 text-foreground outline-none",
              className
            )}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
            transition={{ type: "spring", stiffness: 520, damping: 34 }}
          >
            {children}
          </MotionContent>
        </Popover.Portal>
      )}
    </AnimatePresence>
  )
}
