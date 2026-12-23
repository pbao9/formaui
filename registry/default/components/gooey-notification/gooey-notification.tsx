"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Bell,
  Check,
  Info,
  MessageCircle,
  PartyPopper,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react"
import { AnimatePresence, animate, motion, useIsPresent, useMotionValue } from "motion/react"
import { createPortal } from "react-dom"

const round = { borderRadius: 22, rotate: 0, scale: 1 }
const block = { borderRadius: 13, rotate: 0, scale: 0.92 }
const diamond = { borderRadius: 13, rotate: 45, scale: 0.8 }

const tones = {
  success: { icon: Check, shape: round, className: "bg-[oklch(0.75_0.15_165)] text-black/80" },
  error: { icon: X, shape: diamond, className: "bg-[oklch(0.6_0.21_27)] text-white" },
  warning: {
    icon: TriangleAlert,
    shape: block,
    className: "bg-[oklch(0.83_0.17_80)] text-black/80",
  },
  info: { icon: Info, shape: round, className: "bg-[oklch(0.55_0.23_264)] text-white" },
  action: { icon: Sparkles, shape: block, className: "bg-[oklch(0.55_0.22_300)] text-white" },
  message: {
    icon: MessageCircle,
    shape: round,
    className: "bg-[oklch(0.58_0.2_350)] text-white",
  },
  reminder: { icon: Bell, shape: round, className: "bg-[oklch(0.78_0.12_215)] text-black/80" },
  reward: { icon: PartyPopper, shape: round, className: "bg-[oklch(0.76_0.17_55)] text-black/80" },
  loading: { icon: null, shape: round, className: "bg-[oklch(0.55_0.23_264)] text-white" },
}

const positionClasses = {
  "top-left": "top-4 sm:right-auto",
  "top-center": "top-4",
  "top-right": "top-4 sm:left-auto",
  "bottom-left": "bottom-4 sm:right-auto",
  "bottom-center": "bottom-4",
  "bottom-right": "bottom-4 sm:left-auto",
}

const confetti = [
  { x: -30, y: -20, className: "size-2.5 bg-[oklch(0.83_0.17_80)]" },
  { x: -12, y: -36, className: "size-2 bg-[oklch(0.58_0.2_350)]" },
  { x: 14, y: -35, className: "size-3 bg-[oklch(0.75_0.15_165)]" },
  { x: 32, y: -16, className: "size-2 bg-[oklch(0.55_0.23_264)]" },
  { x: 24, y: 28, className: "size-2.5 bg-[oklch(0.6_0.21_27)]" },
  { x: -8, y: 36, className: "size-3 bg-[oklch(0.55_0.22_300)]" },
  { x: -33, y: 14, className: "size-2 bg-[oklch(0.75_0.15_165)]" },
]

export type GooeyNotificationVariant = "split" | "solid" | "bubble" | "drop"
export type GooeyNotificationTone = keyof typeof tones
export type GooeyNotificationPosition = keyof typeof positionClasses

export type GooeyNotificationOptions = {
  title: string
  description?: React.ReactNode
  tone?: GooeyNotificationTone
  variant?: GooeyNotificationVariant
  icon?: React.ReactNode
  image?: string
  progress?: number
  duration?: number
  position?: GooeyNotificationPosition
  action?: { label: string; onClick: () => void }
  cancel?: { label: string; onClick?: () => void }
}

export type GooeyNotificationPromiseOptions<Value> = {
  loading: GooeyNotificationOptions
  success: GooeyNotificationOptions | ((value: Value) => GooeyNotificationOptions)
  error: GooeyNotificationOptions | ((reason: unknown) => GooeyNotificationOptions)
}

type GooeyNotificationEntry = GooeyNotificationOptions & {
  id: number
  revision: number
  tone: GooeyNotificationTone
  variant: GooeyNotificationVariant
  duration: number
  position: GooeyNotificationPosition
}

