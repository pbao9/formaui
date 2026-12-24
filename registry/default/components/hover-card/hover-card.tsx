"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { HoverCard as HoverCardPrimitive } from "radix-ui"

const MotionContent = motion.create(HoverCardPrimitive.Content)

const OpenContext = React.createContext(false)

export type HoverCardFinish = "solid" | "glass"

export type HoverCardProps = React.ComponentProps<typeof HoverCardPrimitive.Root>

export function HoverCard({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openDelay = 250,
  closeDelay = 150,
  ...props
}: HoverCardProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? internalOpen

  return (
    <OpenContext value={open}>
      <HoverCardPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          setInternalOpen(next)
          onOpenChange?.(next)
        }}
        openDelay={openDelay}
        closeDelay={closeDelay}
        {...props}
      />
    </OpenContext>
  )
}

export function HoverCardTrigger({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return (
    <HoverCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      className={cn(
        "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
      {...props}
    />
  )
}

export type HoverCardContentProps = Omit<
  React.ComponentProps<typeof MotionContent>,
  "asChild" | "children" | "forceMount"
> & {
  children?: React.ReactNode
  finish?: HoverCardFinish
  bubbles?: boolean
}

function BubbleTail({ finish, still }: { finish: HoverCardFinish; still: boolean }) {
  return React.createElement(
    HoverCardPrimitive.Arrow,
    { asChild: true },
    <span aria-hidden className="relative block h-5 w-6">
      {[
        { className: "top-1 left-1.5 size-2.5", delay: 0.08 },
        { className: "top-4 left-3.5 size-1.5", delay: 0 },
      ].map((dot) => (
        <motion.span
          key={dot.className}
          initial={still ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 18, delay: dot.delay }}
          className={cn(
            "absolute rounded-full",
            finish === "glass"
              ? "bg-white/75 shadow-sm dark:bg-white/30"
              : "border border-border bg-popover shadow-sm",
            dot.className
          )}
        />
      ))}
    </span>
  )
}

export function HoverCardContent({
  className,
  children,
  finish = "solid",
  bubbles = true,
  sideOffset = 4,
  collisionPadding = 12,
  ...props
}: HoverCardContentProps) {
  const open = React.useContext(OpenContext)
  const still = useReducedMotion() ?? false

  return (
    <AnimatePresence>
      {open && (
        <HoverCardPrimitive.Portal forceMount>
          <MotionContent
            forceMount
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            {...props}
            data-slot="hover-card-content"
            data-finish={finish}
            className={cn(
              "z-50 w-72 origin-(--radix-hover-card-content-transform-origin) rounded-3xl p-4 text-sm text-foreground outline-none",
              finish === "glass" ? "glass" : "border border-border bg-popover shadow-xl",
              className
            )}
            initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: still ? 1 : 0.94, transition: { duration: 0.12 } }}
            transition={{
              type: "spring",
              stiffness: 460,
              damping: 26,
              opacity: { duration: 0.14 },
            }}
          >
            {children}
            {bubbles && <BubbleTail finish={finish} still={still} />}
          </MotionContent>
        </HoverCardPrimitive.Portal>
      )}
    </AnimatePresence>
  )
}
