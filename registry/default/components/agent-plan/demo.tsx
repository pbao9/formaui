"use client"

import * as React from "react"

import { AgentPlan, type AgentPlanStep, type AgentPlanVariant } from "./agent-plan"

const initialSteps: AgentPlanStep[] = [
  {
    id: "scan",
    title: "Scan repository structure",
    description: "Locate route handlers, layout files, and API clients",
    status: "done",
    durationMs: 420,
    substeps: [
      "Indexed 38 TypeScript files in app/ and lib/",
      "Detected Next.js App Router with Tailwind CSS v4",
    ],
  },
  {
    id: "schema",
    title: "Validate billing webhook schema",
    description: "Check signature verification and idempotency keys",
    status: "done",
    durationMs: 1180,
    detail: "Matched Stripe event payloads: invoice.paid, customer.subscription.updated",
  },
  {
    id: "patch",
    title: "Generate handler migration",
    description: "Refactor webhook route to use atomic ledger updates",
    status: "running",
    durationMs: 2400,
    detail: "Updating app/api/webhooks/billing/route.ts and adding retry guard...",
  },
  {
    id: "tests",
    title: "Run integration test suite",
    description: "Verify replay protection and out-of-order events",
    status: "pending",
    substeps: [
      "Replay duplicate invoice.paid event",
      "Assert single ledger credit entry",
    ],
  },
  {
    id: "summary",
    title: "Summarize changes and diff",
    description: "Prepare pull request notes and rollout checklist",
    status: "pending",
  },
]

export default function AgentPlanDemo() {
  const [variant, setVariant] = React.useState<AgentPlanVariant>("solid")
  const [steps, setSteps] = React.useState<AgentPlanStep[]>(initialSteps)

  function advanceStep() {
    setSteps((prev) => {
      const runningIdx = prev.findIndex((s) => s.status === "running")
      if (runningIdx !== -1) {
        return prev.map((step, i) => {
          if (i === runningIdx) return { ...step, status: "done", durationMs: step.durationMs ?? 1350 }
          if (i === runningIdx + 1) return { ...step, status: "running", durationMs: 860 }
          return step
        })
      }
      const pendingIdx = prev.findIndex((s) => s.status === "pending")
      if (pendingIdx !== -1) {
        return prev.map((step, i) =>
          i === pendingIdx ? { ...step, status: "running", durationMs: 640 } : step
        )
      }
      return prev
    })
  }

  function simulateFailure() {
    setSteps((prev) => {
      const targetIdx = prev.findIndex((s) => s.status === "running" || s.status === "pending")
      if (targetIdx === -1) return prev
      return prev.map((step, i) =>
        i === targetIdx
          ? {
              ...step,
              status: "failed",
              detail: "Error: Expected status 200 on duplicate webhook replay, received 500.",
            }
          : step
      )
    })
  }

  function handleRetry(stepId: string) {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? {
              ...step,
              status: "running",
              detail: "Retrying with idempotency lock enabled...",
            }
          : step
      )
    )
  }

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={advanceStep}
            className="cursor-pointer rounded-full border bg-card px-3 py-1 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Advance
          </button>
          <button
            type="button"
            onClick={simulateFailure}
            className="cursor-pointer rounded-full border bg-card px-3 py-1 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Fail step
          </button>
          <button
            type="button"
            onClick={() => setSteps(initialSteps)}
            className="cursor-pointer rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Reset
          </button>
        </div>

        <div
          role="radiogroup"
          aria-label="Surface mode"
          className="inline-flex rounded-full border bg-card p-0.5 text-xs"
        >
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                variant === mode
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`rounded-3xl p-5 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <AgentPlan
          variant={variant}
          title="Migrate billing webhooks"
          subtitle="Autonomous refactor across 4 files"
          steps={steps}
          onRetryStep={handleRetry}
        />
      </div>
    </div>
  )
}
