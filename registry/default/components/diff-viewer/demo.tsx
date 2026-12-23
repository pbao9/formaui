"use client"

import * as React from "react"

import {
  DiffViewer,
  type DiffDecision,
  type DiffViewerVariant,
} from "./diff-viewer"

const beforeCode = `export async function fetchSession(userId: string) {
  const res = await fetch(\`/api/sessions/\${userId}\`)
  if (!res.ok) {
    return null
  }
  return res.json()
}`

const afterCode = `export async function fetchSession(userId: string, signal?: AbortSignal) {
  const res = await fetch(\`/api/sessions/\${encodeURIComponent(userId)}\`, {
    signal,
    cache: "no-store",
  })
  if (!res.ok) {
    throw new Error(\`Session request failed: \${res.status}\`)
  }
  return res.json()
}`

export default function DiffViewerDemo() {
  const [variant, setVariant] = React.useState<DiffViewerVariant>("solid")
  const [decision, setDecision] = React.useState<DiffDecision | undefined>(undefined)

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        {decision ? (
          <button
            type="button"
            onClick={() => setDecision(undefined)}
            className="cursor-pointer rounded-full border bg-card px-3 py-1 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Reset review
          </button>
        ) : (
          <span />
        )}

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
        className={`rounded-3xl p-5 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <DiffViewer
          variant={variant}
          filename="lib/auth/session.ts"
          language="TypeScript"
          oldText={beforeCode}
          newText={afterCode}
          decision={decision}
          onAccept={() => setDecision("accepted")}
          onReject={() => setDecision("rejected")}
        />
      </div>
    </div>
  )
}
