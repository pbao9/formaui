"use client"

import * as React from "react"

import { ChatComposer, type ChatComposerAttachment, type ChatComposerModel, type ChatComposerVariant } from "./chat-composer"

const models: ChatComposerModel[] = [
  { id: "pro", name: "Forma Reasoner", badge: "Pro", description: "Multi-file synthesis and planning" },
  { id: "swift", name: "Forma Swift", badge: "Fast", description: "Quick answers and inline edits" },
]

export default function ChatComposerDemo() {
  const [variant, setVariant] = React.useState<ChatComposerVariant>("solid")
  const [modelId, setModelId] = React.useState("pro")
  const [attachments, setAttachments] = React.useState<ChatComposerAttachment[]>([
    { id: "a1", label: "app/settings/page.tsx" },
  ])
  const [busy, setBusy] = React.useState(false)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex justify-end">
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
        <ChatComposer
          variant={variant}
          models={models}
          modelId={modelId}
          onModelChange={setModelId}
          attachments={attachments}
          onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((item) => item.id !== id))}
          onAddAttachment={() =>
            setAttachments((prev) => [...prev, { id: `f-${Date.now()}`, label: `module-${prev.length + 1}.tsx` }])
          }
          suggestions={["Add dark mode toggle", "Generate dither chart"]}
          busy={busy}
          onSend={() => {
            setBusy(true)
            window.setTimeout(() => setBusy(false), 1200)
          }}
          onStop={() => setBusy(false)}
        />
      </div>
    </div>
  )
}
