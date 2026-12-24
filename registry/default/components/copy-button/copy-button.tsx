"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, TriangleAlert } from "lucide-react"

const icons = { idle: Copy, copied: Check, failed: TriangleAlert }

export type CopyButtonProps = Omit<React.ComponentProps<"button">, "value"> & {
  value: string
  label?: string
}

export function CopyButton({
  value,
  label = "Copy",
  className,
  children,
  onClick,
  ...props
}: CopyButtonProps) {
  const [state, setState] = React.useState<keyof typeof icons>("idle")
  const Icon = icons[state]

  React.useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 1500)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <button
      type="button"
      data-slot="copy-button"
      aria-label={children ? undefined : label}
      onClick={(event) => {
        onClick?.(event)
        Promise.resolve()
          .then(() => navigator.clipboard.writeText(value))
          .then(
            () => setState("copied"),
            () => setState("failed")
          )
      }}
      className={cn(
        "inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-card px-2.5 text-sm font-medium hover:bg-accent active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
      {...props}
    >
      <Icon aria-hidden className="size-4" />
      {children}
      <span aria-live="polite" className="sr-only">
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : ""}
      </span>
    </button>
  )
}