type GooeyNotificationContextValue = {
  notify: (options: GooeyNotificationOptions) => number
  update: (id: number, options: GooeyNotificationOptions) => void
  promise: <Value>(
    task: Promise<Value>,
    options: GooeyNotificationPromiseOptions<Value>
  ) => Promise<Value>
  dismiss: (id: number) => void
}

const positions = Object.keys(positionClasses) as GooeyNotificationPosition[]
const dropSize = 44
const bodyTop = 34
const spring = { type: "spring", bounce: 0.3, duration: 0.65 } as const
const settle = { type: "spring", bounce: 0, duration: 0.4 } as const

const subscribeToNothing = () => () => {}

const NotificationContext = React.createContext<GooeyNotificationContextValue | null>(null)

export function useGooeyNotifications() {
  const context = React.useContext(NotificationContext)
  if (!context) {
    throw new Error("useGooeyNotifications must be used inside GooeyNotificationProvider")
  }
  return context
}

export type GooeyNotificationProviderProps = {
  children?: React.ReactNode
  position?: GooeyNotificationPosition
  duration?: number
  limit?: number
  variant?: GooeyNotificationVariant
  className?: string
}

export function GooeyNotificationProvider({
  children,
  position = "top-center",
  duration = 6000,
  limit = 3,
  variant = "split",
  className,
}: GooeyNotificationProviderProps) {
  const [entries, setEntries] = React.useState<GooeyNotificationEntry[]>([])
  const nextId = React.useRef(0)
  const mounted = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
  const filterId = React.useId()

  const dismiss = React.useCallback(
    (id: number) => setEntries((current) => current.filter((entry) => entry.id !== id)),
    []
  )
  const notify = React.useCallback(
    (options: GooeyNotificationOptions) => {
      const entry = {
        ...options,
        id: nextId.current++,
        revision: 0,
        tone: options.tone ?? "info",
        variant: options.variant ?? variant,
        duration: options.duration ?? duration,
        position: options.position ?? position,
      }
      setEntries((current) => {
        const next = [...current, entry]
        const kept = next.filter((item) => item.position === entry.position).slice(-limit)
        return next.filter((item) => item.position !== entry.position || kept.includes(item))
      })
      return entry.id
    },
    [duration, limit, position, variant]
  )
  const update = React.useCallback(
    (id: number, options: GooeyNotificationOptions) =>
      setEntries((current) =>
        current.map((entry) =>
          entry.id === id
            ? {
                ...options,
                id,
                revision: entry.revision + 1,
                tone: options.tone ?? "info",
                variant: options.variant ?? entry.variant,
                duration: options.duration ?? duration,
                position: options.position ?? entry.position,
              }
            : entry
        )
      ),
    [duration]
  )
  const promise = React.useCallback(
    <Value,>(task: Promise<Value>, options: GooeyNotificationPromiseOptions<Value>) => {
      const id = notify({ tone: "loading", ...options.loading })
      task.then(
        (value) => {
          const { success } = options
          update(id, {
            tone: "success",
            ...(typeof success === "function" ? success(value) : success),
          })
        },
        (reason) => {
          const { error } = options
          update(id, { tone: "error", ...(typeof error === "function" ? error(reason) : error) })
        }
      )
      return task
    },
    [notify, update]
  )
  const context = React.useMemo(
    () => ({ notify, update, promise, dismiss }),
    [notify, update, promise, dismiss]
  )

  return (
    <NotificationContext value={context}>
      {children}
      {mounted &&
        createPortal(
          <section aria-label="Notifications">
            <svg aria-hidden className="pointer-events-none absolute size-0">
              <filter
                id={filterId}
                x="0"
                y="0"
                width="100%"
                height="100%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
                <feColorMatrix
                  in="blur"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
                  result="goo"
                />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </svg>
            {positions.map((name) => (
              <NotificationStack
                key={name}
                position={name}
                entries={entries.filter((entry) => entry.position === name)}
                filterId={filterId}
                onDismiss={dismiss}
                className={className}
              />
            ))}
          </section>,
          document.body
        )}
    </NotificationContext>
  )
}

