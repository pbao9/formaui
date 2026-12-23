"use client"

import * as React from "react"
import { cn } from "cn"
import { CircleAlert, CircleCheck, Info, X } from "lucide-react"
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react"
import { createPortal } from "react-dom"

const icons = {
  info: Info,
  success: CircleCheck,
  error: CircleAlert,
}

const positionClasses = {
  "top-left": "top-4 sm:right-auto",
  "top-center": "top-4",
  "top-right": "top-4 sm:left-auto",
  "left-center": "inset-y-0 my-auto h-fit sm:right-auto",
  "right-center": "inset-y-0 my-auto h-fit sm:left-auto",
  "bottom-left": "bottom-4 sm:right-auto",
  "bottom-center": "bottom-4",
  "bottom-right": "bottom-4 sm:left-auto",
}

export type GlassNotificationPosition = keyof typeof positionClasses
export type GlassNotificationStack = "list" | "pile" | "fan"

const positions = Object.keys(positionClasses) as GlassNotificationPosition[]

export type GlassNotificationOptions = {
  title: string
  description?: string
  tone?: keyof typeof icons
  duration?: number
  position?: GlassNotificationPosition
  action?: { label: string; onClick: () => void }
}

type GlassNotificationEntry = GlassNotificationOptions & {
  id: number
  duration: number
  position: GlassNotificationPosition
}

type GlassNotificationContextValue = {
  notify: (options: GlassNotificationOptions) => number
  dismiss: (id: number) => void
}

const subscribeToNothing = () => () => {}

const NotificationContext = React.createContext<GlassNotificationContextValue | null>(null)

export function useGlassNotifications() {
  const context = React.useContext(NotificationContext)
  if (!context) {
    throw new Error("useGlassNotifications must be used inside GlassNotificationProvider")
  }
  return context
}

export type GlassNotificationProviderProps = {
  children?: React.ReactNode
  position?: GlassNotificationPosition
  stack?: GlassNotificationStack
  duration?: number
  showProgress?: boolean
  limit?: number
  className?: string
}

