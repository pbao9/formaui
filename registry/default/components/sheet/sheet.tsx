"use client"

import * as React from "react"
import { cn } from "cn"
import { X } from "lucide-react"
import { Dialog } from "radix-ui"

const sides = {
  right: "inset-y-0 right-0 w-[min(24rem,100vw)] border-l",
  left: "inset-y-0 left-0 w-[min(24rem,100vw)] border-r",
  top: "inset-x-0 top-0 max-h-[80dvh] border-b",
  bottom: "inset-x-0 bottom-0 max-h-[80dvh] rounded-t-2xl border-t",
}

export const Sheet = Dialog.Root
export const SheetTrigger = Dialog.Trigger
export const SheetClose = Dialog.Close

export type SheetContentProps = React.ComponentProps<typeof Dialog.Content> & {
  side?: keyof typeof sides
}

export function SheetContent({ side = "right", className, children, ...props }: SheetContentProps) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-[oklch(0.22_0.03_262/0.45)] dark:bg-[oklch(0.08_0.01_260/0.7)]" />
      <Dialog.Content
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col bg-card text-card-foreground shadow-[0_2px_8px_oklch(0.2_0.03_262/0.1),0_32px_72px_-20px_oklch(0.2_0.03_262/0.4)] outline-none",
          sides[side],
          className
        )}
        {...props}
      >
        {children}
        <Dialog.Close
          aria-label="Close"
          className="absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X className="size-4" />
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  )
}

export function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("p-6 pr-14 pb-4", className)} {...props} />
}

export function SheetTitle({ className, ...props }: React.ComponentProps<typeof Dialog.Title>) {
  return <Dialog.Title className={cn("text-lg font-semibold", className)} {...props} />
}

export function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof Dialog.Description>) {
  return (
    <Dialog.Description
      className={cn("mt-1 text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  )
}

export function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 pb-6", className)} {...props} />
}

export function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex justify-end gap-2 border-t bg-muted/50 p-4", className)} {...props} />
}
