"use client"

import * as React from "react"
import { cn } from "cn"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

export type GlassDockItem = {
  id: string
  label: string
  icon: React.ReactNode
  href?: string
  active?: boolean
  onSelect?: () => void
}

export type GlassDockProps = Omit<React.ComponentProps<"nav">, "children" | "onSelect"> & {
  items: GlassDockItem[]
  size?: number
  magnification?: number
  reach?: number
}

export function GlassDock({
  items,
  size = 48,
  magnification = 1.5,
  reach = 130,
  className,
  "aria-label": ariaLabel = "Dock",
  ...props
}: GlassDockProps) {
  const pointerX = useMotionValue(Number.POSITIVE_INFINITY)
  const reducedMotion = useReducedMotion()

  return (
    <nav
      data-slot="glass-dock"
      aria-label={ariaLabel}
      className={cn("max-w-full", className)}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch" && !reducedMotion) pointerX.set(event.clientX)
      }}
      onPointerLeave={() => pointerX.set(Number.POSITIVE_INFINITY)}
      {...props}
    >
      <ul
        className="glass flex w-fit max-w-full items-end gap-2 rounded-3xl p-2"
        style={{ height: size + 16 }}
      >
        {items.map((item) => (
          <DockItem
            key={item.id}
            item={item}
            pointerX={pointerX}
            size={size}
            peak={size * magnification}
            reach={reach}
          />
        ))}
      </ul>
    </nav>
  )
}

function DockItem({
  item,
  pointerX,
  size,
  peak,
  reach,
}: {
  item: GlassDockItem
  pointerX: MotionValue<number>
  size: number
  peak: number
  reach: number
}) {
  const ref = React.useRef<HTMLLIElement>(null)
  const target = useTransform(pointerX, (value) => {
    const bounds = ref.current?.getBoundingClientRect()
    if (!bounds || !Number.isFinite(value)) return size
    const distance = Math.abs(value - bounds.left - bounds.width / 2)
    return distance >= reach
      ? size
      : size + (peak - size) * Math.cos((distance / reach) * (Math.PI / 2)) ** 2
  })
  const dimension = useSpring(target, { stiffness: 340, damping: 28, mass: 0.3 })

  const shared = {
    "aria-label": item.label,
    "aria-current": item.active ? ("page" as const) : undefined,
    onClick: item.onSelect,
    className:
      "grid size-full place-items-center rounded-[28%] bg-background text-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.4),0_2px_6px_oklch(0_0_0/0.18)] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-90 [&_svg]:size-[46%]",
  }

  return (
    <motion.li
      ref={ref}
      className="group/dock relative min-w-0 shrink"
      style={{ width: dimension, height: dimension }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 translate-y-1 rounded-lg bg-foreground px-2.5 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 transition duration-150 group-focus-within/dock:translate-y-0 group-focus-within/dock:opacity-100 group-hover/dock:translate-y-0 group-hover/dock:opacity-100"
      >
        {item.label}
      </span>
      {item.href ? (
        <a href={item.href} {...shared}>
          {item.icon}
        </a>
      ) : (
        <button type="button" {...shared}>
          {item.icon}
        </button>
      )}
      {item.active && (
        <span
          aria-hidden
          className="absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground"
        />
      )}
    </motion.li>
  )
}
