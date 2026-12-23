"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, RotateCcw, Sparkles } from "lucide-react"

import {
  DistortionWave,
  type DistortionWaveType,
} from "./distortion-waves"

const TYPES: Array<{ value: DistortionWaveType; label: string }> = [
  { value: "vertical", label: "Vertical" },
  { value: "center", label: "Center" },
  { value: "horizontal", label: "Horizontal" },
  { value: "diagonal", label: "Diagonal" },
]

export default function DistortionWavesDemo() {
  const [type, setType] = React.useState<DistortionWaveType>("vertical")
  const [revealed, setRevealed] = React.useState(false)
  const [chromatic, setChromatic] = React.useState(true)

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="flex min-h-64 flex-col items-center justify-center gap-5 rounded-2xl border border-border/60 bg-zinc-950 p-8 text-zinc-100">
        <DistortionWave
          type={type}
          revealed={revealed}
          chromatic={chromatic}
          className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900"
          revealedContent={
            <div className="flex h-full flex-col justify-between bg-zinc-900 p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                  <Check className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-100">
                    Transfer confirmed
                  </p>
                  <p className="text-xs text-zinc-400">
                    1,250 credits added to workspace
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs text-zinc-400">
                The refraction front swept across the surface and revealed the
                confirmed state cleanly.
              </p>
            </div>
          }
        >
          <div className="flex flex-col justify-between p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-zinc-800 text-zinc-200">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-100">
                  Review transfer
                </p>
                <p className="text-xs text-zinc-400">
                  Add 1,250 credits to workspace
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs text-zinc-400">
              Trigger the distortion wave below to sweep a chromatic lens front
              across the card.
            </p>
          </div>
        </DistortionWave>

        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-4 py-1.5 text-xs font-medium text-zinc-950 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
        >
          {revealed ? <RotateCcw className="size-3.5" /> : <Check className="size-3.5" />}
          {revealed ? "Reset wave" : "Confirm"}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Direction</span>
          {TYPES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setType(item.value)}
              className={cn(
                "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                type === item.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setChromatic((v) => !v)}
          className={cn(
            "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            chromatic
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-background text-foreground hover:bg-muted"
          )}
        >
          Chromatic: {chromatic ? "On" : "Off"}
        </button>
      </div>
    </div>
  )
}
