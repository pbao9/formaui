"use client"

import * as React from "react"
import { cn } from "cn"

const sizes = { sm: "size-4 border-2", default: "size-7 border-3", lg: "size-10 border-4" }

export type GlassSpinProps = React.ComponentProps<"div"> & {
  spinning?: boolean
  label?: string
  showLabel?: boolean
  size?: keyof typeof sizes
  delay?: number
}

export function GlassSpin({
  spinning = true,
  label = "Loading",
  showLabel = false,
  size = "default",
  delay = 0,
  className,
  children,
  ...props
}: GlassSpinProps) {
  const [elapsed, setElapsed] = React.useState(false)
  const visible = spinning && (delay === 0 || elapsed)

  React.useEffect(() => {
    if (!spinning || !delay) return
    const timer = setTimeout(() => setElapsed(true), delay)
    return () => {
      clearTimeout(timer)
      setElapsed(false)
    }
  }, [spinning, delay])

  const indicator = (
    <span className="glass glass-soft inline-flex items-center gap-3 rounded-full p-3 text-sm font-medium text-foreground">
      <span
        aria-hidden
        className={cn(
          "animate-spin rounded-full border-foreground/20 border-t-primary motion-reduce:[animation-duration:3s]!",
          sizes[size]
        )}
      />
      <span className={showLabel ? "pr-2" : "sr-only"}>{label}</span>
    </span>
  )

  if (!children) {
    return (
      <div data-slot="glass-spin" role="status" className={className} {...props}>
        {visible && indicator}
      </div>
    )
  }

  return (
    <div
      data-slot="glass-spin"
      aria-busy={spinning}
      className={cn("relative", className)}
      {...props}
    >
      <div
        inert={visible}
        className={cn(
          "transition-[filter,opacity] duration-200",
          visible && "opacity-60 blur-[3px]"
        )}
      >
        {children}
      </div>
      <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
        {visible && indicator}
      </div>
    </div>
  )
}
