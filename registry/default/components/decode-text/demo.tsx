"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, Play, RotateCcw } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import {
  DecodeText,
  type DecodeCharset,
  type DecodeDirection,
  type DecodeTrigger,
} from "./decode-text"

const CHARSETS: { value: DecodeCharset; label: string }[] = [
  { value: "alnum", label: "Alphanumeric" },
  { value: "hex", label: "Hex" },
  { value: "binary", label: "Binary" },
  { value: "symbols", label: "Symbols" },
  { value: "katakana", label: "Katakana" },
]

const DIRECTIONS: { value: DecodeDirection; label: string }[] = [
  { value: "ltr", label: "Left to right" },
  { value: "center", label: "Center out" },
  { value: "random", label: "Scattered" },
]

export default function DecodeTextDemo() {
  const [charset, setCharset] = React.useState<DecodeCharset>("alnum")
  const [direction, setDirection] = React.useState<DecodeDirection>("ltr")
  const [trigger, setTrigger] = React.useState<DecodeTrigger>("mount")
  const [duration, setDuration] = React.useState(1100)
  const [mono, setMono] = React.useState(false)
  const [runKey, setRunKey] = React.useState(0)
  const [copied, setCopied] = React.useState(false)

  const handleReset = () => {
    setCharset("alnum")
    setDirection("ltr")
    setTrigger("mount")
    setDuration(1100)
    setMono(false)
    setRunKey((k) => k + 1)
  }

  const handleCopy = async () => {
    const props = ['text="RELEASE_KEY · FORMA-2026"']
    if (charset !== "alnum") props.push(`charset="${charset}"`)
    if (direction !== "ltr") props.push(`direction="${direction}"`)
    if (trigger !== "mount") props.push(`trigger="${trigger}"`)
    if (duration !== 1100) props.push(`duration={${duration}}`)
    if (mono) props.push("mono")
    try {
      await navigator.clipboard.writeText(`<DecodeText\n  ${props.join("\n  ")}\n/>`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border bg-card p-6 text-center sm:p-8">
        <DecodeText
          key={runKey}
          text="RELEASE_KEY · FORMA-2026"
          charset={charset}
          direction={direction}
          trigger={trigger}
          duration={duration}
          mono={mono}
          loop={trigger === "mount" ? 2600 : undefined}
          className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
        />
        <span className="text-xs text-muted-foreground">
          {trigger === "hover" ? "Hover the headline to decode" : "Resolves in place without layout shift"}
        </span>
      </div>

      <section
        aria-label="Customize decode text"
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

        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground">Charset</span>
          <div role="group" aria-label="Charset" className="flex flex-wrap gap-1.5">
            {CHARSETS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={charset === item.value}
                onClick={() => {
                  setCharset(item.value)
                  setRunKey((k) => k + 1)
                }}
                className={cn(
                  "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                  charset === item.value
                    ? "border-foreground bg-foreground text-background"
                    : "bg-background hover:bg-accent"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t pt-3.5 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="text-xs font-medium text-muted-foreground">Direction</span>
            <div role="group" aria-label="Direction" className="flex flex-wrap gap-1.5">
              {DIRECTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={direction === item.value}
                  onClick={() => {
                    setDirection(item.value)
                    setRunKey((k) => k + 1)
                  }}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    direction === item.value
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
              <span className="font-mono font-medium tabular-nums">{duration}ms</span>
            </div>
            <Slider
              min={400}
              max={2400}
              step={100}
              value={[duration]}
              onValueChange={([v]) => setDuration(v)}
              thumbLabels={["Duration"]}
              formatValue={(v) => `${v}ms`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <div role="group" aria-label="Trigger" className="flex items-center gap-1.5">
            {(["mount", "hover"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={trigger === mode}
                onClick={() => {
                  setTrigger(mode)
                  setRunKey((k) => k + 1)
                }}
                className={cn(
                  "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium capitalize transition-colors",
                  trigger === mode
                    ? "border-foreground bg-foreground text-background"
                    : "bg-background hover:bg-accent"
                )}
              >
                On {mode}
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <Switch checked={mono} onCheckedChange={setMono} aria-label="Monospace" />
            <span>Monospace</span>
          </label>
        </div>
      </section>
    </div>
  )
}
