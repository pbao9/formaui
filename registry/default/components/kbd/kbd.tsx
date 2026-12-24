import * as React from "react"
import { cn } from "cn"

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-input bg-card px-1.5 font-sans text-xs font-medium text-muted-foreground shadow-[0_2px_0_var(--border)]",
        className
      )}
      {...props}
    />
  )
}

export type KbdGroupProps = React.ComponentProps<"span"> & { keys: string[] }

export function KbdGroup({ keys, className, ...props }: KbdGroupProps) {
  return (
    <span data-slot="kbd-group" className={cn("inline-flex gap-1", className)} {...props}>
      {keys.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </span>
  )
}
