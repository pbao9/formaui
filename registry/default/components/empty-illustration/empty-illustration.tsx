"use client"

import * as React from "react"
import { cn } from "cn"
import { motion, useReducedMotion } from "motion/react"

export type EmptyIllustrationScene = "inbox" | "search" | "folder" | "offline"

export type EmptyIllustrationProps = Omit<React.ComponentProps<"svg">, "children"> & {
  scene?: EmptyIllustrationScene
  animated?: boolean
}

type SceneProps = { front: string; back: string; paper: string; moving: boolean }

const float = (distance: number, duration: number, delay = 0) => ({
  animate: { y: [0, -distance, 0] },
  transition: { duration, delay, repeat: Infinity, ease: "easeInOut" as const },
})

const rise = {
  initial: { y: 16 },
  animate: { y: 0 },
  transition: { type: "spring" as const, stiffness: 180, damping: 13, delay: 0.1 },
}

const ink = "fill-none stroke-(--empty-accent) [stroke-linecap:round]"

function Sheet({ paper, x, y, rotate }: { paper: string; x: number; y: number; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} 24 30)`}>
      <rect width="48" height="60" rx="7" fill={paper} className="stroke-(--empty-line)" />
      <path d="M10 15h16M10 25h28M10 35h22" className={cn(ink, "opacity-35")} strokeWidth="3.5" />
    </g>
  )
}

function InboxScene({ front, back, paper, moving }: SceneProps) {
  return (
    <>
      <path d="M62 78 72 64h56l10 14v14H62z" fill={back} />
      <motion.g {...(moving && rise)}>
        <Sheet paper={paper} x={88} y={33} rotate={9} />
        <Sheet paper={paper} x={68} y={29} rotate={-7} />
      </motion.g>
      <path d="M62 78 45 90q-3 2 0 4l14 6 9-20zM138 78l17 12q3 2 0 4l-14 6-9-20z" fill={back} />
      <path d="M60 78h80v36a10 10 0 0 1-10 10H70a10 10 0 0 1-10-10z" fill={front} />
      <path d="M88 96v2M112 96v2" className="fill-none stroke-white [stroke-linecap:round]" strokeWidth="4.5" />
      <path d="M94 105q6 5 12 0" className="fill-none stroke-white [stroke-linecap:round]" strokeWidth="3" />
    </>
  )
}

function SearchScene({ front, back, paper, moving }: SceneProps) {
  return (
    <>
      <motion.g {...(moving && rise)}>
        <rect x="58" y="36" width="66" height="86" rx="10" fill={paper} className="stroke-(--empty-line)" />
        <rect x="70" y="49" width="18" height="18" rx="6" fill={back} />
        <path d="M96 54h16M96 62h10M70 80h40M70 91h30M70 102h36" className={cn(ink, "opacity-35")} strokeWidth="4" />
      </motion.g>
      <motion.g
        {...(moving && {
          animate: { x: [0, -7, 3, 0], y: [0, 5, 8, 0] },
          transition: { duration: 6, repeat: Infinity, ease: "easeInOut" },
        })}
      >
        <path d="m138 106 13 14" stroke={front} strokeWidth="10" strokeLinecap="round" />
        <circle cx="122" cy="88" r="22" className="fill-(--empty-paper) opacity-80" />
        <circle cx="122" cy="88" r="22" fill="none" stroke={front} strokeWidth="7" />
        <path d="M109 84a14 14 0 0 1 9-9" className="fill-none stroke-white [stroke-linecap:round]" strokeWidth="3.5" />
      </motion.g>
    </>
  )
}

function FolderScene({ front, back, paper, moving }: SceneProps) {
  return (
    <>
      <path d="M52 54a9 9 0 0 1 9-9h22q5 0 8 4l5 6h43a9 9 0 0 1 9 9v50H52z" fill={back} />
      <motion.g {...(moving && rise)}>
        <Sheet paper={paper} x={92} y={42} rotate={7} />
        <Sheet paper={paper} x={66} y={40} rotate={-4} />
      </motion.g>
      <path d="M43 86q-1-9 8-9h98q9 0 8 9l-5 29q-1 9-10 9H58q-9 0-10-9z" fill={front} />
      <path d="M62 91h24" className="fill-none stroke-white/70 [stroke-linecap:round]" strokeWidth="5" />
    </>
  )
}

function OfflineScene({ front, back, moving }: SceneProps) {
  return (
    <>
      <motion.g {...(moving && float(5, 4))}>
        <path d="M74 92a22 22 0 0 1-3-43 31 31 0 0 1 59-5 24 24 0 0 1-1 48z" fill={front} />
        <path d="M80 57a18 18 0 0 1 14-15" className="fill-none stroke-white/60 [stroke-linecap:round]" strokeWidth="5" />
        <path d="M88 66v2M112 66v2" className="fill-none stroke-white [stroke-linecap:round]" strokeWidth="4.5" />
        <path d="M94 78q6-5 12 0" className="fill-none stroke-white [stroke-linecap:round]" strokeWidth="3" />
      </motion.g>
      <path d="M36 118h34q8 0 8-7" stroke={back} strokeWidth="5" className="fill-none [stroke-linecap:round]" />
      <path d="M164 118h-34q-8 0-8-7" stroke={back} strokeWidth="5" className="fill-none [stroke-linecap:round]" />
      <path d="M71 101h14v4a7 7 0 0 1-14 0zM115 101h14v4a7 7 0 0 1-14 0z" fill={front} />
      <path d="m100 101v7M92 104l3 5M108 104l-3 5" className={ink} strokeWidth="3" />
    </>
  )
}

const scenes = {
  inbox: InboxScene,
  search: SearchScene,
  folder: FolderScene,
  offline: OfflineScene,
}

const bubbles = [
  { cx: 34, cy: 54, r: 6, distance: 7, duration: 4.2 },
  { cx: 48, cy: 32, r: 3.5, distance: 9, duration: 3.6 },
  { cx: 166, cy: 42, r: 8, distance: 8, duration: 5 },
  { cx: 176, cy: 70, r: 4, distance: 6, duration: 3.9 },
]

export function EmptyIllustration({
  scene = "inbox",
  animated = true,
  className,
  ...props
}: EmptyIllustrationProps) {
  const id = React.useId()
  const reduced = useReducedMotion()
  const moving = animated && !reduced
  const Scene = scenes[scene]
  const labelled = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined

  return (
    <svg
      viewBox="0 0 200 144"
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      data-slot="empty-illustration"
      data-scene={scene}
      className={cn(
        "h-36 w-auto overflow-visible [--empty-accent:oklch(0.6_0.17_262)] [--empty-line:oklch(0.85_0.03_262)] [--empty-paper:oklch(0.995_0.003_262)] dark:[--empty-line:oklch(0.5_0.03_262)] dark:[--empty-paper:oklch(0.36_0.025_262)]",
        className
      )}
      {...props}
    >
      <defs>
        <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="color-mix(in oklab, var(--empty-accent) 78%, white)" />
          <stop offset="1" stopColor="var(--empty-accent)" />
        </linearGradient>
        <linearGradient id={`${id}-back`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="color-mix(in oklab, var(--empty-accent) 45%, var(--empty-paper))" />
          <stop offset="1" stopColor="color-mix(in oklab, var(--empty-accent) 65%, var(--empty-paper))" />
        </linearGradient>
      </defs>

      <g className="fill-foreground/6">
        <rect x="22" y="62" width="132" height="26" rx="13" />
        <rect x="46" y="36" width="108" height="34" rx="17" />
        <rect x="62" y="84" width="120" height="22" rx="11" />
      </g>
      <ellipse cx="100" cy="130" rx="66" ry="7" className="fill-foreground/8" />

      <Scene
        key={scene}
        front={`url(#${id}-front)`}
        back={`url(#${id}-back)`}
        paper="var(--empty-paper)"
        moving={moving}
      />

      {bubbles.map(({ cx, cy, r, distance, duration }) => (
        <motion.g key={cx} {...(moving && float(distance, duration, cx / 200))}>
          <circle cx={cx} cy={cy} r={r} className="fill-(--empty-accent)/15 stroke-(--empty-accent)/50" />
          <circle cx={cx - r * 0.3} cy={cy - r * 0.35} r={r * 0.22} className="fill-white" />
        </motion.g>
      ))}
    </svg>
  )
}
