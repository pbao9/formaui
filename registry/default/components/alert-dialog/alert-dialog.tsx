"use client"

import * as React from "react"
import { cn } from "cn"
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react"
import { AlertDialog as AlertDialogPrimitive } from "radix-ui"

const tones = {
  info: { icon: Info, className: "bg-sky-500/14 ring-sky-500/7 text-sky-700 dark:text-sky-300" },
  success: { icon: CircleCheck, className: "bg-emerald-500/14 ring-emerald-500/7 text-emerald-700 dark:text-emerald-300" },
  warning: { icon: TriangleAlert, className: "bg-amber-500/14 ring-amber-500/7 text-amber-700 dark:text-amber-300" },
  danger: { icon: CircleAlert, className: "bg-red-500/14 ring-red-500/7 text-red-700 dark:text-red-300" },
}

const button =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export const AlertDialog = AlertDialogPrimitive.Root
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger

export function AlertDialogContent({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[oklch(0.22_0.03_262/0.45)] dark:bg-[oklch(0.08_0.01_260/0.7)]" />
      <div className="pointer-events-none fixed inset-0 z-50 grid grid-rows-[minmax(0,1fr)] place-items-center p-4">
        <AlertDialogPrimitive.Content
          data-slot="alert-dialog-content"
          className={cn(
            "pointer-events-auto max-h-full w-full max-w-sm overflow-y-auto rounded-2xl border bg-card p-6 text-center text-card-foreground shadow-[0_2px_8px_oklch(0.2_0.03_262/0.1),0_32px_72px_-20px_oklch(0.2_0.03_262/0.4)] outline-none",
            className
          )}
          {...props}
        />
      </div>
    </AlertDialogPrimitive.Portal>
  )
}

export function AlertDialogIcon({ tone = "info" }: { tone?: keyof typeof tones }) {
  const { icon: Icon, className } = tones[tone]
  return (
    <span className={cn("mx-auto mt-2 mb-5 grid size-12 place-items-center rounded-full ring-8", className)}>
      <Icon aria-hidden className="size-6" />
    </span>
  )
}

export function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title className={cn("text-lg font-semibold", className)} {...props} />
  )
}

export function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      className={cn("mt-2 text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  )
}

export function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:*:flex-1", className)}
      {...props}
    />
  )
}

export function AlertDialogCancel({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel
      className={cn(button, "border border-input bg-card hover:bg-accent", className)}
      {...props}
    />
  )
}

export function AlertDialogAction({
  tone = "default",
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & { tone?: "default" | "danger" }) {
  return (
    <AlertDialogPrimitive.Action
      className={cn(
        button,
        tone === "danger"
          ? "bg-red-700 text-white hover:bg-red-800"
          : "bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_1px_2px_oklch(0_0_0/0.16)] hover:bg-primary/90",
        className
      )}
      {...props}
    />
  )
}
