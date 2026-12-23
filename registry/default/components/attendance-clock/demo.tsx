"use client"

import * as React from "react"
import { AttendanceClock, type AttendanceSurfaceVariant } from "./attendance-clock"

export default function AttendanceClockDemo() {
  const [variant, setVariant] = React.useState<AttendanceSurfaceVariant>("solid")

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-sky-200/80 via-violet-100 to-rose-100 p-5 dark:from-slate-900 dark:via-violet-950/70 dark:to-slate-900"
            : ""
        }
      >
        <AttendanceClock
          employeeName="Vu Hai Nam"
          shiftLabel="09:00 – 18:00 · Core Engineering"
          location="Remote · Ho Chi Minh City"
          weeklyHours={34.5}
          weeklyTarget={40}
          variant={variant}
        />
      </div>
    </div>
  )
}
