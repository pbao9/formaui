"use client"

import * as React from "react"

import {
  DitherRadarChart,
  type DitherRadarAxis,
  type DitherRadarSeries,
} from "./dither-radar-chart"

const axes: DitherRadarAxis[] = [
  { key: "reasoning", label: "Reasoning" },
  { key: "speed", label: "Latency" },
  { key: "coding", label: "Coding" },
  { key: "safety", label: "Safety" },
  { key: "context", label: "Context" },
  { key: "cost", label: "Efficiency" },
]

const twoSeries: DitherRadarSeries[] = [
  {
    key: "v2",
    label: "Forma v2.4",
    color: "#2563eb",
    values: {
      reasoning: 92,
      speed: 84,
      coding: 95,
      safety: 90,
      context: 88,
      cost: 79,
    },
  },
  {
    key: "v1",
    label: "Baseline v2.0",
    color: "#10b981",
    values: {
      reasoning: 74,
      speed: 91,
      coding: 78,
      safety: 82,
      context: 65,
      cost: 86,
    },
  },
]

export default function DitherRadarChartDemo() {
  const [compare, setCompare] = React.useState(true)

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex justify-end">
        <div
          role="radiogroup"
          aria-label="Series count"
          className="inline-flex rounded-full border bg-card p-0.5 text-xs"
        >
          {[
            { id: "single", label: "1 Series", value: false },
            { id: "double", label: "2 Series", value: true },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={compare === option.value}
              onClick={() => setCompare(option.value)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                compare === option.value
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <DitherRadarChart
        title="Model benchmark profile"
        subtitle="Hover any spoke or toggle series in the legend"
        axes={axes}
        series={compare ? twoSeries : [twoSeries[0]]}
      />
    </div>
  )
}
