"use client"

import * as React from "react"
import { FolderPlus, Upload } from "lucide-react"
import { EmptyIllustration } from "@/components/forma-ui/empty-illustration"
import { EmptyState, type EmptyStateSize, type EmptyStateVariant } from "./empty-state"

export default function EmptyStateDemo() {
  const [variant, setVariant] = React.useState<EmptyStateVariant>("solid")
  const [size, setSize] = React.useState<EmptyStateSize>("default")
  const [lastAction, setLastAction] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Size" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["default", "compact"] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={size === item}
              onClick={() => setSize(item)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                size === item ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item === "default" ? "Default" : "Compact"}
            </button>
          ))}
        </div>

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
        <EmptyState
          illustration={<EmptyIllustration />}
          title="No projects yet"
          description="Create your first workspace to organize components, track releases, and collaborate with your team."
          size={size}
          variant={variant}
          primaryAction={{
            label: "New project",
            icon: <FolderPlus className="size-4" aria-hidden />,
            onClick: () => setLastAction("Triggered: New project"),
          }}
          secondaryAction={{
            label: "Import template",
            icon: <Upload className="size-4" aria-hidden />,
            onClick: () => setLastAction("Triggered: Import template"),
          }}
        />
      </div>

      {lastAction && (
        <p className="text-center text-xs text-muted-foreground">{lastAction}</p>
      )}
    </div>
  )
}
