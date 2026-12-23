"use client"

import * as React from "react"
import { cn } from "cn"
import { AlertTriangle, CalendarRange, Check, Palmtree, X } from "lucide-react"

export type LeaveRequestSurfaceVariant = "solid" | "glass"
export type LeaveStatus = "pending" | "approved" | "declined"

export type LeaveRequestCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  employeeName: string
  role: string
  leaveType: string
  dateRange: string
  days: number
  remainingBalance: number
  totalEntitlement: number
  reason?: string
  teamOverlap?: string[]
  status: LeaveStatus
  variant?: LeaveRequestSurfaceVariant
  onApprove?: () => void
  onDecline?: () => void
}

const statusStyles: Record<LeaveStatus, { label: string; cls: string }> = {
  pending: { label: "Pending review", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  approved: { label: "Approved", cls: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  declined: { label: "Declined", cls: "bg-red-500/15 text-red-700 dark:text-red-300" },
}

export function LeaveRequestCard({
  employeeName,
  role,
  leaveType,
  dateRange,
  days,
  remainingBalance,
  totalEntitlement,
  reason,
  teamOverlap = [],
  status,
  variant = "solid",
  onApprove,
  onDecline,
  className,
  ...props
}: LeaveRequestCardProps) {
  const isGlass = variant === "glass"
  const badge = statusStyles[status]
  const balancePct = Math.min(
    100,
    Math.max(0, Math.round((remainingBalance / Math.max(1, totalEntitlement)) * 100))
  )

  return (
    <div
      data-slot="leave-request-card"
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
            <h3 className="text-sm font-semibold">{employeeName}</h3>
            <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", badge.cls)}>
              {badge.label}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{role}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
            isGlass ? "glass glass-soft" : "bg-secondary text-secondary-foreground"
          )}
        >
          <Palmtree className="size-3.5 text-primary" aria-hidden />
          {leaveType}
        </span>
      </div>

      <div
        className={cn(
          "mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs",
          isGlass ? "glass glass-soft" : "bg-muted/50"
        )}
      >
        <span className="inline-flex items-center gap-1.5 font-medium">
          <CalendarRange className="size-3.5 text-primary" aria-hidden />
          {dateRange}
        </span>
        <span className="font-semibold tabular-nums">
          {days} {days === 1 ? "day" : "days"}
        </span>
      </div>

      {reason && <p className="mt-3 text-xs leading-5 text-muted-foreground">{reason}</p>}

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Remaining PTO balance</span>
          <span className="font-medium tabular-nums">
            {remainingBalance} / {totalEntitlement} days
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${balancePct}%` }} />
        </div>
      </div>

      {teamOverlap.length > 0 && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
          <span>Overlaps with: {teamOverlap.join(", ")}</span>
        </p>
      )}

      {status === "pending" && (onApprove || onDecline) && (
        <div className="mt-4 flex items-center justify-end gap-2 border-t border-border/60 pt-4">
          {onDecline && (
            <button
              type="button"
              onClick={onDecline}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-red-500/12 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-red-300"
            >
              <X className="size-3.5" aria-hidden />
              Decline
            </button>
          )}
          {onApprove && (
            <button
              type="button"
              onClick={onApprove}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Check className="size-3.5" aria-hidden />
              Approve leave
            </button>
          )}
        </div>
      )}
    </div>
  )
}
