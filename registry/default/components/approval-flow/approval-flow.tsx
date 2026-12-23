"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Clock, MessageSquare, RotateCcw, ShieldCheck, X } from "lucide-react"

export type ApprovalSurfaceVariant = "solid" | "glass"
export type ApprovalStepStatus = "approved" | "pending" | "rejected" | "waiting" | "skipped"

export type ApprovalStep = {
  id: string
  role: string
  approver: string
  avatarInitials?: string
  status: ApprovalStepStatus
  timestamp?: string
  comment?: string
  slaHours?: number
}

export type ApprovalFlowProps = Omit<React.ComponentProps<"div">, "children"> & {
  title: string
  documentCode?: string
  amount?: string
  steps: ApprovalStep[]
  variant?: ApprovalSurfaceVariant
  onApprove?: (stepId: string, comment: string) => void
  onReject?: (stepId: string, comment: string) => void
  onRequestChanges?: (stepId: string, comment: string) => void
}

const statusMeta: Record<
  ApprovalStepStatus,
  { label: string; badge: string; dot: string; icon: typeof Check }
> = {
  approved: {
    label: "Approved",
    badge: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500 text-white",
    icon: Check,
  },
  pending: {
    label: "Awaiting action",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500 text-white",
    icon: Clock,
  },
  rejected: {
    label: "Rejected",
    badge: "bg-red-500/12 text-red-700 dark:text-red-300",
    dot: "bg-red-500 text-white",
    icon: X,
  },
  waiting: {
    label: "Queued",
    badge: "bg-muted text-muted-foreground",
    dot: "bg-muted text-muted-foreground",
    icon: Clock,
  },
  skipped: {
    label: "Skipped",
    badge: "bg-muted text-muted-foreground",
    dot: "bg-muted text-muted-foreground",
    icon: RotateCcw,
  },
}

export function ApprovalFlow({
  title,
  documentCode,
  amount,
  steps,
  variant = "solid",
  onApprove,
  onReject,
  onRequestChanges,
  className,
  ...props
}: ApprovalFlowProps) {
  const [note, setNote] = React.useState("")
  const isGlass = variant === "glass"
  const activeStep = steps.find((s) => s.status === "pending")
  const approvedCount = steps.filter((s) => s.status === "approved").length

  const handleAction = (fn?: (stepId: string, comment: string) => void) => {
    if (!activeStep || !fn) return
    fn(activeStep.id, note.trim())
    setNote("")
  }

  return (
    <div
      data-slot="approval-flow"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
            <h3 className="truncate text-sm font-semibold">{title}</h3>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {documentCode && <span className="font-mono">{documentCode}</span>}
            <span>
              {approvedCount}/{steps.length} approved
            </span>
          </div>
        </div>
        {amount && (
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold tabular-nums",
              isGlass ? "glass glass-soft" : "bg-secondary text-secondary-foreground"
            )}
          >
            {amount}
          </span>
        )}
      </div>

      <ol className="mt-4 space-y-3">
        {steps.map((step, index) => {
          const meta = statusMeta[step.status]
          const Icon = meta.icon
          const isLast = index === steps.length - 1
          return (
            <li key={step.id} className="relative flex gap-3">
              {!isLast && (
                <span
                  aria-hidden
                  className="absolute top-7 left-3.5 h-[calc(100%-1.25rem)] w-px bg-border/80"
                />
              )}
              <span
                className={cn(
                  "relative z-10 mt-0.5 grid size-7 shrink-0 place-items-center rounded-full",
                  meta.dot
                )}
              >
                <Icon className="size-3.5" aria-hidden />
              </span>
              <div
                className={cn(
                  "min-w-0 flex-1 rounded-xl p-3",
                  isGlass
                    ? "glass glass-soft"
                    : step.status === "pending"
                      ? "border border-amber-500/40 bg-amber-500/5"
                      : "border border-border/70 bg-background/60"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{step.approver}</p>
                    <p className="text-xs text-muted-foreground">{step.role}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {step.slaHours !== undefined && step.status === "pending" && (
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        SLA {step.slaHours}h
                      </span>
                    )}
                    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", meta.badge)}>
                      {meta.label}
                    </span>
                  </div>
                </div>
                {step.comment && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
                    <MessageSquare className="mt-0.5 size-3 shrink-0" aria-hidden />
                    <span>{step.comment}</span>
                  </p>
                )}
                {step.timestamp && (
                  <p className="mt-1.5 text-[11px] text-muted-foreground/80">{step.timestamp}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {activeStep && (onApprove || onReject || onRequestChanges) && (
        <div className="mt-4 space-y-2.5 border-t border-border/60 pt-4">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`Add approval note for ${activeStep.role}...`}
            aria-label="Approval comment"
            className={cn(
              "w-full rounded-xl px-3 py-2 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring",
              isGlass ? "glass glass-soft" : "border bg-background"
            )}
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            {onRequestChanges && (
              <button
                type="button"
                onClick={() => handleAction(onRequestChanges)}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
                )}
              >
                Request changes
              </button>
            )}
            {onReject && (
              <button
                type="button"
                onClick={() => handleAction(onReject)}
                className="cursor-pointer rounded-lg bg-red-600/12 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-600/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-red-300"
              >
                Reject
              </button>
            )}
            {onApprove && (
              <button
                type="button"
                onClick={() => handleAction(onApprove)}
                className="cursor-pointer rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Approve step
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
