"use client"

import * as React from "react"

import { DitherLineChart, type DitherLineDatum, type DitherLineSeries } from "./dither-line-chart"

const series: DitherLineSeries[] = [
  { key: "p95", label: "Slowest 5%", color: "#0ea5e9" },
  { key: "median", label: "Median", color: "#2563eb" },
]

const data: DitherLineDatum[] = [
  { label: "Nov 1", values: { median: 825, p95: 2152 } },
  { label: "Nov 2", values: { median: 816, p95: 2083 } },
  { label: "Nov 3", values: { median: 794, p95: 1850 } },
  { label: "Nov 4", values: { median: 839, p95: 1815 } },
  { label: "Nov 5", values: { median: 762, p95: 1740 } },
  { label: "Nov 6", values: { median: 718, p95: 1620 } },
  { label: "Nov 7", values: { median: 695, p95: 1580 } },
  { label: "Nov 8", values: { median: 710, p95: 1690 } },
  { label: "Nov 9", values: { median: 672, p95: 1490 } },
  { label: "Nov 10", values: { median: 658, p95: 1420 } },
  { label: "Nov 11", values: { median: 684, p95: 1510 } },
  { label: "Nov 12", values: { median: 640, p95: 1380 } },
]

export default function DitherLineChartDemo() {
  const [ridge, setRidge] = React.useState<"smooth" | "pixel">("smooth")

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex justify-end gap-1.5">
        {(["smooth", "pixel"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRidge(r)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors ${
              ridge === r
                ? "border-foreground bg-foreground text-background"
                : "bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {r} ridge
          </button>
        ))}
      </div>
      <DitherLineChart
        title="Run latency envelope"
        subtitle="12-day rolling window"
        headline="684 ms"
        unit=" ms"
        ridge={ridge}
        data={data}
        series={series}
      />
    </div>
  )
}
