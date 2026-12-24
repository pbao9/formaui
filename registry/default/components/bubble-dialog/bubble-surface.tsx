"use client"

import * as React from "react"
import { cn } from "cn"
import { motion, useReducedMotion } from "motion/react"

export type BubbleEffect = "bubble" | "gooey" | "jelly"
export type BubbleFinish = "solid" | "glass"

type Point = { x: number; y: number }

type BubbleContextValue = {
  open: boolean
  origin: Point
  setOrigin: (origin: Point) => void
}

const center: Point = { x: 0, y: 0 }

const BubbleContext = React.createContext<BubbleContextValue>({
  open: false,
  origin: center,
  setOrigin: () => {},
})

export type BubbleRootProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function useBubbleRoot({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}: Omit<BubbleRootProps, "children">) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const [origin, setOrigin] = React.useState(center)
  const open = controlledOpen ?? internalOpen
  const context = React.useMemo(() => ({ open, origin, setOrigin }), [open, origin])

  return {
    context,
    rootProps: {
      open,
      onOpenChange: (next: boolean) => {
        setInternalOpen(next)
        if (!next) setOrigin(center)
        onOpenChange?.(next)
      },
    },
  }
}

export const BubbleProvider = BubbleContext

export const useBubbleOpen = () => React.useContext(BubbleContext).open

export function useBubbleOrigin() {
  const { setOrigin } = React.useContext(BubbleContext)
  return (element: Element) => {
    const { left, top, width, height } = element.getBoundingClientRect()
    setOrigin({
      x: left + width / 2 - window.innerWidth / 2,
      y: top + height / 2 - window.innerHeight / 2,
    })
  }
}

export const bubbleOverlayMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 },
}

const leave = { duration: 0.15, ease: "easeIn" } as const

export function useBubbleMotion(effect: BubbleEffect) {
  const { origin } = React.useContext(BubbleContext)
  const reduced = useReducedMotion()

  if (reduced) return {}

  const exit = { scale: 0.94, y: 8, transition: leave }

  if (effect === "jelly") {
    return {
      initial: { y: 36, scaleX: 0.7, scaleY: 0.5 },
      animate: {
        y: 0,
        scaleX: [0.7, 1.05, 0.975, 1.01, 1],
        scaleY: [0.5, 0.95, 1.035, 0.99, 1],
      },
      exit,
      transition: { duration: 0.65, ease: "easeOut" as const },
    }
  }
  if (effect === "bubble") {
    return {
      initial: { x: origin.x, y: origin.y, scale: 0.12 },
      animate: { x: 0, y: 0, scale: 1 },
      exit,
      transition: { type: "spring" as const, bounce: 0.32, duration: 0.6 },
    }
  }
  return { exit }
}

const orbs = [
  { left: "6%", top: "0%", x: -34, y: -46, size: 26, delay: 0.2 },
  { left: "28%", top: "0%", x: -8, y: -64, size: 14, delay: 0.3 },
  { left: "78%", top: "0%", x: 16, y: -54, size: 20, delay: 0.24 },
  { left: "100%", top: "24%", x: 44, y: -26, size: 16, delay: 0.32 },
  { left: "100%", top: "82%", x: 34, y: 30, size: 24, delay: 0.26 },
  { left: "0%", top: "70%", x: -42, y: 18, size: 18, delay: 0.34 },
]

