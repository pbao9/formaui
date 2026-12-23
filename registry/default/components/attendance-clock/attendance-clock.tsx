"use client"

import * as React from "react"
import { cn } from "cn"
import { Clock, Coffee, LogIn, LogOut, MapPin } from "lucide-react"

export type AttendanceSurfaceVariant = "solid" | "glass"
export type AttendanceState = "clocked-out" | "working" | "on-break"

export type AttendanceClockProps = Omit<React.ComponentProps<"div">, "children"> & {
  employeeName: string
  shiftLabel?: string
  location?: string
  weeklyHours?: number
  weeklyTarget?: number
  initialState?: AttendanceState
  initialSeconds?: number
  variant?: AttendanceSurfaceVariant
  onStateChange?: (state: AttendanceState) => void
}

function formatDuration(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600)
  const mins = Math.floor((totalSeconds % 3600) / 60)
  const secs = totalSeconds % 60
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":")
}

export function AttendanceClock({
  employeeName,
  shiftLabel = "09:00 – 18:00 · Standard Shift",
  location = "Hybrid · HQ Floor 4",
  weeklyHours = 32.5,
  weeklyTarget = 40,
  initialState = "working",
  initialSeconds = 13450,
  variant = "solid",
  onStateChange,
  className,
  ...props
}: AttendanceClockProps) {
  const [state, setState] = React.useState<AttendanceState>(initialState)
  const [seconds, setSeconds] = React.useState(initialSeconds)
  const isGlass = variant === "glass"

  React.useEffect(() => {
    if (state !== "working") return
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [state])

  const transition = (next: AttendanceState) => {
    setState(next)
    onStateChange?.(next)
  }

  const badge =
    state === "working"
      ? { label: "Clocked In", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" }
      : state === "on-break"
        ? { label: "On Break", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" }
        : { label: "Clocked Out", cls: "bg-muted text-muted-foreground" }

  const weeklyPct = Math.min(100, Math.round((weeklyHours / Math.max(1, weeklyTarget)) * 100))

  return (
    <div
      data-slot="attendance-clock"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-primary" aria-hidden />
            <h3 className="text-sm font-semibold">{employeeName}</h3>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{shiftLabel}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-medium", badge.cls)}>
          {badge.label}
        </span>
      </div>

      <div
        className={cn(
          "mt-4 flex flex-col items-center justify-center rounded-2xl py-5 text-center",
          isGlass ? "glass glass-soft" : "bg-muted/50"
        )}
      >
        <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
          {formatDuration(seconds)}
        </p>
        <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" aria-hidden />
          {location}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {state === "clocked-out" ? (
          <button
            type="button"
            onClick={() => transition("working")}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <LogIn className="size-3.5" aria-hidden />
            Clock In
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => transition(state === "on-break" ? "working" : "on-break")}
              className={cn(
                "inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Coffee className="size-3.5" aria-hidden />
              {state === "on-break" ? "Resume shift" : "Take break"}
            </button>
            <button
              type="button"
              onClick={() => transition("clocked-out")}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-600/12 px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-600/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-red-300"
            >
              <LogOut className="size-3.5" aria-hidden />
              Clock Out
            </button>
          </>
        )}
      </div>

      <div className="mt-4 space-y-1.5 border-t border-border/60 pt-3.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Weekly hours logged</span>
          <span className="font-medium tabular-nums">
            {weeklyHours}h / {weeklyTarget}h
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${weeklyPct}%` }} />
        </div>
      </div>
    </div>
  )
}
