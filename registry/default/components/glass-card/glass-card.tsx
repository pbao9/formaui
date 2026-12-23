"use client"

import * as React from "react"
import { cn } from "cn"
import { motion, useMotionTemplate, useMotionValue, type HTMLMotionProps } from "motion/react"

export type GlassCardProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children?: React.ReactNode
  interactive?: boolean
}

export function GlassCard({
  children,
  className,
  interactive = true,
  onPointerMove,
  ...props
}: GlassCardProps) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const highlight = useMotionTemplate`radial-gradient(16rem circle at ${x}px ${y}px, oklch(1 0 0 / 0.32), transparent 70%)`

  return (
    <motion.div
      data-slot="glass-card"
      className={cn("group/glass glass relative rounded-3xl p-6 text-foreground", className)}
      whileHover={interactive ? { y: -4 } : undefined}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        const bounds = event.currentTarget.getBoundingClientRect()
        x.set(event.clientX - bounds.left)
        y.set(event.clientY - bounds.top)
      }}
      {...props}
    >
      {interactive && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/glass:opacity-100 dark:group-hover/glass:opacity-35"
          style={{ background: highlight }}
        />
      )}
      <div className="relative">{children}</div>
    </motion.div>
  )
}

export function GlassCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="glass-card-header" className={cn("space-y-1.5", className)} {...props} />
}

export function GlassCardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="glass-card-title"
      className={cn("text-lg leading-snug font-semibold", className)}
      {...props}
    />
  )
}

export function GlassCardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="glass-card-description"
      className={cn("text-sm leading-6 text-foreground/80", className)}
      {...props}
    />
  )
}

export function GlassCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="glass-card-content" className={cn("pt-5", className)} {...props} />
}

export function GlassCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-card-footer"
      className={cn("flex items-center gap-3 pt-5", className)}
      {...props}
    />
  )
}
