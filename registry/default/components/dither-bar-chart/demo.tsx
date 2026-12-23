"use client"

import * as React from "react"

import { DitherBarChart, type DitherBarDatum, type DitherBarSeries } from "./dither-bar-chart"

const series: DitherBarSeries[] = [
  { key: "passed", label: "Passed", color: "#2563eb" },
  { key: "review", label: "Needs review", color: "#0ea5e9" },
  { key: "retried", label: "Retried", color: "#f59e0b" },
]

const datasets: Record<"this" | "last", DitherBarDatum[]> = {
  this: [
    { label: "W1", values: { passed: 238, review: 89, retried: 67 } },
    { label: "W2", values: { passed: 288, review: 98, retried: 54 } },
    { label: "W3", values: { passed: 304, review: 116, retried: 58 } },
    { label: "W4", values: { passed: 342, review: 94, retried: 46 } },
    { label: "W5", values: { passed: 368, review: 108, retried: 52 } },
    { label: "W6", values: { passed: 412, review: 86, retried: 39 } },
    { label: "W7", values: { passed: 395, review: 92, retried: 44 } },
    { label: "W8", values: { passed: 446, review: 78, retried: 36 } },
  ],
  last: [
    { label: "W1", values: { passed: 192, review: 104, retried: 82 } },
    { label: "W2", values: { passed: 218, review: 112, retried: 74 } },
    { label: "W3", values: { passed: 244, review: 96, retried: 68 } },
    { label: "W4", values: { passed: 262, review: 118, retried: 62 } },
    { label: "W5", values: { passed: 280, review: 102, retried: 58 } },
    { label: "W6", values: { passed: 310, review: 94, retried: 54 } },
    { label: "W7", values: { passed: 298, review: 106, retried: 60 } },
    { label: "W8", values: { passed: 332, review: 88, retried: 49 } },
  ],
}

export default function DitherBarChartDemo() {
  const [period, setPeriod] = React.useState<"this" | "last">("this")
  const [mode, setMode] = React.useState<"stacked" | "grouped">("stacked")

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(["stacked", "grouped"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors ${
                mode === m
                  ? "border-foreground bg-foreground text-background"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {(
            [
              ["this", "This quarter"],
              ["last", "Last quarter"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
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
      </div>

      <DitherBarChart
        title="Weekly agent runs"
        subtitle="8 weeks, 3 outcomes"
        headline={period === "this" ? "3,950 runs" : "3,144 runs"}
        mode={mode}
        data={datasets[period]}
        series={series}
      />
    </div>
  )
}
