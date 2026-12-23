"use client"

import * as React from "react"

import { ChatThinking, type ChatThinkingStep, type ChatThinkingVariant } from "./chat-thinking"

const steps: ChatThinkingStep[] = [
  { id: "1", label: "Locate ThemeProvider", detail: "app/layout.tsx", status: "done" },
  { id: "2", label: "Check glass.css dark & reduced-transparency rules", status: "done" },
  { id: "3", label: "Draft dual-surface ModeToggle", status: "done" },
]

export default function ChatThinkingDemo() {
  const [variant, setVariant] = React.useState<ChatThinkingVariant>("solid")
  const [streaming, setStreaming] = React.useState(false)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStreaming((prev) => !prev)}
          className="cursor-pointer rounded-full border bg-card px-3 py-1 text-xs font-medium hover:bg-muted"
        >
          {streaming ? "Mark finished" : "Simulate thinking"}
        </button>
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
              {mode === "solid" ? "Non-glass" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`rounded-3xl p-5 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <ChatThinking
          variant={variant}
          streaming={streaming}
          durationSeconds={4}
          defaultOpen
          reasoning="Checked theme configuration and glass utilities before modifying the settings header."
          steps={
            streaming
              ? steps.map((s, idx) => ({ ...s, status: idx === 0 ? "done" : idx === 1 ? "running" : "pending" }))
              : steps
          }
        />
      </div>
    </div>
  )
}
