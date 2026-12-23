"use client"

import * as React from "react"
import { LeaveRequestCard, type LeaveRequestSurfaceVariant, type LeaveStatus } from "./leave-request-card"

export default function LeaveRequestCardDemo() {
  const [variant, setVariant] = React.useState<LeaveRequestSurfaceVariant>("solid")
  const [status, setStatus] = React.useState<LeaveStatus>("pending")

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStatus("pending")}
          className="cursor-pointer text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Reset status
        </button>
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
            ? "rounded-3xl bg-gradient-to-br from-teal-100 via-emerald-50 to-sky-200/80 p-5 dark:from-slate-900 dark:via-teal-950 dark:to-slate-900"
            : ""
        }
      >
        <LeaveRequestCard
          employeeName="Dang Minh Thu"
          role="Senior Product Designer · Design Team"
          leaveType="Annual Leave"
          dateRange="Jan 04 – Jan 08, 2027"
          days={4}
          remainingBalance={11}
          totalEntitlement={15}
          reason="Family trip to Da Lat. Handed off Q1 component review tasks to Minh."
          teamOverlap={["Nguyen Khoa (Jan 05)"]}
          status={status}
          variant={variant}
          onApprove={() => setStatus("approved")}
          onDecline={() => setStatus("declined")}
        />
      </div>
    </div>
  )
}
