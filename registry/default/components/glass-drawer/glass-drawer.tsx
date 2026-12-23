"use client"

import * as React from "react"
import { cn } from "cn"
import { X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Dialog } from "radix-ui"

const MotionOverlay = motion.create(Dialog.Overlay)
const MotionContent = motion.create(Dialog.Content)

const OpenContext = React.createContext(false)

const sides = {
  right: { className: "inset-y-3 right-3 w-[min(24rem,calc(100vw-1.5rem))]", x: "110%", y: 0 },
  left: { className: "inset-y-3 left-3 w-[min(24rem,calc(100vw-1.5rem))]", x: "-110%", y: 0 },
  top: { className: "inset-x-3 top-3 max-h-[80dvh]", x: 0, y: "-110%" },
  bottom: { className: "inset-x-3 bottom-3 max-h-[80dvh]", x: 0, y: "110%" },
}

export type GlassDrawerProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function GlassDrawer({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: GlassDrawerProps) {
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

export const GlassDrawerTrigger = Dialog.Trigger
export const GlassDrawerClose = Dialog.Close

export type GlassDrawerContentProps = Omit<
  React.ComponentProps<typeof MotionContent>,
  "asChild" | "children" | "forceMount" | "title"
> & {
  title: string
  description?: string
  footer?: React.ReactNode
  side?: keyof typeof sides
  children?: React.ReactNode
}

export function GlassDrawerContent({
  title,
  description,
  footer,
  side = "right",
  className,
  children,
  ...props
}: GlassDrawerContentProps) {
  const open = React.useContext(OpenContext)
  const { className: sideClass, x, y } = sides[side]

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
            transition={{ duration: 0.2 }}
          />
          <MotionContent
            forceMount
            {...(!description && { "aria-describedby": undefined })}
            {...props}
            data-slot="glass-drawer-content"
            className={cn(
              "glass glass-strong fixed z-50 flex flex-col overflow-hidden rounded-[1.75rem] text-foreground outline-none",
              sideClass,
              className
            )}
            initial={{ x, y }}
            animate={{ x: 0, y: 0 }}
            exit={{ x, y, transition: { duration: 0.2, ease: "easeIn" } }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <div className="flex items-start justify-between gap-4 p-6 pb-4">
              <div>
                <Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title>
                {description && (
                  <Dialog.Description className="mt-1 text-sm leading-6 text-foreground/80">
                    {description}
                  </Dialog.Description>
                )}
              </div>
              <Dialog.Close
                aria-label="Close"
                className="glass-hover -mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-full"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
            {footer && (
              <div className="flex justify-end gap-2 border-t border-foreground/12 p-4">
                {footer}
              </div>
            )}
          </MotionContent>
        </Dialog.Portal>
      )}
    </AnimatePresence>
  )
}
