"use client"

import * as React from "react"

import { GlassToolCall, type GlassToolCallStatus } from "./glass-tool-call"

export default function GlassToolCallDemo() {
  const [status, setStatus] = React.useState<GlassToolCallStatus>("awaiting-approval")

  return (
    <div className="w-full max-w-xl space-y-3">
      <GlassToolCall
        name="runCommand"
        status="done"
        durationMs={142}
        input={`{ "command": "rg -l ThemeProvider app" }`}
        output={`app/layout.tsx\ncomponents/theme-provider.tsx`}
      />
      <GlassToolCall
        name="writeFile"
        status={status}
        input={`{ "path": "app/settings/mode-toggle.tsx", "overwrite": true }`}
        output={
          status === "done"
            ? "Wrote 48 lines to app/settings/mode-toggle.tsx"
            : status === "error"
              ? "Execution denied by user"
              : undefined
        }
        onApprove={() => {
          setStatus("running")
          window.setTimeout(() => setStatus("done"), 900)
        }}
        onDeny={() => setStatus("error")}
      />
    </div>
  )
}
