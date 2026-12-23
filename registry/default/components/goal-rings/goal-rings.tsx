"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type GoalRingItem = {
  id: string
  label: string
  value: number
  target: number
  unit?: string
  color?: string
}

export type GoalRingsProps = Omit<React.ComponentProps<"figure">, "children"> & {
  items: GoalRingItem[]
  title?: string
  subtitle?: string
  size?: number
}

const ringPalette = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6"]

export function GoalRings({
  items,
  title,
  subtitle,
  size = 200,
  className,
  ...props
}: GoalRingsProps) {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const strokeWidth = 12
  const ringGap = 7
  const cx = size / 2
  const cy = size / 2
  const maxR = size / 2 - strokeWidth

  const activeItem = items.find((item) => item.id === activeId) ?? items[0]
  const activePct = activeItem
    ? Math.round((activeItem.value / Math.max(1, activeItem.target)) * 100)
    : 0

  return (
    <figure
      data-slot="goal-rings"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      {(title || subtitle) && (
        <figcaption className="mb-4 space-y-0.5">
          {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </figcaption>
      )}

      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label={title ?? "Goal progress rings"}
            className="-rotate-90"
          >
            {items.map((item, idx) => {
              const r = Math.max(18, maxR - idx * (strokeWidth + ringGap))
              const circumference = 2 * Math.PI * r
              const ratio = Math.max(0, Math.min(1, item.value / Math.max(1, item.target)))
              const dashOffset = circumference * (1 - ratio)
              const color = item.color ?? ringPalette[idx % ringPalette.length]
              const dimmed = activeId !== null && activeId !== item.id

              return (
                <motion.g
                  key={item.id}
                  onMouseEnter={() => setActiveId(item.id)}
                  onMouseLeave={() => setActiveId(null)}
                  animate={{ opacity: dimmed ? 0.26 : 1 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeOpacity={0.16}
                    strokeWidth={strokeWidth}
                  />
                  <motion.circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={reducedMotion ? { strokeDashoffset: dashOffset } : { strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: dashOffset }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.68,
                      delay: reducedMotion ? 0 : idx * 0.08,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  />
                </motion.g>
              )
            })}
          </svg>
          {activeItem && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeItem.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                  className="flex flex-col items-center"
                >
                  <span className="max-w-24 truncate text-[11px] text-muted-foreground">
                    {activeItem.label}
                  </span>
                  <span className="font-mono text-xl font-semibold tabular-nums">{activePct}%</span>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>

        <ul className="w-full min-w-0 flex-1 space-y-2" aria-label="Goals">
          {items.map((item, idx) => {
            const pct = Math.round((item.value / Math.max(1, item.target)) * 100)
            const color = item.color ?? ringPalette[idx % ringPalette.length]
            return (
              <motion.li
                key={item.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.26,
                  delay: reducedMotion ? 0 : idx * 0.05,
                  ease: [0.23, 1, 0.32, 1],
                }}
              >
                <motion.button
                  type="button"
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ duration: 0.12 }}
                  onMouseEnter={() => setActiveId(item.id)}
                  onMouseLeave={() => setActiveId(null)}
                  onFocus={() => setActiveId(item.id)}
                  onBlur={() => setActiveId(null)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left text-xs transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    activeId === item.id && "bg-muted"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                    <strong className="font-semibold text-foreground">
                      {item.value.toLocaleString()}
                    </strong>
                    /{item.target.toLocaleString()}
                    {item.unit ?? ""} · {pct}%
                  </span>
                </motion.button>
              </motion.li>
            )
          })}
        </ul>
      </div>
    </figure>
  )
}
