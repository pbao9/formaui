"use client"

import * as React from "react"
import { DealPipelineBar, type DealPipelineSurfaceVariant, type PipelineStage } from "./deal-pipeline-bar"

const stages: PipelineStage[] = [
  { id: "qual", label: "Qualified", probability: 20, daysInStage: 3 },
  { id: "disc", label: "Discovery", probability: 40, daysInStage: 6 },
  { id: "prop", label: "Proposal", probability: 65, daysInStage: 5 },
  { id: "nego", label: "Negotiation", probability: 85, daysInStage: 2 },
  { id: "won", label: "Closed Won", probability: 100 },
]

export default function DealPipelineBarDemo() {
  const [variant, setVariant] = React.useState<DealPipelineSurfaceVariant>("solid")
  const [activeStage, setActiveStage] = React.useState("prop")

  return (
    <div className="w-full max-w-2xl space-y-3">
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
            ? "rounded-3xl bg-gradient-to-br from-violet-200/80 via-sky-100 to-emerald-100 p-5 dark:from-slate-900 dark:via-violet-950/70 dark:to-slate-900"
            : ""
        }
      >
        <DealPipelineBar
          dealName="Global ERP + CRM Rollout"
          accountName="Pacific Retail Holdings"
          dealValue="$148,000"
          closeDate="Dec 31"
          stages={stages}
          activeStageId={activeStage}
          variant={variant}
          onStageChange={setActiveStage}
        />
      </div>
    </div>
  )
}
