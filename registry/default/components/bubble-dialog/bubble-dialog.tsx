"use client"

import * as React from "react"
import { cn } from "cn"
import { X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Dialog } from "radix-ui"

import {
  BubbleIcon,
  BubbleProvider,
  BubbleSurface,
  bubbleOverlayMotion,
  useBubbleMotion,
  useBubbleOpen,
  useBubbleOrigin,
  useBubbleRoot,
  type BubbleEffect,
  type BubbleFinish,
  type BubbleRootProps,
} from "@/components/forma-ui/bubble-surface"

const MotionOverlay = motion.create(Dialog.Overlay)
const MotionContent = motion.create(Dialog.Content)

export type BubbleDialogProps = BubbleRootProps

export function BubbleDialog({ children, ...props }: BubbleDialogProps) {
  const { context, rootProps } = useBubbleRoot(props)

  return (
    <BubbleProvider value={context}>
      <Dialog.Root {...rootProps}>{children}</Dialog.Root>
    </BubbleProvider>
  )
}

export function BubbleDialogTrigger({
  onClick,
  ...props
}: React.ComponentProps<typeof Dialog.Trigger>) {
  const rememberOrigin = useBubbleOrigin()

  return (
    <Dialog.Trigger
      onClick={(event) => {
        rememberOrigin(event.currentTarget)
        onClick?.(event)
      }}
      {...props}
    />
  )
}

export const BubbleDialogClose = Dialog.Close
export const BubbleDialogIcon = BubbleIcon

export type BubbleDialogContentProps = Omit<
  React.ComponentProps<typeof MotionContent>,
  "asChild" | "children" | "forceMount"
> & {
  children?: React.ReactNode
  effect?: BubbleEffect
  finish?: BubbleFinish
  showClose?: boolean
}

export function BubbleDialogContent({
  className,
  children,
  effect = "bubble",
  finish = "solid",
  showClose = true,
  ...props
}: BubbleDialogContentProps) {
  const open = useBubbleOpen()
  const panelMotion = useBubbleMotion(effect)

  return (
    <AnimatePresence>
      {open && (
        <Dialog.Portal forceMount>
          <MotionOverlay
            forceMount
            className="glass-overlay fixed inset-0 z-50"
            {...bubbleOverlayMotion}
          />
          <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
            <MotionContent
              forceMount
              {...props}
              data-slot="bubble-dialog-content"
              data-effect={effect}
              className={cn(
                "pointer-events-auto relative w-full max-w-md text-foreground outline-none",
                className
              )}
              {...panelMotion}
            >
              <BubbleSurface
                effect={effect}
                finish={finish}
                close={
                  showClose && (
                    <Dialog.Close
                      aria-label="Close"
                      className="glass-hover absolute top-4 right-4 grid size-9 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <X className="size-4" />
                    </Dialog.Close>
                  )
                }
              >
                {children}
              </BubbleSurface>
            </MotionContent>
          </div>
        </Dialog.Portal>
      )}
    </AnimatePresence>
  )
}

export function BubbleDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof Dialog.Title>) {
  return (
    <Dialog.Title
      className={cn("pr-10 text-xl font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

export function BubbleDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof Dialog.Description>) {
  return (
    <Dialog.Description
      className={cn("mt-2 text-sm leading-6 text-foreground/75", className)}
      {...props}
    />
  )
}

export function BubbleDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}
