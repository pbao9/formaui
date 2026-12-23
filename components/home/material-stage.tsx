"use client"

import * as React from "react"
import { GripHorizontal } from "lucide-react"
import { animate, motion, useMotionValue } from "motion/react"

import { CopyButton } from "@/components/documentation/copy-button"

const controls = [
  { id: "blur", label: "Blur", min: 0, max: 48, unit: "px" },
  { id: "tint", label: "Tint", min: 55, max: 95, unit: "%" },
  { id: "corner", label: "Corner", min: 0, max: 56, unit: "px" },
] as const

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

export function MaterialStage({ children }: { children: React.ReactNode }) {
  const stage = React.useRef<HTMLDivElement>(null)
  const pane = React.useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [values, setValues] = React.useState({ blur: 18, tint: 64, corner: 32 })

  const css = `background: color-mix(in oklab, var(--background) ${values.tint}%, transparent);
backdrop-filter: blur(${values.blur}px) saturate(170%);
border-radius: ${values.corner}px;`

  const nudge = (event: React.KeyboardEvent) => {
    const direction = arrows[event.key]
    if (!direction || !stage.current || !pane.current) return
    event.preventDefault()
    const outer = stage.current.getBoundingClientRect()
    const inner = pane.current.getBoundingClientRect()
    const step = 32
    const dx = Math.min(
      outer.right - inner.right,
      Math.max(outer.left - inner.left, direction[0] * step)
    )
    const dy = Math.min(
      outer.bottom - inner.bottom,
      Math.max(outer.top - inner.top, direction[1] * step)
    )
    animate(x, x.get() + dx, { duration: 0.15 })
    animate(y, y.get() + dy, { duration: 0.15 })
  }

  return (
    <div ref={stage} className="relative grid place-items-center">
      {children}
      <motion.div
        ref={pane}
        drag
        dragConstraints={stage}
        dragElastic={0.06}
        dragMomentum={false}
        style={{
          x,
          y,
          borderRadius: values.corner,
          ["--glass-blur" as string]: `${values.blur}px`,
          backgroundColor: `color-mix(in oklab, var(--background) ${values.tint}%, transparent)`,
        }}
        className="glass absolute w-[min(19rem,82%)] cursor-grab touch-none p-6 active:cursor-grabbing"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Shape the glass</h2>
          <button
            type="button"
            aria-label="Move the pane with arrow keys"
            onKeyDown={nudge}
            className="glass-hover -mr-2 grid size-9 cursor-grab place-items-center rounded-full"
          >
            <GripHorizontal className="size-4" />
          </button>
        </div>
        <div className="mt-3 space-y-3 text-sm">
          {controls.map(({ id, label, min, max, unit }) => (
            <label key={id} className="block">
              <span className="flex justify-between">
                {label}
                <span className="tabular-nums">
                  {values[id]}
                  {unit}
                </span>
              </span>
              <input
                type="range"
                min={min}
                max={max}
                value={values[id]}
                onPointerDownCapture={(event) => event.stopPropagation()}
                onChange={(event) =>
                  setValues((current) => ({ ...current, [id]: Number(event.target.value) }))
                }
                className="mt-1.5 w-full cursor-pointer accent-foreground"
              />
            </label>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-foreground/15 pt-3 text-sm">
          Copy this as CSS
          <CopyButton
            text={css}
            label="Copy glass CSS"
            className="-mr-2 rounded-full text-foreground hover:bg-foreground/10"
          />
        </div>
      </motion.div>
    </div>
  )
}
