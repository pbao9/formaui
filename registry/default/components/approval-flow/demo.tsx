"use client"

import * as React from "react"
import { ApprovalFlow, type ApprovalStep, type ApprovalSurfaceVariant } from "./approval-flow"

const initialSteps: ApprovalStep[] = [
  {
    id: "1",
    role: "Department Manager",
    approver: "Nguyen Minh Anh",
    status: "approved",
    timestamp: "Today, 09:15",
    comment: "Verified against Q4 hardware plan.",
  },
  {
    id: "2",
    role: "Finance Controller",
    approver: "Tran Quoc Bao",
    status: "pending",
    slaHours: 4,
  },
  {
    id: "3",
    role: "VP Operations",
    approver: "Le Thu Ha",
    status: "waiting",
  },
]

export default function ApprovalFlowDemo() {
  const [variant, setVariant] = React.useState<ApprovalSurfaceVariant>("solid")
  const [steps, setSteps] = React.useState<ApprovalStep[]>(initialSteps)

  const updateStep = (stepId: string, nextStatus: "approved" | "rejected", comment: string) => {
    setSteps((prev) => {
      const idx = prev.findIndex((s) => s.id === stepId)
      return prev.map((s, i) => {
        if (s.id === stepId) {
          return {
            ...s,
            status: nextStatus,
            comment: comment || (nextStatus === "approved" ? "Approved." : "Rejected for revision."),
            timestamp: "Just now",
          }
        }
        if (nextStatus === "approved" && i === idx + 1 && s.status === "waiting") {
          return { ...s, status: "pending", slaHours: 8 }
        }
        return s
      })
    })
  }

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setSteps(initialSteps)}
          className="cursor-pointer text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Reset workflow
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
            ? "rounded-3xl bg-gradient-to-br from-sky-200/80 via-indigo-100 to-rose-200/80 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900"
            : ""
        }
      >
        <ApprovalFlow
          title="Purchase Order — Workstation Upgrade"
          documentCode="PO-2026-0418"
          amount="$24,800"
          steps={steps}
          variant={variant}
          onApprove={(id, note) => updateStep(id, "approved", note)}
          onReject={(id, note) => updateStep(id, "rejected", note)}
          onRequestChanges={(id, note) => updateStep(id, "rejected", note || "Please attach vendor quote.")}
        />
      </div>
    </div>
  )
}
