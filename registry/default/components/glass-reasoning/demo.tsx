"use client"

import * as React from "react"

import { GlassReasoning, type GlassReasoningStep } from "./glass-reasoning"

const steps: GlassReasoningStep[] = [
  {
    id: "s1",
    label: "Locate ThemeProvider in app shell",
    detail: "rg -l ThemeProvider app -> app/layout.tsx",
    status: "done",
  },
  {
    id: "s2",
    label: "Verify glass.css dark tokens",
    detail: "registry/default/styles/glass.css (--glass-tint, --glass-edge)",
    status: "done",
  },
  {
    id: "s3",
    label: "Wire ModeToggle into settings header",
    status: "done",
  },
]

export default function GlassReasoningDemo() {
  const [streaming, setStreaming] = React.useState(false)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setStreaming((prev) => !prev)}
          className="glass glass-soft glass-hover cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium text-foreground"
        >
          {streaming ? "Mark finished" : "Simulate thinking"}
        </button>
      </div>
      <GlassReasoning
        streaming={streaming}
        durationSeconds={4}
        defaultOpen
        content="Checked how themes and translucent surfaces are configured before editing the settings page."
        steps={
          streaming
            ? steps.map((s, idx) => ({
                ...s,
                status: idx === 0 ? "done" : idx === 1 ? "running" : "pending",
              }))
            : steps
        }
      />
    </div>
  )
}
