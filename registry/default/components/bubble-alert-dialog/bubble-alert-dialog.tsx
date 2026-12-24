"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion } from "motion/react"
import { AlertDialog } from "radix-ui"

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

const MotionOverlay = motion.create(AlertDialog.Overlay)
const MotionContent = motion.create(AlertDialog.Content)

const buttonClass =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-5 text-sm font-medium transition-[background-color,scale] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-97 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"

export type BubbleAlertDialogProps = BubbleRootProps

export function BubbleAlertDialog({ children, ...props }: BubbleAlertDialogProps) {
  const { context, rootProps } = useBubbleRoot(props)

  return (
    <BubbleProvider value={context}>
      <AlertDialog.Root {...rootProps}>{children}</AlertDialog.Root>
    </BubbleProvider>
  )
}

export function BubbleAlertDialogTrigger({
  onClick,
  ...props
}: React.ComponentProps<typeof AlertDialog.Trigger>) {
  const rememberOrigin = useBubbleOrigin()

  return (
    <AlertDialog.Trigger
      onClick={(event) => {
        rememberOrigin(event.currentTarget)
        onClick?.(event)
      }}
      {...props}
    />
  )
}

export const BubbleAlertDialogIcon = BubbleIcon

export type BubbleAlertDialogContentProps = Omit<
  React.ComponentProps<typeof MotionContent>,
  "asChild" | "children" | "forceMount"
> & {
  children?: React.ReactNode
  effect?: BubbleEffect
  finish?: BubbleFinish
}

export function BubbleAlertDialogContent({
  className,
  children,
  effect = "jelly",
  finish = "solid",
  ...props
}: BubbleAlertDialogContentProps) {
  const open = useBubbleOpen()
  const panelMotion = useBubbleMotion(effect)

  return (
    <AnimatePresence>
      {open && (
        <AlertDialog.Portal forceMount>
          <MotionOverlay
            forceMount
            className="glass-overlay fixed inset-0 z-50"
            {...bubbleOverlayMotion}
          />
          <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
            <MotionContent
              forceMount
              {...props}
              data-slot="bubble-alert-dialog-content"
              data-effect={effect}
              className={cn(
                "pointer-events-auto relative w-full max-w-sm text-foreground outline-none",
                className
              )}
              {...panelMotion}
            >
              <BubbleSurface effect={effect} finish={finish}>
                {children}
              </BubbleSurface>
            </MotionContent>
          </div>
        </AlertDialog.Portal>
      )}
    </AnimatePresence>
  )
}

export function BubbleAlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialog.Title>) {
  return (
    <AlertDialog.Title
      className={cn("text-lg font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

export function BubbleAlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialog.Description>) {
  return (
    <AlertDialog.Description
      className={cn("mt-2 text-sm leading-6 text-foreground/75", className)}
      {...props}
    />
  )
}

export function BubbleAlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}

export function BubbleAlertDialogCancel({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialog.Cancel>) {
  return (
    <AlertDialog.Cancel
      className={cn(buttonClass, "bg-foreground/10 hover:bg-foreground/15", className)}
      {...props}
    />
  )
}

export type BubbleAlertDialogActionProps = React.ComponentProps<typeof AlertDialog.Action> & {
  tone?: "default" | "danger"
}

export function BubbleAlertDialogAction({
  className,
  tone = "danger",
  ...props
}: BubbleAlertDialogActionProps) {
  return (
    <AlertDialog.Action
      className={cn(
        buttonClass,
        tone === "danger"
          ? "bg-red-600 text-white hover:bg-red-700"
          : "bg-primary text-primary-foreground hover:bg-primary/90",
        className
      )}
      {...props}
    />
  )
}
