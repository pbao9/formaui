"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, RotateCcw } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import {
  ShimmerText,
  type ShimmerTone,
  type ShimmerVariant,
} from "./shimmer-text"

const TONES: { value: ShimmerTone; label: string; dot: string }[] = [
  { value: "neutral", label: "Neutral", dot: "bg-foreground" },
  { value: "primary", label: "Primary", dot: "bg-primary" },
  { value: "cobalt", label: "Cobalt", dot: "bg-cobalt" },
  { value: "jade", label: "Jade", dot: "bg-jade" },
  { value: "coral", label: "Coral", dot: "bg-coral" },
  { value: "marigold", label: "Marigold", dot: "bg-marigold" },
]

const VARIANTS: { value: ShimmerVariant; label: string }[] = [
  { value: "sweep", label: "Sweep" },
  { value: "wave", label: "Wave" },
]

export default function ShimmerTextDemo() {
  const [variant, setVariant] = React.useState<ShimmerVariant>("sweep")
  const [tone, setTone] = React.useState<ShimmerTone>("neutral")
  const [duration, setDuration] = React.useState(2.2)
  const [spread, setSpread] = React.useState(16)
  const [paused, setPaused] = React.useState(false)
  const [copied, setCopied] = React.useState(false)

  const handleReset = () => {
    setVariant("sweep")
    setTone("neutral")
    setDuration(2.2)
    setSpread(16)
    setPaused(false)
  }

  const handleCopy = async () => {
    const props = ['text="Synthesizing workspace changes..."']
    if (variant !== "sweep") props.push(`variant="${variant}"`)
    if (tone !== "neutral") props.push(`tone="${tone}"`)
    if (duration !== 2.2) props.push(`duration={${duration}}`)
    if (spread !== 16 && variant === "sweep") props.push(`spread={${spread}}`)
    if (paused) props.push("paused")
    try {
      await navigator.clipboard.writeText(`<ShimmerText\n  ${props.join("\n  ")}\n/>`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-6 text-center sm:p-8">
        <ShimmerText
          text="Synthesizing workspace changes..."
          variant={variant}
          tone={tone}
          duration={duration}
          spread={spread}
          paused={paused}
          className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
        />
        <ShimmerText
          text="Reading 14 source files across registry/default"
          variant={variant}
          tone={tone}
          duration={duration}
          spread={spread}
          paused={paused}
          className="text-sm font-medium"
        />
      </div>

      <section
        aria-label="Customize shimmer text"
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
          <span className="text-xs font-medium text-muted-foreground">Tone</span>
          <div role="group" aria-label="Tone" className="flex flex-wrap gap-1.5">
            {TONES.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={tone === item.value}
                onClick={() => setTone(item.value)}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors",
                  tone === item.value
                    ? "border-foreground bg-foreground text-background"
                    : "bg-background hover:bg-accent"
                )}
              >
                <span aria-hidden="true" className={cn("size-2.5 rounded-full", item.dot)} />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t pt-3.5 sm:grid-cols-3">
          <div className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Variant</span>
            <div role="group" aria-label="Variant" className="flex gap-1.5">
              {VARIANTS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={variant === item.value}
                  onClick={() => setVariant(item.value)}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    variant === item.value
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background hover:bg-accent"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Duration</span>
              <span className="font-mono font-medium tabular-nums">{duration.toFixed(1)}s</span>
            </div>
            <Slider
              min={0.8}
              max={5}
              step={0.1}
              value={[duration]}
              onValueChange={([v]) => setDuration(v)}
              thumbLabels={["Duration"]}
              formatValue={(v) => `${v.toFixed(1)}s`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Spread</span>
              <span className="font-mono font-medium tabular-nums">{spread}%</span>
            </div>
            <Slider
              min={6}
              max={32}
              step={1}
              disabled={variant === "wave"}
              value={[spread]}
              onValueChange={([v]) => setSpread(v)}
              thumbLabels={["Band spread"]}
              formatValue={(v) => `${v}%`}
            />
          </div>
        </div>

        <div className="flex items-center justify-end border-t pt-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <Switch checked={paused} onCheckedChange={setPaused} aria-label="Paused" />
            <span>Paused</span>
          </label>
        </div>
      </section>
    </div>
  )
}
