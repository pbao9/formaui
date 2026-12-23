"use client"

import * as React from "react"

import {
  ChatPermissionCard,
  ChatToolCall,
  type ChatPermissionDecision,
  type ChatToolVariant,
} from "./chat-tool-call"

export default function ChatToolCallDemo() {
  const [variant, setVariant] = React.useState<ChatToolVariant>("solid")
  const [decision, setDecision] = React.useState<ChatPermissionDecision | undefined>(undefined)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        {decision ? (
          <button
            type="button"
            onClick={() => setDecision(undefined)}
            className="cursor-pointer rounded-full border bg-card px-3 py-1 text-xs font-medium hover:bg-muted"
          >
            Reset approval
          </button>
        ) : (
          <span />
        )}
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
        className={`space-y-3 rounded-3xl p-5 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <ChatToolCall
          variant={variant}
          name="runCommand"
          status="done"
          durationMs={128}
          input={`{ "command": "rg -l ThemeProvider app" }`}
          output={`app/layout.tsx\ncomponents/theme-provider.tsx`}
        />
        <ChatPermissionCard
          variant={variant}
          title="Write updated settings toggle"
          command="write app/settings/mode-toggle.tsx"
          reason="Adds light, dark, and system theme switching."
          decision={decision}
          onDecision={setDecision}
        />
      </div>
    </div>
  )
}
