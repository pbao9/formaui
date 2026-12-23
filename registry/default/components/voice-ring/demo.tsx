"use client"

import * as React from "react"
import { cn } from "cn"
import { Pause, Play } from "lucide-react"

import {
  VoiceRing,
  type VoiceRingState,
  type VoiceRingType,
} from "./voice-ring"

const STATES: Array<{ value: VoiceRingState; label: string }> = [
  { value: "idle", label: "Idle" },
  { value: "listening", label: "Listening" },
  { value: "speaking", label: "Speaking" },
  { value: "thinking", label: "Thinking" },
]

export default function VoiceRingDemo() {
  const [type, setType] = React.useState<VoiceRingType>("ring")
  const [state, setState] = React.useState<VoiceRingState>("speaking")
  const [paused, setPaused] = React.useState(false)

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-border/60 bg-zinc-950 p-8 text-zinc-100">
        <VoiceRing type={type} state={state} size={190} paused={paused} theme="dark" />
        <span className="text-xs capitalize text-zinc-400">{state}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Type</span>
          {(["ring", "mono"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "rounded-md border px-2.5 py-1 capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                type === t
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">State</span>
          {STATES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setState(s.value)}
              className={cn(
                "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                state === s.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1 font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          {paused ? "Play" : "Pause"}
        </button>
      </div>
    </div>
  )
}
