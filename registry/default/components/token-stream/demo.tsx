"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, Play, RotateCcw } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import type { TextCaretStyle } from "./text-motion"
import { TokenStream, type TokenRevealStyle } from "./token-stream"

const SAMPLE_REPLY =
  "Forma UI ships every component as plain TypeScript source. Copy what you need, keep full ownership of the tokens, and adjust motion to match your product."

const REVEALS: { value: TokenRevealStyle; label: string }[] = [
  { value: "blur", label: "Blur" },
  { value: "fade", label: "Fade" },
  { value: "slide", label: "Slide" },
]

const CARETS: { value: TextCaretStyle; label: string }[] = [
  { value: "bar", label: "Bar" },
  { value: "block", label: "Block" },
  { value: "underscore", label: "Underscore" },
]

export default function TokenStreamDemo() {
  const [speed, setSpeed] = React.useState(32)
  const [reveal, setReveal] = React.useState<TokenRevealStyle>("blur")
  const [caretStyle, setCaretStyle] = React.useState<TextCaretStyle>("bar")
  const [caret, setCaret] = React.useState(true)
  const [paused, setPaused] = React.useState(false)
  const [runKey, setRunKey] = React.useState(0)
  const [copied, setCopied] = React.useState(false)

  const handleReset = () => {
    setSpeed(32)
    setReveal("blur")
    setCaretStyle("bar")
    setCaret(true)
    setPaused(false)
    setRunKey((k) => k + 1)
  }

  const handleCopy = async () => {
    const props = [`text="${SAMPLE_REPLY}"`]
    if (speed !== 32) props.push(`speed={${speed}}`)
    if (reveal !== "blur") props.push(`reveal="${reveal}"`)
    if (caretStyle !== "bar") props.push(`caretStyle="${caretStyle}"`)
    if (!caret) props.push("caret={false}")
    if (paused) props.push("paused")
    try {
      await navigator.clipboard.writeText(`<TokenStream\n  ${props.join("\n  ")}\n/>`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex min-h-40 items-center rounded-2xl border bg-card p-6 sm:p-8">
        <p className="text-lg leading-8 text-foreground">
          <TokenStream
            key={runKey}
            text={SAMPLE_REPLY}
            speed={speed}
            reveal={reveal}
            caret={caret}
            caretStyle={caretStyle}
            paused={paused}
            loop={2400}
          />
        </p>
      </div>

      <section
        aria-label="Customize token stream"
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
            <span className="text-xs font-medium text-muted-foreground">Reveal</span>
            <div role="group" aria-label="Reveal" className="flex flex-wrap gap-1.5">
              {REVEALS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={reveal === item.value}
                  onClick={() => {
                    setReveal(item.value)
                    setRunKey((k) => k + 1)
                  }}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    reveal === item.value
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

        <div className="grid grid-cols-1 items-center gap-4 border-t pt-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Speed</span>
              <span className="font-mono font-medium tabular-nums">{speed} tok/s</span>
            </div>
            <Slider
              min={8}
              max={80}
              step={2}
              value={[speed]}
              onValueChange={([v]) => setSpeed(v)}
              thumbLabels={["Tokens per second"]}
              formatValue={(v) => `${v} tok/s`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:justify-end">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Switch checked={caret} onCheckedChange={setCaret} aria-label="Show caret" />
              <span>Caret</span>
            </label>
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
