"use client"

import * as React from "react"
import { MultiSelect, type MultiSelectOption, type MultiSelectVariant } from "./multi-select"

const TEAM_OPTIONS: MultiSelectOption[] = [
  { value: "design", label: "Design Systems", description: "UI kits, tokens, and accessibility" },
  { value: "frontend", label: "Frontend Engineering", description: "React, Next.js, and web performance" },
  { value: "backend", label: "Platform & APIs", description: "Distributed services and data pipelines" },
  { value: "mobile", label: "Mobile Apps", description: "iOS and Android client teams" },
  { value: "security", label: "Security", description: "Auth, compliance, and audits" },
  { value: "analytics", label: "Data Analytics", description: "Telemetry and BI reporting" },
  { value: "legacy", label: "Legacy Maintenance", description: "Archived queue", disabled: true },
]

export default function MultiSelectDemo() {
  const [variant, setVariant] = React.useState<MultiSelectVariant>("solid")
  const [selected, setSelected] = React.useState<string[]>(["design", "frontend"])

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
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
            ? "rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950/60"
            : ""
        }
      >
        <div className="space-y-2">
          <MultiSelect
            options={TEAM_OPTIONS}
            value={selected}
            onChange={setSelected}
            placeholder="Assign teams..."
            searchPlaceholder="Filter teams..."
            maxCount={2}
            variant={variant}
          />
          <p className="text-xs text-muted-foreground">
            Selected values:{" "}
            <span className="font-mono text-foreground">
              {selected.length > 0 ? selected.join(", ") : "none"}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
