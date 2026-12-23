"use client"

import * as React from "react"

import { DitherDonutChart, type DitherDonutDatum } from "./dither-donut-chart"

const quarters: Record<"q4" | "q3", DitherDonutDatum[]> = {
  q4: [
    { id: "claude", label: "Code Review", value: 1840, color: "#2563eb" },
    { id: "research", label: "Research", value: 1290, color: "#0ea5e9" },
    { id: "refactor", label: "Refactor", value: 920, color: "#10b981" },
    { id: "triage", label: "Issue Triage", value: 580, color: "#f59e0b" },
    { id: "docs", label: "Docs Sync", value: 310, color: "#8b5cf6" },
  ],
  q3: [
    { id: "claude", label: "Code Review", value: 1410, color: "#2563eb" },
    { id: "research", label: "Research", value: 1620, color: "#0ea5e9" },
    { id: "refactor", label: "Refactor", value: 640, color: "#10b981" },
    { id: "triage", label: "Issue Triage", value: 780, color: "#f59e0b" },
    { id: "docs", label: "Docs Sync", value: 490, color: "#8b5cf6" },
  ],
}

export default function DitherDonutChartDemo() {
  const [period, setPeriod] = React.useState<"q4" | "q3">("q4")

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex justify-end gap-1.5" role="radiogroup" aria-label="Period">
        {(
          [
            ["q4", "This quarter"],
            ["q3", "Last quarter"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={period === key}
            onClick={() => setPeriod(key)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              period === key
                ? "border-foreground bg-foreground text-background"
                : "bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <DitherDonutChart
        title="Agent runs by workflow"
        subtitle="Ordered-dither Bayer 8x8 halftone breakdown"
        totalLabel="Total runs"
        data={quarters[period]}
      />
    </div>
  )
}
