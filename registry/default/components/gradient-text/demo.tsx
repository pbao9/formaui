"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, RotateCcw } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import {
  GRADIENT_TEXT_PRESETS,
  GradientText,
  type GradientTextPreset,
} from "./gradient-text"

const PRESETS: { value: GradientTextPreset; label: string }[] = [
  { value: "forma", label: "Forma" },
  { value: "aurora", label: "Aurora" },
  { value: "ember", label: "Ember" },
  { value: "ocean", label: "Ocean" },
  { value: "prism", label: "Prism" },
]

export default function GradientTextDemo() {
  const [preset, setPreset] = React.useState<GradientTextPreset>("forma")
  const [speed, setSpeed] = React.useState(6)
  const [angle, setAngle] = React.useState(110)
  const [pill, setPill] = React.useState(false)
  const [paused, setPaused] = React.useState(false)
  const [copied, setCopied] = React.useState(false)

  const handleReset = () => {
    setPreset("forma")
    setSpeed(6)
    setAngle(110)
    setPill(false)
    setPaused(false)
  }

  const handleCopy = async () => {
    const props: string[] = []
    if (preset !== "forma") props.push(`preset="${preset}"`)
    if (speed !== 6) props.push(`speed={${speed}}`)
    if (angle !== 110) props.push(`angle={${angle}}`)
    if (pill) props.push("pill")
    if (paused) props.push("paused")
    const open = props.length ? `<GradientText ${props.join(" ")}>` : "<GradientText>"
    try {
      await navigator.clipboard.writeText(`${open}Crafted for kinetic interfaces</GradientText>`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex min-h-40 items-center justify-center rounded-2xl border bg-card p-6 text-center sm:p-8">
        <GradientText
          preset={preset}
          speed={speed}
          angle={angle}
          pill={pill}
          paused={paused}
          className={cn(
            "font-display font-semibold tracking-tight",
            pill ? "text-base sm:text-lg" : "text-3xl sm:text-4xl"
          )}
        >
          Crafted for kinetic interfaces
        </GradientText>
      </div>

      <section
        aria-label="Customize gradient text"
        className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Customize</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border bg-background px-3 text-xs font-medium hover:bg-accent active:scale-[0.98]"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-medium text-background hover:opacity-90 active:scale-[0.98]"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground">Preset</span>
          <div role="group" aria-label="Preset" className="flex flex-wrap gap-1.5">
            {PRESETS.map((item) => {
              const colors = GRADIENT_TEXT_PRESETS[item.value]
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={preset === item.value}
                  onClick={() => setPreset(item.value)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors",
                    preset === item.value
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background hover:bg-accent"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-full border border-black/15"
                    style={{
                      background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})`,
                    }}
                  />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t pt-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Cycle speed</span>
              <span className="font-mono font-medium tabular-nums">{speed.toFixed(1)}s</span>
            </div>
            <Slider
              min={1.5}
              max={14}
              step={0.5}
              value={[speed]}
              onValueChange={([v]) => setSpeed(v)}
              thumbLabels={["Cycle duration"]}
              formatValue={(v) => `${v.toFixed(1)}s`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Angle</span>
              <span className="font-mono font-medium tabular-nums">{angle}°</span>
            </div>
            <Slider
              min={0}
              max={360}
              step={5}
              value={[angle]}
              onValueChange={([v]) => setAngle(v)}
              thumbLabels={["Gradient angle"]}
              formatValue={(v) => `${v}°`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-4 border-t pt-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <Switch checked={pill} onCheckedChange={setPill} aria-label="Pill border" />
            <span>Pill border</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <Switch checked={paused} onCheckedChange={setPaused} aria-label="Paused" />
            <span>Paused</span>
          </label>
        </div>
      </section>
    </div>
  )
}
