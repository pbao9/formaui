"use client"

import * as React from "react"
import { cn } from "cn"

import { Sparkline } from "./sparkline"

type SurfaceMode = "solid" | "glass"

const kpis = [
  {
    id: "mrr",
    label: "Monthly Recurring",
    value: "$84.2k",
    color: "#10b981",
    unit: "k",
    data: [
      { label: "Mon", value: 68.4 },
      { label: "Tue", value: 71.2 },
      { label: "Wed", value: 70.6 },
      { label: "Thu", value: 75.1 },
      { label: "Fri", value: 79.4 },
      { label: "Sat", value: 81.9 },
      { label: "Sun", value: 84.2 },
    ],
  },
  {
    id: "latency",
    label: "P95 API Latency",
    value: "118ms",
    color: "#2563eb",
    unit: "ms",
    data: [
      { label: "Mon", value: 146 },
      { label: "Tue", value: 138 },
      { label: "Wed", value: 141 },
      { label: "Thu", value: 129 },
      { label: "Fri", value: 124 },
      { label: "Sat", value: 121 },
      { label: "Sun", value: 118 },
    ],
  },
  {
    id: "errors",
    label: "Error Rate",
    value: "0.42%",
    color: "#ef4444",
    unit: "%",
    data: [
      { label: "Mon", value: 0.28 },
      { label: "Tue", value: 0.31 },
      { label: "Wed", value: 0.29 },
      { label: "Thu", value: 0.35 },
      { label: "Fri", value: 0.38 },
      { label: "Sat", value: 0.44 },
      { label: "Sun", value: 0.42 },
    ],
  },
]

const endpoints = [
  { name: "/v1/completions", rpm: "14.2k", color: "#2563eb", series: [11, 12.4, 11.8, 13.1, 13.9, 14.2] },
  { name: "/v1/embeddings", rpm: "9.8k", color: "#10b981", series: [7.2, 7.9, 8.5, 8.8, 9.1, 9.8] },
  { name: "/v1/batch", rpm: "2.1k", color: "#f59e0b", series: [2.8, 2.7, 2.5, 2.4, 2.2, 2.1] },
]

export default function SparklineDemo() {
  const [variant, setVariant] = React.useState<SurfaceMode>("solid")
  const isGlass = variant === "glass"

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex justify-end">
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
        className={cn(
          "space-y-3",
          isGlass &&
            "rounded-3xl bg-gradient-to-br from-sky-200/80 via-indigo-100 to-emerald-100 p-5 dark:from-slate-900 dark:via-indigo-950/70 dark:to-slate-900"
        )}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {kpis.map((kpi) => (
            <div
              key={kpi.id}
              className={cn(
                "rounded-2xl p-4 text-card-foreground",
                isGlass ? "glass" : "border bg-card shadow-xs"
              )}
            >
              <div className="text-xs font-medium text-muted-foreground">{kpi.label}</div>
              <div className="mt-1 font-mono text-xl font-semibold tracking-tight tabular-nums">
                {kpi.value}
              </div>
              <div className="mt-3">
                <Sparkline
                  data={kpi.data}
                  color={kpi.color}
                  unit={kpi.unit}
                  height={36}
                  showDelta
                  ariaLabel={`${kpi.label} 7-day trend`}
                />
              </div>
            </div>
          ))}
        </div>

        <div
          className={cn(
            "overflow-hidden rounded-2xl text-card-foreground",
            isGlass ? "glass" : "border bg-card shadow-xs"
          )}
        >
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">Endpoint</th>
                <th className="px-4 py-2.5 font-medium">Req/min</th>
                <th className="px-4 py-2.5 text-right font-medium">6h Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {endpoints.map((row) => (
                <tr key={row.name}>
                  <td className="px-4 py-2.5 font-mono font-medium">{row.name}</td>
                  <td className="px-4 py-2.5 font-mono text-muted-foreground tabular-nums">
                    {row.rpm}
                  </td>
                  <td className="px-4 py-2">
                    <div className="ml-auto w-36">
                      <Sparkline
                        data={row.series}
                        color={row.color}
                        height={26}
                        unit="k"
                        showDelta
                        ariaLabel={`${row.name} request trend`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
