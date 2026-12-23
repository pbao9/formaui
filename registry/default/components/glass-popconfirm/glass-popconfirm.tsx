"use client"

import * as React from "react"
import { cn } from "cn"
import { CircleAlert, LoaderCircle } from "lucide-react"
import { Popover } from "radix-ui"

export type GlassPopconfirmProps = Omit<
  React.ComponentProps<typeof Popover.Trigger>,
  "asChild" | "title"
> & {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: "default" | "danger"
  side?: "top" | "right" | "bottom" | "left"
  onConfirm: () => void | Promise<void>
  onCancel?: () => void
}

export function GlassPopconfirm({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  side = "top",
  onConfirm,
  onCancel,
  ...props
}: GlassPopconfirmProps) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)

  const confirm = async () => {
    setPending(true)
    try {
      await onConfirm()
      setOpen(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (pending) return
        setOpen(next)
        if (!next) onCancel?.()
      }}
    >
      <Popover.Trigger data-slot="glass-popconfirm" {...props} />
      <Popover.Portal>
        <Popover.Content
          role="alertdialog"
          side={side}
          sideOffset={10}
          collisionPadding={12}
          aria-labelledby={`${id}-title`}
          aria-describedby={description ? `${id}-description` : undefined}
          className="glass glass-strong z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-2xl p-4 text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <div className="flex gap-3">
            <CircleAlert
              aria-hidden
              className={cn(
                "mt-0.5 size-5 shrink-0",
                tone === "danger" ? "text-red-700 dark:text-red-300" : "text-primary"
              )}
            />
            <div>
              <p id={`${id}-title`} className="text-sm leading-6 font-semibold">
                {title}
              </p>
              {description && (
                <p id={`${id}-description`} className="text-sm leading-5 text-foreground/80">
                  {description}
                </p>
              )}
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2 text-sm font-medium">
            <Popover.Close
              disabled={pending}
              className="glass-hover h-9 rounded-full px-4 disabled:opacity-50"
            >
              {cancelLabel}
            </Popover.Close>
            <button
              type="button"
              disabled={pending}
              onClick={confirm}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full px-4 disabled:opacity-70",
                tone === "danger" ? "bg-red-700 text-white" : "bg-primary text-primary-foreground"
              )}
            >
              {pending && (
                <LoaderCircle
                  aria-hidden
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
              )}
              {confirmLabel}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