function NotificationStack({
  position,
  entries,
  filterId,
  onDismiss,
  className,
}: {
  position: GooeyNotificationPosition
  entries: GooeyNotificationEntry[]
  filterId: string
  onDismiss: (id: number) => void
  className?: string
}) {
  const container = React.useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = React.useState<number | null>(null)
  const held = activeId !== null
  const fromBottom = position.startsWith("bottom")
  const latestId = entries.at(-1)?.id

  const release = () => {
    if (!container.current?.matches(":hover, :focus-within")) setActiveId(null)
  }

  React.useEffect(() => {
    if (!held) return
    const releaseOutside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setActiveId(null)
    }
    document.addEventListener("pointerdown", releaseOutside)
    return () => document.removeEventListener("pointerdown", releaseOutside)
  }, [held])

  return (
    <div
      ref={container}
      data-slot="gooey-notification-stack"
      data-position={position}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch" && !event.currentTarget.matches(":focus-within")) {
          setActiveId(null)
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) release()
      }}
      className={cn(
        "pointer-events-none fixed inset-x-4 z-60 mx-auto flex flex-col gap-3 sm:w-104",
        positionClasses[position],
        className
      )}
    >
      <AnimatePresence
        mode="popLayout"
        anchorY={fromBottom ? "bottom" : "top"}
        onExitComplete={release}
      >
        {(fromBottom ? entries : entries.toReversed()).map((entry) => (
          <GooeyNotification
            key={entry.id}
            entry={entry}
            active={activeId === entry.id}
            latest={(activeId ?? latestId) === entry.id}
            held={held}
            filterId={filterId}
            onActivate={setActiveId}
            onDismiss={onDismiss}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

function useSize() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState({ width: 0, height: 0 })

  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => setSize({ width: element.offsetWidth, height: element.offsetHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element, { box: "border-box" })
    return () => observer.disconnect()
  }, [])

  return [ref, size] as const
}

function GooeyNotification({
  ref,
  entry,
  active,
  latest,
  held,
  filterId,
  onActivate,
  onDismiss,
}: {
  ref?: React.Ref<HTMLDivElement>
  entry: GooeyNotificationEntry
  active: boolean
  latest: boolean
  held: boolean
  filterId: string
  onActivate: (id: number) => void
  onDismiss: (id: number) => void
}) {
  const { id, revision, title, description, tone, variant, duration, position } = entry
  const { icon, image, progress, action, cancel } = entry
  const present = useIsPresent()
  const [header, headerSize] = useSize()
  const [body, bodySize] = useSize()
  const [split, setSplit] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const remaining = useMotionValue(1)

  const { icon: Icon, className: toneClass } = tones[tone]
  const loading = tone === "loading"
  const measured = progress !== undefined
  const percent = Math.round(Math.min(Math.max(progress ?? 0, 0), 1) * 100)
  const shape = measured || image ? round : tones[tone].shape
  const solid = variant === "solid"
  const bubble = variant === "bubble"
  const gap = bubble ? 28 : 10
  const timed = !loading && !measured && Number.isFinite(duration)
  const paused = held || dragging
  const released = split && present && (variant !== "drop" || active)
  const open = Boolean(description || action || cancel) && latest
  const cardWidth = open ? Math.max(headerSize.width, bodySize.width) : headerSize.width
  const cardHeight = open ? bodyTop + bodySize.height : dropSize
  const fromBottom = position.startsWith("bottom")
  const outward = fromBottom ? 1 : -1
  const mirrored = position.endsWith("right")
  const side = mirrored ? "right" : "left"
  const lean = released && active ? (mirrored ? -6 : 6) : 0
  const maxWidth = `calc(min(26rem, 100vw - 2rem) - ${dropSize + gap}px)`

  React.useEffect(() => {
    const timer = setTimeout(() => setSplit(true), 220)
    return () => clearTimeout(timer)
  }, [])

  React.useEffect(() => {
    remaining.set(1)
  }, [revision, remaining])

  React.useEffect(() => {
    if (paused || !timed) return
    const countdown = animate(remaining, 0, {
      duration: (remaining.get() * duration) / 1000,
      ease: "linear",
      onComplete: () => onDismiss(id),
    })
    return () => countdown.stop()
  }, [paused, timed, duration, revision, id, onDismiss, remaining])

  return (
    <motion.div
      ref={ref}
      layout="position"
      transition={settle}
      className={cn(
        "flex w-full",
        mirrored ? "justify-end" : position.endsWith("center") && "justify-center"
      )}
    >
      <motion.div
        role={tone === "error" ? "alert" : "status"}
        data-slot="gooey-notification"
        data-open={released && open}
        initial={{ opacity: 0, scale: 0.4, y: outward * 40, width: dropSize, height: dropSize }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          width: released ? dropSize + gap + cardWidth : dropSize,
          height: released ? cardHeight : dropSize,
        }}
        exit={{
          opacity: 0,
          scale: 0.4,
          width: dropSize,
          height: dropSize,
          transition: {
            ...settle,
            opacity: { duration: 0.16, delay: 0.26 },
            scale: { duration: 0.18, delay: 0.24 },
          },
        }}
        transition={released ? spring : settle}
        drag="y"
        dragSnapToOrigin
        dragElastic={{ top: fromBottom ? 0.05 : 0.6, bottom: fromBottom ? 0.6 : 0.05 }}
        dragConstraints={{ top: 0, bottom: 0 }}
        onDragStart={() => setDragging(true)}
        onDragEnd={(_, info) => {
          setDragging(false)
          if (info.offset.y * outward > 32) onDismiss(id)
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") onActivate(id)
        }}
        onClick={() => onActivate(id)}
        onFocus={() => onActivate(id)}
        className="pointer-events-auto relative shrink-0"
      >
        <div aria-hidden className="absolute -inset-4 drop-shadow-[0_6px_14px_rgb(0_0_0/0.16)]">
          <div className="absolute inset-0" style={{ filter: `url(#${filterId})` }}>
            <div className="absolute inset-4">
              <motion.div
                initial={false}
                animate={
                  released
                    ? { [side]: dropSize + gap, top: 0, width: cardWidth, height: cardHeight }
                    : { [side]: 12, top: 12, width: 20, height: 20 }
                }
                transition={released ? spring : settle}
                className={cn(
                  "absolute rounded-[22px] transition-colors duration-300",
                  solid ? toneClass : "bg-popover"
                )}
              />
              <motion.div
                initial={false}
                animate={{ x: lean }}
                transition={spring}
                style={{ [side]: 0 }}
                className="absolute top-0 size-11"
              >
                {loading && (
                  <div className="absolute inset-0 animate-spin [animation-duration:1.4s]">
                    <span
                      className={cn("absolute -top-2.5 left-3.5 size-4 rounded-full", toneClass)}
                    />
                    <span
                      className={cn("absolute -bottom-2.5 left-3.5 size-4 rounded-full", toneClass)}
                    />
                  </div>
                )}
                <motion.div
                  initial={false}
                  animate={shape}
                  transition={spring}
                  className={cn(
                    "size-full overflow-hidden transition-colors duration-300",
                    toneClass
                  )}
                >
                  {measured && (
                    <motion.div
                      initial={{ height: "100%" }}
                      animate={{ height: `${100 - percent}%` }}
                      transition={settle}
                      className="bg-black/35"
                    />
                  )}
                </motion.div>
              </motion.div>
            </div>
          </div>
          {bubble && (
            <div className="absolute inset-4">
              {[
                { size: 7, offset: 48, top: 26 },
                { size: 11, offset: 58, top: 17 },
              ].map(({ size, offset, top }, index) => (
                <motion.span
                  key={size}
                  initial={false}
                  animate={{ scale: released ? 1 : 0 }}
                  transition={{ ...spring, delay: released ? 0.08 * index : 0 }}
                  style={{ width: size, height: size, top, [side]: offset }}
                  className="absolute rounded-full bg-popover"
                />
              ))}
            </div>
          )}
          {tone === "reward" && split && (
            <div style={{ [side]: 16 }} className="absolute top-4 grid size-11 place-items-center">
              {confetti.map(({ x, y, className }) => (
                <motion.span
                  key={`${x},${y}`}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x, y, scale: 0, opacity: 1 }}
                  transition={{ duration: 0.9, ease: "easeOut", scale: { duration: 0.5, delay: 0.4 } }}
                  className={cn("col-start-1 row-start-1 rounded-full", className)}
                />
              ))}
            </div>
          )}
        </div>
        <motion.div
          initial={false}
          animate={{ x: lean }}
          transition={spring}
          style={{ [side]: 0 }}
          className={cn(
            "pointer-events-none absolute top-0 grid size-11 place-items-center",
            toneClass,
            "bg-transparent"
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={image ?? (measured ? "progress" : tone)}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.2 }}
            >
              {image ? (
                <motion.img
                  src={image}
                  alt=""
                  draggable={false}
                  className="size-9 rounded-full object-cover"
                />
              ) : measured ? (
                <span
                  role="progressbar"
                  aria-label={title}
                  aria-valuenow={percent}
                  className="text-xs font-bold tabular-nums"
                >
                  {percent}
                </span>
              ) : (
                (icon ?? (Icon && <Icon aria-hidden strokeWidth={2.5} className="size-5" />))
              )}
            </motion.span>
          </AnimatePresence>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, filter: "blur(4px)", width: 0, height: dropSize }}
          animate={
            released
              ? { opacity: 1, filter: "blur(0px)", width: cardWidth, height: cardHeight }
              : { opacity: 0, filter: "blur(4px)", width: 0, height: dropSize }
          }
          exit={{
            opacity: 0,
            filter: "blur(4px)",
            width: 0,
            height: dropSize,
            transition: { ...settle, opacity: { duration: 0.1 }, filter: { duration: 0.1 } },
          }}
          transition={{
            ...spring,
            opacity: { duration: 0.25, delay: 0.15 },
            filter: { duration: 0.25, delay: 0.15 },
          }}
          style={{ [side]: dropSize + gap }}
          className={cn(
            "absolute top-0 overflow-hidden rounded-[22px]",
            solid ? toneClass : "text-popover-foreground",
            "bg-transparent"
          )}
        >
          <div
            ref={header}
            style={{ maxWidth }}
            className={cn(
              "absolute top-0 left-0 flex h-11 w-max items-center px-4.5",
              active && "pr-12"
            )}
          >
            <span className="truncate text-sm font-semibold">{title}</span>
          </div>
          <motion.div
            ref={body}
            initial={false}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: open ? 0.25 : 0.1 }}
            style={{ top: bodyTop, maxWidth }}
            className={cn(
              "absolute left-0 w-max",
              (description || action || cancel) && "px-4.5 pb-4",
              !open && "pointer-events-none"
            )}
          >
            {description && (
              <div className={cn("text-sm leading-5", solid ? "opacity-95" : "opacity-75")}>
                {description}
              </div>
            )}
            {(action || cancel) && (
              <div className={cn("flex gap-2", description && "mt-3")}>
                {action && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      action.onClick()
                      onDismiss(id)
                    }}
                    className={cn(
                      "h-8 rounded-full px-4 text-sm font-medium",
                      solid
                        ? "bg-white text-black hover:bg-white/85"
                        : "bg-popover-foreground text-popover hover:opacity-85"
                    )}
                  >
                    {action.label}
                  </button>
                )}
                {cancel && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      cancel.onClick?.()
                      onDismiss(id)
                    }}
                    className="h-8 rounded-full bg-current/10 px-4 text-sm font-medium hover:bg-current/20"
                  >
                    {cancel.label}
                  </button>
                )}
              </div>
            )}
          </motion.div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={(event) => {
              event.stopPropagation()
              onDismiss(id)
            }}
            className={cn(
              "absolute top-2 right-2.5 grid size-7 place-items-center rounded-full transition-opacity hover:bg-current/10",
              !active && "pointer-events-none opacity-0"
            )}
          >
            <X aria-hidden className="size-3.5" />
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
