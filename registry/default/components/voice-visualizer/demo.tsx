"use client"

import * as React from "react"
import { cn } from "cn"
import { Mic, MicOff, Pause, Play } from "lucide-react"

import {
  VoiceVisualizer,
  type VoiceLook,
  type VoicePalette,
  type VoiceSource,
} from "./voice-visualizer"

const LOOKS: Array<{ value: VoiceLook; label: string }> = [
  { value: "glow", label: "Glow" },
  { value: "dither", label: "Dither" },
  { value: "mosaic", label: "Mosaic" },
  { value: "dots", label: "Dots" },
  { value: "lines", label: "Lines" },
]

const PALETTES: Array<{ value: VoicePalette; label: string; dot: string }> = [
  { value: "colorful", label: "Colorful", dot: "#ff3773" },
  { value: "ocean", label: "Ocean", dot: "#327dff" },
  { value: "sunset", label: "Sunset", dot: "#ff912d" },
  { value: "forest", label: "Forest", dot: "#2db969" },
  { value: "candy", label: "Candy", dot: "#f54baf" },
  { value: "ice", label: "Ice", dot: "#5fcdf5" },
  { value: "gold", label: "Gold", dot: "#f5be37" },
  { value: "mono", label: "Mono", dot: "#d4d4d8" },
]

export default function VoiceVisualizerDemo() {
  const [look, setLook] = React.useState<VoiceLook>("dither")
  const [palette, setPalette] = React.useState<VoicePalette>("colorful")
  const [source, setSource] = React.useState<VoiceSource>("demo")
  const [active, setActive] = React.useState(true)

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-border/60 bg-zinc-950 p-8 text-zinc-100">
        <VoiceVisualizer
          look={look}
          palette={palette}
          source={source}
          active={active}
          height={88}
          className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/90"
        >
          <div className="relative z-10 flex flex-col justify-between p-5 pb-16">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="inline-flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-400" />
                {source === "mic" ? "Listening via microphone" : "Demo voice input"}
              </span>
              <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] capitalize text-zinc-300">
                {look}
              </span>
            </div>
            <p className="mt-4 text-sm text-zinc-200">
              “Summarize the key milestones from this morning’s design review and
              draft follow-up tasks.”
            </p>
          </div>
        </VoiceVisualizer>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActive((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            {active ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {active ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => setSource((s) => (s === "mic" ? "demo" : "mic"))}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            {source === "mic" ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
            {source === "mic" ? "Use demo voice" : "Use microphone"}
          </button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 text-xs">
        <div className="space-y-1.5">
          <span className="font-medium text-muted-foreground">Look</span>
          <div className="flex flex-wrap gap-1.5">
            {LOOKS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setLook(item.value)}
                className={cn(
                  "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  look === item.value
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="font-medium text-muted-foreground">Palette</span>
          <div className="flex flex-wrap gap-1.5">
            {PALETTES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setPalette(item.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  palette === item.value
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: item.dot }}
                />
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
