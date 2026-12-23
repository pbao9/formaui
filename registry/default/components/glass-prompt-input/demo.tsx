"use client"

import * as React from "react"

import { GlassPromptInput, type GlassPromptAttachment, type GlassPromptModel } from "./glass-prompt-input"

const models: GlassPromptModel[] = [
  { id: "forma-fast", name: "Forma Swift", badge: "Fast", description: "Low-latency UI edits and quick lookups" },
  { id: "forma-pro", name: "Forma Reasoner", badge: "Pro", description: "Deep multi-file refactors and design audits" },
]

const initialFiles: GlassPromptAttachment[] = [
  { id: "f1", label: "app/settings/page.tsx" },
]

export default function GlassPromptInputDemo() {
  const [modelId, setModelId] = React.useState("forma-pro")
  const [attachments, setAttachments] = React.useState(initialFiles)
  const [running, setRunning] = React.useState(false)
  const [lastSent, setLastSent] = React.useState<string | null>(null)

  const send = (text: string) => {
    setLastSent(text)
    setRunning(true)
    window.setTimeout(() => setRunning(false), 1600)
  }

  return (
    <div className="w-full max-w-xl space-y-4">
      {lastSent && (
        <div className="glass glass-soft rounded-2xl px-4 py-2.5 text-xs text-foreground/85">
          Sent: <span className="font-medium text-foreground">{lastSent}</span>
        </div>
      )}
      <GlassPromptInput
        models={models}
        modelId={modelId}
        onModelChange={setModelId}
        attachments={attachments}
        onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((item) => item.id !== id))}
        onAddAttachment={() =>
          setAttachments((prev) => [
            ...prev,
            { id: `f-${Date.now()}`, label: `registry/glass-${prev.length + 1}.tsx` },
          ])
        }
        suggestions={[
          "Add dark mode toggle",
          "Audit contrast ratios",
          "Generate chart registry",
        ]}
        running={running}
        onSend={send}
        onStop={() => setRunning(false)}
      />
    </div>
  )
}