export function GlassNotificationProvider({
  children,
  position = "bottom-right",
  stack = "list",
  duration = 5000,
  showProgress = false,
  limit = 3,
  className,
}: GlassNotificationProviderProps) {
  const [entries, setEntries] = React.useState<GlassNotificationEntry[]>([])
  const nextId = React.useRef(0)
  const mounted = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )

  const dismiss = React.useCallback(
    (id: number) => setEntries((current) => current.filter((entry) => entry.id !== id)),
    []
  )
  const notify = React.useCallback(
    (options: GlassNotificationOptions) => {
      const id = nextId.current++
      const entry = {
        ...options,
        id,
        duration: options.duration ?? duration,
        position: options.position ?? position,
      }
      setEntries((current) => {
        const next = [...current, entry]
        const kept = next.filter((item) => item.position === entry.position).slice(-limit)
        return next.filter((item) => item.position !== entry.position || kept.includes(item))
      })
      return id
    },
    [limit, duration, position]
  )
  const context = React.useMemo(() => ({ notify, dismiss }), [notify, dismiss])

  return (
    <NotificationContext value={context}>
      {children}
      {mounted &&
        createPortal(
          <section aria-label="Notifications">
            {positions.map((name) => (
              <NotificationStack
                key={name}
                position={name}
                stack={stack}
                entries={entries.filter((entry) => entry.position === name)}
                showProgress={showProgress}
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
  stack,
  entries,
  showProgress,
  onDismiss,
  className,
}: {
  position: GlassNotificationPosition
  stack: GlassNotificationStack
  entries: GlassNotificationEntry[]
  showProgress: boolean
  onDismiss: (id: number) => void
  className?: string
}) {
  const container = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const stacked = stack !== "list" && entries.length > 1
  const fromBottom = position.startsWith("bottom")
  const ordered = fromBottom ? entries : entries.toReversed()

  React.useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", closeOutside)
    return () => document.removeEventListener("pointerdown", closeOutside)
  }, [open])

  return (
    <div
      ref={container}
      data-slot="glass-notification-stack"
      data-position={position}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") {
          setOpen(event.currentTarget.contains(document.activeElement))
        }
      }}
      onClick={() => {
        if (stacked) setOpen(true)
      }}
      onFocus={() => setOpen(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(event.currentTarget.matches(":hover"))
        }
      }}
      className={cn(
        "pointer-events-none fixed inset-x-4 z-60 mx-auto flex flex-col gap-2 sm:w-88",
        positionClasses[position],
        stacked && open && "pointer-events-auto",
        className
      )}
    >
      <AnimatePresence
        mode="popLayout"
        anchorY={fromBottom ? "bottom" : "top"}
        onExitComplete={() =>
          setOpen(container.current?.matches(":hover, :focus-within") ?? false)
        }
      >
        {ordered.map((entry) => (
          <GlassNotification
            key={entry.id}
            entry={entry}
            depth={entries.length - 1 - entries.indexOf(entry)}
            stack={stack}
            collapsed={stacked && !open}
            paused={open}
            showProgress={showProgress}
            onDismiss={onDismiss}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

function getEdge(position: GlassNotificationPosition) {
  if (position.endsWith("left") || position.startsWith("left")) {
    return { axis: "x", sign: -1 } as const
  }
  if (position.endsWith("right") || position.startsWith("right")) {
    return { axis: "x", sign: 1 } as const
  }
  return { axis: "y", sign: position === "top-center" ? -1 : 1 } as const
}

function getStackPose(
  stack: GlassNotificationStack,
  position: GlassNotificationPosition,
  depth: number
) {
  const { axis, sign } = getEdge(position)
  const peek = position.startsWith("bottom") ? -1 : 1
  const side = axis === "x" ? sign : 1
  return stack === "fan"
    ? { y: peek * depth * 8, scale: 1, rotate: -peek * side * depth * 4 }
    : { y: peek * depth * 10, scale: 1 - depth * 0.05, rotate: 0 }
}

const spring = { type: "spring", stiffness: 420, damping: 34 } as const

function GlassNotification({
  ref,
  entry,
  depth,
  stack,
  collapsed,
  paused,
  showProgress,
  onDismiss,
}: {
  ref?: React.Ref<HTMLDivElement>
  entry: GlassNotificationEntry
  depth: number
  stack: GlassNotificationStack
  collapsed: boolean
  paused: boolean
  showProgress: boolean
  onDismiss: (id: number) => void
}) {
  const { id, title, description, tone = "info", duration, position, action } = entry
  const [dragging, setDragging] = React.useState(false)
  const [swiped, setSwiped] = React.useState(false)
  const remaining = useMotionValue(1)
  const Icon = icons[tone]
  const { axis, sign } = getEdge(position)
  const behind = collapsed && depth > 0
  const timed = Number.isFinite(duration)
  const held = paused || dragging

  React.useEffect(() => {
    if (held || !timed) return
    const countdown = animate(remaining, 0, {
      duration: (remaining.get() * duration) / 1000,
      ease: "linear",
      onComplete: () => onDismiss(id),
    })
    return () => countdown.stop()
  }, [held, timed, duration, id, onDismiss, remaining])

  return (
    <motion.div
      ref={ref}
      layout="position"
      initial={false}
      animate={
        collapsed ? getStackPose(stack, position, depth) : { y: 0, scale: 1, rotate: 0 }
      }
      transition={spring}
      style={{
        zIndex: 100 - depth,
        originX: axis === "y" ? 0.5 : sign === 1 ? 1 : 0,
        originY: position.startsWith("bottom") === (stack === "fan") ? 1 : 0,
      }}
      className={cn("pointer-events-auto w-full", behind ? "absolute inset-0" : "relative")}
    >
      <motion.div
        role={tone === "error" ? "alert" : "status"}
        data-slot="glass-notification"
        initial={{ opacity: 0, scale: 0.96, [axis]: sign * 16 }}
        animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
        exit={{
          opacity: 0,
          ...(swiped ? { [axis]: sign * 240 } : { scale: 0.9 }),
          transition: { duration: 0.16 },
        }}
        transition={spring}
        drag={axis}
        dragSnapToOrigin
        dragElastic={{
          left: sign === -1 ? 0.8 : 0.05,
          right: sign === 1 ? 0.8 : 0.05,
          top: sign === -1 ? 0.8 : 0.05,
          bottom: sign === 1 ? 0.8 : 0.05,
        }}
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        onDragStart={() => setDragging(true)}
        onDragEnd={(_, info) => {
          setDragging(false)
          if (info.offset[axis] * sign > (axis === "x" ? 90 : 48)) {
            setSwiped(true)
            onDismiss(id)
          }
        }}
        className="glass relative h-full rounded-2xl text-foreground"
      >
        <div
          className={cn(
            "flex items-start gap-3 p-3.5 pl-4 transition-opacity duration-150",
            behind && "pointer-events-none opacity-0"
          )}
        >
          <Icon
            aria-hidden
            className={cn("mt-0.5 size-5 shrink-0", tone === "error" && "text-destructive")}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-6 font-medium">{title}</p>
            {description && (
              <p className="text-sm leading-5 text-foreground/80">{description}</p>
            )}
            {action && (
              <button
                type="button"
                className="mt-2 text-sm font-semibold underline underline-offset-4"
                onClick={() => {
                  action.onClick()
                  onDismiss(id)
                }}
              >
                {action.label}
              </button>
            )}
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => onDismiss(id)}
            className="glass-hover grid size-7 shrink-0 place-items-center rounded-full"
          >
            <X className="size-3.5" />
          </button>
        </div>
        {timed && (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 overflow-hidden rounded-2xl",
              (!showProgress || behind) && "hidden"
            )}
          >
            <motion.div
              data-slot="glass-notification-progress"
              style={{ scaleX: remaining, originX: 0 }}
              className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground/50"
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
