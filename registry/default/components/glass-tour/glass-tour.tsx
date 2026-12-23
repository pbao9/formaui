"use client"

import * as React from "react"
import { X } from "lucide-react"
import { motion } from "motion/react"
import { Popover } from "radix-ui"

export type GlassTourStep = {
  target: string
  title: string
  description?: React.ReactNode
  side?: "top" | "right" | "bottom" | "left"
}

export type GlassTourProps = {
  steps: GlassTourStep[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onFinish?: () => void
  padding?: number
}

type Box = { x: number; y: number; width: number; height: number }

export function GlassTour({ open, ...props }: GlassTourProps) {
  return open ? <TourSession {...props} /> : null
}

function TourSession({ steps, onOpenChange, onFinish, padding = 8 }: Omit<GlassTourProps, "open">) {
  const id = React.useId()
  const [index, setIndex] = React.useState(0)
  const [box, setBox] = React.useState<Box | null>(null)
  const step = steps[index]
  const last = index === steps.length - 1

  React.useEffect(() => {
    const element = document.querySelector(step.target)
    element?.scrollIntoView({ block: "center", inline: "nearest" })
    let frame = 0
    const measure = () => {
      const bounds =
        element?.getBoundingClientRect() ?? new DOMRect(innerWidth / 2, innerHeight / 2)
      const next = {
        x: bounds.x - padding,
        y: bounds.y - padding,
        width: bounds.width + padding * 2,
        height: bounds.height + padding * 2,
      }
      setBox((current) =>
        current && JSON.stringify(current) === JSON.stringify(next) ? current : next
      )
      frame = requestAnimationFrame(measure)
    }
    frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [step.target, padding])

  if (!box) return null

  return (
    <Popover.Root open modal onOpenChange={(open) => !open && onOpenChange(false)}>
      <Popover.Portal>
        <motion.div
          aria-hidden
          initial={{ ...box, opacity: 0 }}
          animate={{ ...box, opacity: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 40 }}
          className="pointer-events-none fixed top-0 left-0 z-50 rounded-2xl shadow-[0_0_0_200vmax_oklch(0.2_0.03_260/0.5)]"
        />
      </Popover.Portal>
      <Popover.Anchor
        aria-hidden
        className="pointer-events-none fixed"
        style={{ left: box.x, top: box.y, width: box.width, height: box.height }}
      />
      <Popover.Portal>
        <Popover.Content
          key={index}
          side={step.side ?? "bottom"}
          sideOffset={10}
          collisionPadding={12}
          aria-labelledby={`${id}-title`}
          aria-describedby={step.description ? `${id}-description` : undefined}
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          className="glass glass-strong z-60 w-76 max-w-[calc(100vw-1.5rem)] animate-in rounded-2xl p-5 text-foreground duration-200 outline-none fade-in-0 zoom-in-95 motion-reduce:animate-none"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 id={`${id}-title`} className="font-semibold">
              {step.title}
            </h3>
            <Popover.Close
              aria-label="End tour"
              className="glass-hover -mt-1 -mr-1.5 grid size-8 shrink-0 place-items-center rounded-full"
            >
              <X className="size-4" />
            </Popover.Close>
          </div>
          {step.description && (
            <div id={`${id}-description`} className="mt-1 text-sm leading-6 text-foreground/85">
              {step.description}
            </div>
          )}
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="tabular-nums">
              {index + 1} of {steps.length}
            </span>
            <span className="flex gap-1 font-medium">
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => setIndex(index - 1)}
                  className="glass-hover h-9 rounded-full px-4"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (!last) return setIndex(index + 1)
                  onFinish?.()
                  onOpenChange(false)
                }}
                className="h-9 rounded-full bg-primary px-4 text-primary-foreground"
              >
                {last ? "Done" : "Next"}
              </button>
            </span>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
