"use client"

import * as React from "react"
import { cn } from "cn"
import { Eye, EyeOff, RefreshCw } from "lucide-react"

import {
  ImageGeneration,
  type ImageGenerationHandle,
  type ImageGenerationPhase,
  type ImageGenerationPreset,
} from "./image-generation"

const PRESETS: Array<{ value: ImageGenerationPreset; label: string }> = [
  { value: "pixels-organic", label: "Organic" },
  { value: "pixels-mechanic", label: "Mechanic" },
  { value: "sweep-gradient", label: "Gradient Sweep" },
]

export default function ImageGenerationDemo() {
  const [preset, setPreset] = React.useState<ImageGenerationPreset>("pixels-organic")
  const [phase, setPhase] = React.useState<ImageGenerationPhase>("generating")
  const [strength, setStrength] = React.useState(1)
  const ref = React.useRef<ImageGenerationHandle | null>(null)

  const handlePreset = (next: ImageGenerationPreset) => {
    setPreset(next)
    window.setTimeout(() => ref.current?.regenerate(), 0)
  }

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="flex min-h-72 flex-col items-center justify-center gap-5 rounded-2xl border border-border/60 bg-zinc-950 p-8 text-zinc-100">
        <ImageGeneration
          ref={ref}
          preset={preset}
          strength={strength}
          onPhaseChange={setPhase}
          className="size-64 rounded-2xl border border-zinc-800 bg-zinc-900"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => ref.current?.regenerate()}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 text-xs font-medium text-zinc-950 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            <RefreshCw className="size-3.5" />
            Regenerate
          </button>
          <button
            type="button"
            onClick={() =>
              phase === "idle" ? ref.current?.reveal() : ref.current?.hide()
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            {phase === "idle" ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
            {phase === "idle" ? "Reveal" : "Hide"}
          </button>
          <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] capitalize text-zinc-400">
            {phase}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Preset</span>
          {PRESETS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => handlePreset(item.value)}
              className={cn(
                "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                preset === item.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2.5">
          <span className="font-medium text-muted-foreground">
            Strength ({Math.round(strength * 100)}%)
          </span>
          <input
            type="range"
            min={0.3}
            max={1.4}
            step={0.05}
            value={strength}
            onChange={(e) => setStrength(Number(e.target.value))}
            className="w-28 accent-foreground"
          />
        </label>
      </div>
    </div>
  )
}
