"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, Play, RotateCcw } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import type { TextCaretStyle } from "@/components/forma-ui/text-motion"
import { Typewriter, type TypewriterStep } from "./typewriter"

const TYPO_SCRIPT: TypewriterStep[] = [
  "Ship compno",
  { pause: 260 },
  { back: 2 },
  "onents with full source ownership.",
]

const PHRASES = [
  "Triage incoming pull requests",
  "Summarize design system diffs",
  "Generate accessible registry docs",
]

const CARETS: { value: TextCaretStyle; label: string }[] = [
  { value: "bar", label: "Bar" },
  { value: "block", label: "Block" },
  { value: "underscore", label: "Underscore" },
]

export default function TypewriterDemo() {
  const [mode, setMode] = React.useState<"script" | "phrases">("script")
  const [typeSpeed, setTypeSpeed] = React.useState(55)
  const [deleteSpeed, setDeleteSpeed] = React.useState(28)
  const [caretStyle, setCaretStyle] = React.useState<TextCaretStyle>("bar")
  const [paused, setPaused] = React.useState(false)
  const [runKey, setRunKey] = React.useState(0)
  const [copied, setCopied] = React.useState(false)

  const handleReset = () => {
    setMode("script")
    setTypeSpeed(55)
    setDeleteSpeed(28)
    setCaretStyle("bar")
    setPaused(false)
    setRunKey((k) => k + 1)
  }

  const handleCopy = async () => {
    const props: string[] = []
    if (mode === "script") {
      props.push(
        'script={["Ship compno", { pause: 260 }, { back: 2 }, "onents with full source ownership."]}'
      )
    } else {
      props.push(`phrases={[${PHRASES.map((p) => `"${p}"`).join(", ")}]}`)
    }
    if (typeSpeed !== 55) props.push(`typeSpeed={${typeSpeed}}`)
    if (deleteSpeed !== 28) props.push(`deleteSpeed={${deleteSpeed}}`)
    if (caretStyle !== "bar") props.push(`caretStyle="${caretStyle}"`)
    if (paused) props.push("paused")
    try {
      await navigator.clipboard.writeText(`<Typewriter\n  ${props.join("\n  ")}\n/>`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex min-h-40 items-center justify-center rounded-2xl border bg-card p-6 text-center sm:p-8">
        <p className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          <Typewriter
            key={`${mode}-${runKey}`}
            script={mode === "script" ? TYPO_SCRIPT : undefined}
            phrases={mode === "phrases" ? PHRASES : undefined}
            typeSpeed={typeSpeed}
            deleteSpeed={deleteSpeed}
            caretStyle={caretStyle}
            loop
            paused={paused}
          />
        </p>
      </div>

      <section
        aria-label="Customize typewriter"
        className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Customize</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunKey((k) => k + 1)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border bg-background px-3 text-xs font-medium hover:bg-accent active:scale-[0.98]"
            >
              <Play className="size-3.5" />
              Replay
            </button>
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
            <span className="text-xs font-medium text-muted-foreground">Mode</span>
            <div role="group" aria-label="Mode" className="flex flex-wrap gap-1.5">
              {(
                [
                  ["script", "Typo & Fix"],
                  ["phrases", "Cycle Phrases"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => {
                    setMode(value)
                    setRunKey((k) => k + 1)
                  }}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    mode === value
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background hover:bg-accent"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Caret style</span>
            <div role="group" aria-label="Caret style" className="flex flex-wrap gap-1.5">
              {CARETS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={caretStyle === item.value}
                  onClick={() => setCaretStyle(item.value)}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    caretStyle === item.value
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

        <div className="grid grid-cols-1 gap-4 border-t pt-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Type speed</span>
              <span className="font-mono font-medium tabular-nums">{typeSpeed}ms</span>
            </div>
            <Slider
              min={20}
              max={120}
              step={5}
              value={[typeSpeed]}
              onValueChange={([v]) => setTypeSpeed(v)}
              thumbLabels={["Type speed"]}
              formatValue={(v) => `${v}ms`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Delete speed</span>
              <span className="font-mono font-medium tabular-nums">{deleteSpeed}ms</span>
            </div>
            <Slider
              min={12}
              max={80}
              step={2}
              value={[deleteSpeed]}
              onValueChange={([v]) => setDeleteSpeed(v)}
              thumbLabels={["Delete speed"]}
              formatValue={(v) => `${v}ms`}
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
