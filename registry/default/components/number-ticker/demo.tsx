"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, RotateCcw, Shuffle } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import { NumberTicker } from "./number-ticker"

export default function NumberTickerDemo() {
  const [value, setValue] = React.useState(48210)
  const [currency, setCurrency] = React.useState<string | undefined>("USD")
  const [compact, setCompact] = React.useState(false)
  const [decimals, setDecimals] = React.useState(0)
  const [duration, setDuration] = React.useState(560)
  const [copied, setCopied] = React.useState(false)

  const handleReset = () => {
    setValue(48210)
    setCurrency("USD")
    setCompact(false)
    setDecimals(0)
    setDuration(560)
  }

  const handleRandomize = () => {
    setValue(Math.floor(1200 + Math.random() * 98000))
  }

  const handleCopy = async () => {
    const props = [`value={${value}}`]
    if (currency) props.push(`currency="${currency}"`)
    if (compact) props.push("compact")
    if (decimals > 0) props.push(`decimals={${decimals}}`)
    if (duration !== 560) props.push(`duration={${duration}}`)
    try {
      await navigator.clipboard.writeText(`<NumberTicker\n  ${props.join("\n  ")}\n/>`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex min-h-40 flex-col items-center justify-center gap-4 rounded-2xl border bg-card p-6 text-center sm:p-8">
        <NumberTicker
          value={value}
          currency={currency}
          compact={compact}
          decimals={decimals}
          duration={duration}
          className="font-display text-4xl font-semibold tracking-tight sm:text-5xl"
        />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setValue((v) => Math.max(0, v - 1250))}
            className="h-8 cursor-pointer rounded-full border bg-background px-3 text-xs font-medium hover:bg-accent active:scale-[0.98]"
          >
            -1,250
          </button>
          <button
            type="button"
            onClick={() => setValue((v) => v + 480)}
            className="h-8 cursor-pointer rounded-full border bg-background px-3 text-xs font-medium hover:bg-accent active:scale-[0.98]"
          >
            +480
          </button>
          <button
            type="button"
            onClick={() => setValue((v) => v + 5420)}
            className="h-8 cursor-pointer rounded-full border bg-background px-3 text-xs font-medium hover:bg-accent active:scale-[0.98]"
          >
            +5,420
          </button>
          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-medium text-background hover:opacity-90 active:scale-[0.98]"
          >
            <Shuffle className="size-3.5" />
            Random
          </button>
        </div>
      </div>

      <section
        aria-label="Customize number ticker"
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
            <span className="text-xs font-medium text-muted-foreground">Format</span>
            <div role="group" aria-label="Currency format" className="flex flex-wrap gap-1.5">
              {(
                [
                  [undefined, "Plain"],
                  ["USD", "USD ($)"],
                  ["EUR", "EUR (€)"],
                  ["VND", "VND (₫)"],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={currency === code}
                  onClick={() => setCurrency(code)}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors",
                    currency === code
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
            <span className="text-xs font-medium text-muted-foreground">Decimals</span>
            <div role="group" aria-label="Decimals" className="flex gap-1.5">
              {[0, 1, 2].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={decimals === d}
                  onClick={() => setDecimals(d)}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs font-medium tabular-nums transition-colors",
                    decimals === d
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background hover:bg-accent"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-4 border-t pt-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Roll duration</span>
              <span className="font-mono font-medium tabular-nums">{duration}ms</span>
            </div>
            <Slider
              min={180}
              max={1200}
              step={20}
              value={[duration]}
              onValueChange={([v]) => setDuration(v)}
              thumbLabels={["Roll duration"]}
              formatValue={(v) => `${v}ms`}
            />
          </div>

          <div className="flex items-center sm:justify-end">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Switch checked={compact} onCheckedChange={setCompact} aria-label="Compact notation" />
              <span>Compact notation</span>
            </label>
          </div>
        </div>
      </section>
    </div>
  )
}
