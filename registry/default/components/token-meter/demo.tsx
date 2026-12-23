"use client"

import * as React from "react"

import { TokenMeter, type TokenMeterVariant } from "./token-meter"

const presets = [
  {
    id: "healthy",
    label: "Healthy (38%)",
    systemTokens: 8_400,
    historyTokens: 32_100,
    outputTokens: 8_200,
    cost: 0.0184,
  },
  {
    id: "warning",
    label: "Warning (81%)",
    systemTokens: 12_000,
    historyTokens: 74_800,
    outputTokens: 16_900,
    cost: 0.0526,
  },
  {
    id: "critical",
    label: "Critical (94%)",
    systemTokens: 14_200,
    historyTokens: 88_400,
    outputTokens: 17_800,
    cost: 0.0712,
  },
] as const

export default function TokenMeterDemo() {
  const [variant, setVariant] = React.useState<TokenMeterVariant>("solid")
  const [presetId, setPresetId] = React.useState<(typeof presets)[number]["id"]>("healthy")
  const active = presets.find((p) => p.id === presetId) ?? presets[0]

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPresetId(preset.id)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                presetId === preset.id
                  ? "bg-foreground text-background"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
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
        className={`space-y-3 rounded-3xl p-5 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <TokenMeter
          variant={variant}
          label="Claude Sonnet 4 · Context"
          maxTokens={128_000}
          systemTokens={active.systemTokens}
          historyTokens={active.historyTokens}
          outputTokens={active.outputTokens}
          estimatedCostUsd={active.cost}
        />
      </div>
    </div>
  )
}
