"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, RotateCcw } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import {
  WordRotate,
  type WordRotateAlign,
  type WordRotateTransition,
} from "./word-rotate"

const WORDS = ["interfaces", "workflows", "design systems", "prototypes"]

const TRANSITIONS: { value: WordRotateTransition; label: string }[] = [
  { value: "slide", label: "Slide" },
  { value: "morph", label: "Morph" },
  { value: "flip", label: "3D Flip" },
]

const ALIGNS: { value: WordRotateAlign; label: string }[] = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
]

export default function WordRotateDemo() {
  const [transition, setTransition] = React.useState<WordRotateTransition>("slide")
  const [align, setAlign] = React.useState<WordRotateAlign>("start")
  const [interval, setIntervalMs] = React.useState(2200)
  const [paused, setPaused] = React.useState(false)
  const [copied, setCopied] = React.useState(false)

  const handleReset = () => {
    setTransition("slide")
    setAlign("start")
    setIntervalMs(2200)
    setPaused(false)
  }

  const handleCopy = async () => {
    const props = [`words={[${WORDS.map((w) => `"${w}"`).join(", ")}]}`]
    if (transition !== "slide") props.push(`transition="${transition}"`)
    if (align !== "start") props.push(`align="${align}"`)
    if (interval !== 2200) props.push(`interval={${interval}}`)
    if (paused) props.push("paused")
    try {
      await navigator.clipboard.writeText(`<WordRotate\n  ${props.join("\n  ")}\n/>`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex min-h-40 items-center justify-center rounded-2xl border bg-card p-6 text-center sm:p-8">
        <p className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
          Build sharper{" "}
          <WordRotate
            words={WORDS}
            transition={transition}
            align={align}
            interval={interval}
            paused={paused}
            wordClassName="text-primary"
          />
        </p>
      </div>

      <section
        aria-label="Customize word rotate"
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Transition</span>
            <div role="group" aria-label="Transition" className="flex flex-wrap gap-1.5">
              {TRANSITIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={transition === item.value}
                  onClick={() => setTransition(item.value)}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    transition === item.value
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background hover:bg-accent"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Alignment</span>
            <div role="group" aria-label="Alignment" className="flex flex-wrap gap-1.5">
              {ALIGNS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={align === item.value}
                  onClick={() => setAlign(item.value)}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    align === item.value
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background hover:bg-accent"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-4 border-t pt-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Interval</span>
              <span className="font-mono font-medium tabular-nums">
                {(interval / 1000).toFixed(1)}s
              </span>
            </div>
            <Slider
              min={900}
              max={4500}
              step={100}
              value={[interval]}
              onValueChange={([v]) => setIntervalMs(v)}
              thumbLabels={["Rotation interval"]}
              formatValue={(v) => `${(v / 1000).toFixed(1)}s`}
            />
          </div>

          <div className="flex items-center sm:justify-end">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Switch checked={paused} onCheckedChange={setPaused} aria-label="Paused" />
              <span>Paused</span>
            </label>
          </div>
        </div>
      </section>
    </div>
  )
}
