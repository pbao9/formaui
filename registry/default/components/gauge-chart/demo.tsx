"use client"

import * as React from "react"

import { GaugeChart, type GaugeSurfaceVariant } from "./gauge-chart"

const presets = [
  { label: "Optimal", value: 42 },
  { label: "Elevated", value: 74 },
  { label: "Critical", value: 93 },
]

export default function GaugeChartDemo() {
  const [variant, setVariant] = React.useState<GaugeSurfaceVariant>("solid")
  const [value, setValue] = React.useState(74)

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setValue(preset.value)}
              className={`cursor-pointer rounded-full px-2.5 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                value === preset.value
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {preset.label}
            </button>
          ))}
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
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-emerald-200/80 via-sky-100 to-amber-100 p-5 dark:from-slate-900 dark:via-emerald-950/60 dark:to-slate-900"
            : ""
        }
      >
        <GaugeChart
          title="Cluster CPU Load"
          subtitle="us-east-1 production nodes"
          value={value}
          label="Utilization"
          sublabel="Target under 60%"
          variant={variant}
        />
      </div>
    </div>
  )
}