function Orbs() {
  return orbs.map(({ left, top, x, y, size, delay }) => (
    <motion.span
      key={`${left}${top}`}
      aria-hidden
      className="pointer-events-none absolute rounded-full border border-white/60 bg-[radial-gradient(circle_at_32%_28%,rgb(255_255_255/0.85),rgb(255_255_255/0.18)_45%,rgb(255_255_255/0.32))]"
      style={{ left, top, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
      initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
      animate={{ x, y, scale: [0, 1, 1, 1.4], opacity: [1, 1, 1, 0] }}
      exit={{ opacity: 0, transition: leave }}
      transition={{ duration: 1.1, delay, ease: "easeOut", times: [0, 0.35, 0.82, 1] }}
    />
  ))
}

function Liquid() {
  const { origin } = React.useContext(BubbleContext)
  const reduced = useReducedMotion()
  const [settled, setSettled] = React.useState(false)
  const [start] = React.useState(origin)
  const filterId = React.useId()
  const reach = { x: Math.abs(start.x) + 96, y: Math.abs(start.y) + 96 }

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute drop-shadow-[0_18px_30px_rgb(0_0_0/0.22)]"
      style={{ inset: `${-reach.y}px ${-reach.x}px` }}
      initial={{ opacity: reduced ? 0 : 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: leave }}
    >
      <svg className="absolute size-0">
        <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
        </filter>
      </svg>
      <div
        className="absolute inset-0"
        style={{ filter: settled || reduced ? undefined : `url(#${filterId})` }}
      >
        <div className="absolute" style={{ inset: `${reach.y}px ${reach.x}px` }}>
          <motion.div
            className="absolute inset-0 rounded-[1.75rem] bg-popover"
            initial={
              reduced
                ? false
                : { x: start.x, y: start.y, scaleX: 0.14, scaleY: 0.2, borderRadius: 200 }
            }
            animate={{ x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 28 }}
            transition={{ type: "spring", bounce: 0.24, duration: 0.7 }}
            onAnimationComplete={() => setSettled(true)}
          />
          {!reduced &&
            !settled &&
            [0.06, 0.13, 0.2].map((delay, index) => (
              <motion.span
                key={delay}
                className="absolute top-1/2 left-1/2 -mt-7 -ml-7 size-14 rounded-full bg-popover"
                initial={{ x: start.x, y: start.y, scale: 1 - index * 0.2 }}
                animate={{ x: 0, y: 0, scale: 0.5 }}
                transition={{ type: "spring", bounce: 0, duration: 0.5, delay }}
              />
            ))}
        </div>
      </div>
    </motion.div>
  )
}

export function BubbleSurface({
  effect,
  finish,
  close,
  children,
}: {
  effect: BubbleEffect
  finish: BubbleFinish
  close?: React.ReactNode
  children?: React.ReactNode
}) {
  const reduced = useReducedMotion()

  return (
    <>
      {effect === "bubble" && !reduced && <Orbs />}
      {effect === "gooey" ? (
        <Liquid />
      ) : (
        <motion.div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0",
            finish === "glass" ? "glass glass-strong" : "border border-border bg-popover shadow-2xl"
          )}
          initial={{ opacity: 0, borderRadius: effect === "bubble" && !reduced ? 180 : 28 }}
          animate={{ opacity: 1, borderRadius: 28 }}
          exit={{ opacity: 0, transition: leave }}
          transition={{ duration: 0.4, ease: "easeOut", opacity: { duration: 0.16 } }}
        />
      )}
      <motion.div
        className="relative"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.22, delay: reduced ? 0 : effect === "gooey" ? 0.3 : 0.12 }}
      >
        <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[1.75rem] p-6">
          {children}
        </div>
        {close}
      </motion.div>
    </>
  )
}

const iconTones = {
  default: "bg-primary/12 text-primary",
  success: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  danger: "bg-destructive/12 text-destructive",
}

export type BubbleIconProps = {
  children?: React.ReactNode
  className?: string
  tone?: keyof typeof iconTones
}

export function BubbleIcon({ children, className, tone = "default" }: BubbleIconProps) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      aria-hidden
      className={cn(
        "relative mb-4 grid size-14 place-items-center rounded-full [&_svg]:size-6",
        iconTones[tone],
        className
      )}
      initial={reduced ? false : { scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.24 }}
    >
      {!reduced && (
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-current"
          initial={{ scale: 0.8, opacity: 0.6 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 0.7, delay: 0.42, ease: "easeOut" }}
        />
      )}
      {children}
    </motion.div>
  )
}
