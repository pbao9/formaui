"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowUp, Sparkles } from "lucide-react"

import {
  MetalSurface,
  MetalText,
  type MetalPreset,
} from "./metal-surface"

const PRESETS: Array<{ value: MetalPreset; label: string }> = [
  { value: "chromatic", label: "Chromatic" },
  { value: "silver", label: "Silver" },
  { value: "gold", label: "Gold" },
  { value: "obsidian", label: "Obsidian" },
]

export default function MetalSurfaceDemo() {
  const [preset, setPreset] = React.useState<MetalPreset>("chromatic")
  const [mode, setMode] = React.useState<"circle" | "pill" | "text">("circle")
  const [disableGlow, setDisableGlow] = React.useState(false)

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="flex min-h-60 flex-col items-center justify-center gap-4 rounded-2xl border border-border/60 bg-zinc-950 p-10 text-zinc-100">
        {mode === "circle" ? (
          <MetalSurface
            preset={preset}
            variant="circle"
            disableGlow={disableGlow}
            className="size-20"
          >
            <button
              type="button"
              aria-label="Send"
              className="flex size-full items-center justify-center rounded-full text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
            >
              <ArrowUp className="size-6" />
            </button>
          </MetalSurface>
        ) : mode === "pill" ? (
          <MetalSurface
            preset={preset}
            variant="pill"
            disableGlow={disableGlow}
          >
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
            >
              <Sparkles className="size-4" />
              Upgrade to Pro
            </button>
          </MetalSurface>
        ) : (
          <div className="flex items-baseline gap-2.5 text-4xl tracking-tight">
            <span className="font-medium text-zinc-400">Plan</span>
            <MetalText preset={preset}>Pro</MetalText>
          </div>
        )}
        <span className="text-xs text-zinc-400">
          Move your pointer to shift the metallic specular reflection
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Surface</span>
          {(["circle", "pill", "text"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "rounded-md border px-2.5 py-1 capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                mode === m
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Preset</span>
          {PRESETS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPreset(p.value)}
              className={cn(
                "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                preset === p.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setDisableGlow((v) => !v)}
          className={cn(
            "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            !disableGlow
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-background text-foreground hover:bg-muted"
          )}
        >
          Chroma: {disableGlow ? "Off" : "On"}
        </button>
      </div>
    </div>
  )
}
