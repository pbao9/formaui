"use client"

import * as React from "react"
import { cn } from "cn"
import { Pause, Play } from "lucide-react"

import {
  ThinkingOrb,
  type ThinkingOrbState,
} from "./thinking-orbs"

const STATES: Array<{ value: ThinkingOrbState; label: string }> = [
  { value: "working", label: "Working" },
  { value: "searching", label: "Searching" },
  { value: "solving", label: "Solving" },
  { value: "listening", label: "Listening" },
  { value: "connecting", label: "Connecting" },
  { value: "weaving", label: "Weaving" },
  { value: "composing", label: "Composing" },
  { value: "breathing", label: "Breathing" },
  { value: "shaping", label: "Shaping" },
]

const SIZES = [64, 32, 20] as const

const COLORS = [
  { value: undefined, label: "Neutral", dot: "#e4e4e7" },
  { value: "#38bdf8", label: "Sky", dot: "#38bdf8" },
  { value: "#a78bfa", label: "Violet", dot: "#a78bfa" },
  { value: "#34d399", label: "Emerald", dot: "#34d399" },
  { value: "#fb923c", label: "Amber", dot: "#fb923c" },
]

export default function ThinkingOrbsDemo() {
  const [state, setState] = React.useState<ThinkingOrbState>("listening")
  const [size, setSize] = React.useState<number>(64)
  const [color, setColor] = React.useState<string | undefined>(undefined)
  const [paused, setPaused] = React.useState(false)

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="flex min-h-56 flex-col items-center justify-center gap-6 rounded-2xl border border-border/60 bg-zinc-950 p-8 text-zinc-100">
        <div className="inline-flex items-center gap-3.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-5 py-3">
          <ThinkingOrb
            state={state}
            size={size}
            color={color}
            paused={paused}
            theme="dark"
          />
          <span className="text-sm font-medium capitalize text-zinc-200">
            {state}…
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
          {STATES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setState(item.value)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400",
                state === item.value
                  ? "border-zinc-500 bg-zinc-800/80"
                  : "border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-900"
              )}
            >
              <ThinkingOrb
                state={item.value}
                size={28}
                color={color}
                paused={paused}
                theme="dark"
              />
              <span className="text-[10px] text-zinc-400">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-muted-foreground">Size</span>
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={cn(
                "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                size === s
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {s}px
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Tint</span>
          {COLORS.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => setColor(c.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                color === c.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: c.dot }}
              />
              {c.label}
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
