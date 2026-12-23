"use client"

import * as React from "react"
import { cn } from "cn"
import { FilePlus, FolderPlus, ImagePlus } from "lucide-react"

import { GooeyMorph, GooeyMove } from "./gooey"

const MORPH_ITEMS = [
  { id: "file", label: "New file", x: -56, y: -36, icon: <FilePlus className="size-4" /> },
  { id: "image", label: "Add image", x: 0, y: -66, icon: <ImagePlus className="size-4" /> },
  { id: "folder", label: "New folder", x: 56, y: -36, icon: <FolderPlus className="size-4" /> },
]

const FILLS = [
  { value: "#27272a", ink: "#fafafa", label: "Charcoal" },
  { value: "#e4e4e7", ink: "#18181b", label: "Light" },
  { value: "#38bdf8", ink: "#09090b", label: "Sky" },
  { value: "#fbbf24", ink: "#09090b", label: "Amber" },
]

export default function GooeyDemo() {
  const [mode, setMode] = React.useState<"morph" | "move">("morph")
  const [blur, setBlur] = React.useState(10)
  const [contrast, setContrast] = React.useState(20)
  const [fillIdx, setFillIdx] = React.useState(1)
  const [lastAction, setLastAction] = React.useState<string | null>(null)
  const palette = FILLS[fillIdx]

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-border/60 bg-zinc-950 p-8 text-zinc-100">
        {mode === "morph" ? (
          <div className="flex flex-col items-center gap-3">
            <GooeyMorph
              items={MORPH_ITEMS.map((it) => ({
                ...it,
                onClick: () => setLastAction(it.label),
              }))}
              defaultOpen
              blur={blur}
              contrast={contrast}
              fill={palette.value}
              ink={palette.ink}
            />
            <span className="text-xs text-zinc-400">
              {lastAction ? `Selected: ${lastAction}` : "Click the center button to morph"}
            </span>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-2">
            <GooeyMove
              blur={blur}
              contrast={contrast}
              fill={palette.value}
            />
            <span className="text-xs text-zinc-400">
              Move your pointer across the liquid metaballs
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 text-xs sm:grid-cols-2">
        <div className="space-y-1.5">
          <span className="font-medium text-muted-foreground">Effect</span>
          <div className="flex gap-1.5">
            {(["morph", "move"] as const).map((m) => (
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
        </div>

        <div className="space-y-1.5">
          <span className="font-medium text-muted-foreground">Fill</span>
          <div className="flex flex-wrap gap-1.5">
            {FILLS.map((f, i) => (
              <button
                key={f.label}
                type="button"
                onClick={() => setFillIdx(i)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  fillIdx === i
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <span
                  className="size-2.5 rounded-full border border-border"
                  style={{ backgroundColor: f.value }}
                />
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-3">
          <span className="font-medium text-muted-foreground">Goo Blur ({blur}px)</span>
          <input
            type="range"
            min={4}
            max={18}
            value={blur}
            onChange={(e) => setBlur(Number(e.target.value))}
            className="w-36 accent-foreground"
          />
        </label>

        <label className="flex items-center justify-between gap-3">
          <span className="font-medium text-muted-foreground">Contrast ({contrast})</span>
          <input
            type="range"
            min={10}
            max={36}
            value={contrast}
            onChange={(e) => setContrast(Number(e.target.value))}
            className="w-36 accent-foreground"
          />
        </label>
      </div>
    </div>
  )
}
