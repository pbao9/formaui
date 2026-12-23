"use client"

import * as React from "react"
import { cn } from "cn"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "motion/react"

const spring = { stiffness: 260, damping: 24, mass: 0.6 }

export type AnimatedCardProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children?: React.ReactNode
  maxTilt?: number
  glare?: boolean
}

export function AnimatedCard({
  children,
  className,
  maxTilt = 9,
  glare = true,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: AnimatedCardProps) {
  const reducedMotion = useReducedMotion()
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const active = useMotionValue(0)

  const rotateX = useSpring(useTransform(y, [0, 1], [maxTilt, -maxTilt]), spring)
  const rotateY = useSpring(useTransform(x, [0, 1], [-maxTilt, maxTilt]), spring)
  const glareOpacity = useSpring(active, spring)
  const glareX = useTransform(x, (value) => `${value * 100}%`)
  const glareY = useTransform(y, (value) => `${value * 100}%`)
  const glareBackground = useMotionTemplate`radial-gradient(22rem circle at ${glareX} ${glareY}, color-mix(in oklab, currentColor 13%, transparent), transparent 65%)`

  return (
    <motion.div
      data-slot="animated-card"
      className={cn(
        "relative rounded-2xl border bg-card p-6 text-card-foreground shadow-sm [transform-style:preserve-3d]",
        className
      )}
      style={{ transformPerspective: 900, rotateX, rotateY, ...style }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (reducedMotion || event.pointerType === "touch") return
        const bounds = event.currentTarget.getBoundingClientRect()
        x.set((event.clientX - bounds.left) / bounds.width)
        y.set((event.clientY - bounds.top) / bounds.height)
        active.set(1)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        x.set(0.5)
        y.set(0.5)
        active.set(0)
      }}
      {...props}
    >
      {children}
      {glare && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ opacity: glareOpacity, background: glareBackground }}
        />
      )}
    </motion.div>
  )
}

export type AnimatedCardLayerProps = React.ComponentProps<"div"> & {
  depth?: number
}

export function AnimatedCardLayer({ depth = 24, style, ...props }: AnimatedCardLayerProps) {
  return (
    <div
      data-slot="animated-card-layer"
      style={{ transform: `translateZ(${depth}px)`, ...style }}
      {...props}
    />
  )
}
