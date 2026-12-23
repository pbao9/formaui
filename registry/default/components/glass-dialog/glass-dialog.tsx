"use client"

import * as React from "react"
import { cn } from "cn"
import { X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Dialog } from "radix-ui"

const MotionOverlay = motion.create(Dialog.Overlay)
const MotionContent = motion.create(Dialog.Content)

const OpenContext = React.createContext(false)

export type GlassDialogProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function GlassDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: GlassDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? internalOpen

  return (
    <OpenContext value={open}>
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          setInternalOpen(next)
          onOpenChange?.(next)
        }}
      >
        {children}
      </Dialog.Root>
    </OpenContext>
  )
}

export const GlassDialogTrigger = Dialog.Trigger
export const GlassDialogClose = Dialog.Close

export type GlassDialogContentProps = Omit<
  React.ComponentProps<typeof MotionContent>,
  "asChild" | "children" | "forceMount"
> & {
  children?: React.ReactNode
  showClose?: boolean
}

export function GlassDialogContent({
  className,
  children,
  showClose = true,
  ...props
}: GlassDialogContentProps) {
  const open = React.useContext(OpenContext)

  return (
    <AnimatePresence>
      {open && (
        <Dialog.Portal forceMount>
          <MotionOverlay
            forceMount
            className="glass-overlay fixed inset-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          />
          <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
            <MotionContent
              forceMount
              {...props}
              data-slot="glass-dialog-content"
              className={cn(
                "glass glass-strong pointer-events-auto relative max-h-full w-full max-w-md overflow-y-auto rounded-[1.75rem] p-6 text-foreground outline-none",
                className
              )}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6, transition: { duration: 0.14 } }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            >
              {children}
              {showClose && (
                <Dialog.Close
                  aria-label="Close"
                  className="glass-hover absolute top-4 right-4 grid size-9 place-items-center rounded-full"
                >
                  <X className="size-4" />
                </Dialog.Close>
              )}
            </MotionContent>
          </div>
        </Dialog.Portal>
      )}
    </AnimatePresence>
  )
}

export function GlassDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof Dialog.Title>) {
  return <Dialog.Title className={cn("pr-10 text-xl font-semibold", className)} {...props} />
}

export function GlassDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof Dialog.Description>) {
  return (
    <Dialog.Description
      className={cn("mt-2 text-sm leading-6 text-foreground/80", className)}
      {...props}
    />
  )
}

export function GlassDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}
