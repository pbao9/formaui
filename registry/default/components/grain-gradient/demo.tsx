"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Copy, RotateCcw } from "lucide-react"

import { Slider } from "@/registry/default/components/slider/slider"
import { Switch } from "@/registry/default/components/switch/switch"
import {
  GRAIN_GRADIENT_PRESETS,
  GRAIN_GRADIENT_PRESET_MAP,
  GrainGradient,
  type GrainGradientColors,
  type GrainGradientPreset,
} from "./grain-gradient"

const DEFAULTS = {
  preset: "moss" as GrainGradientPreset,
  grain: 0.38,
  warp: 1,
  speed: 1,
  angle: 0,
  scale: 1,
  loopDuration: 12,
  paused: false,
  interactive: false,
  staticGrain: false,
}

const COLOR_LABELS = ["Base", "Secondary", "Primary", "Highlight"] as const

function buildSnippet(state: {
  preset: GrainGradientPreset
  colors: GrainGradientColors | undefined
  grain: number
  warp: number
  speed: number
  angle: number
  scale: number
  loopDuration: number
  paused: boolean
  interactive: boolean
  staticGrain: boolean
}) {
  const props: string[] = []
  if (state.preset !== DEFAULTS.preset) props.push(`preset="${state.preset}"`)
  if (state.colors) {
    props.push(`colors={[${state.colors.map((c) => `"${c}"`).join(", ")}]}`)
  }
  if (state.grain !== DEFAULTS.grain) props.push(`grain={${state.grain}}`)
  if (state.warp !== DEFAULTS.warp) props.push(`warp={${state.warp}}`)
  if (state.speed !== DEFAULTS.speed) props.push(`speed={${state.speed}}`)
  if (state.angle !== DEFAULTS.angle) props.push(`angle={${state.angle}}`)
  if (state.scale !== DEFAULTS.scale) props.push(`scale={${state.scale}}`)
  if (state.loopDuration !== DEFAULTS.loopDuration) {
    props.push(`loopDuration={${state.loopDuration}}`)
  }
  if (state.paused) props.push("paused")
  if (state.interactive) props.push("interactive")
  if (state.staticGrain) props.push("staticGrain")
  props.push('className="h-80 w-full rounded-2xl"')
  return `<GrainGradient\n  ${props.join("\n  ")}\n/>`
}

export default function GrainGradientDemo() {
  const [preset, setPreset] = React.useState<GrainGradientPreset>(DEFAULTS.preset)
  const [customColors, setCustomColors] = React.useState<[string, string, string, string] | null>(
    null
  )
  const [grain, setGrain] = React.useState(DEFAULTS.grain)
  const [warp, setWarp] = React.useState(DEFAULTS.warp)
  const [speed, setSpeed] = React.useState(DEFAULTS.speed)
  const [angle, setAngle] = React.useState(DEFAULTS.angle)
  const [scale, setScale] = React.useState(DEFAULTS.scale)
  const [loopDuration, setLoopDuration] = React.useState(DEFAULTS.loopDuration)
  const [paused, setPaused] = React.useState(DEFAULTS.paused)
  const [interactive, setInteractive] = React.useState(DEFAULTS.interactive)
  const [staticGrain, setStaticGrain] = React.useState(DEFAULTS.staticGrain)
  const [copied, setCopied] = React.useState(false)

  const presetConfig = GRAIN_GRADIENT_PRESET_MAP[preset]
  const activeColors = customColors ?? presetConfig.colors
  const isLight = presetConfig.tone === "light" && !customColors

  const isModified =
    preset !== DEFAULTS.preset ||
    customColors !== null ||
    grain !== DEFAULTS.grain ||
    warp !== DEFAULTS.warp ||
    speed !== DEFAULTS.speed ||
    angle !== DEFAULTS.angle ||
    scale !== DEFAULTS.scale ||
    loopDuration !== DEFAULTS.loopDuration ||
    paused !== DEFAULTS.paused ||
    interactive !== DEFAULTS.interactive ||
    staticGrain !== DEFAULTS.staticGrain

  const handlePresetChange = (next: GrainGradientPreset) => {
    setPreset(next)
    setCustomColors(null)
  }

  const handleColorChange = (index: number, value: string) => {
    const next: [string, string, string, string] = [
      activeColors[0],
      activeColors[1],
      activeColors[2],
      activeColors[3],
    ]
    next[index] = value
    setCustomColors(next)
  }

  const handleReset = () => {
    setPreset(DEFAULTS.preset)
    setCustomColors(null)
    setGrain(DEFAULTS.grain)
    setWarp(DEFAULTS.warp)
    setSpeed(DEFAULTS.speed)
    setAngle(DEFAULTS.angle)
    setScale(DEFAULTS.scale)
    setLoopDuration(DEFAULTS.loopDuration)
    setPaused(DEFAULTS.paused)
    setInteractive(DEFAULTS.interactive)
    setStaticGrain(DEFAULTS.staticGrain)
  }

  const handleCopy = async () => {
    const snippet = buildSnippet({
      preset,
      colors: customColors ?? undefined,
      grain,
      warp,
      speed,
      angle,
      scale,
      loopDuration,
      paused,
      interactive,
      staticGrain,
    })
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  return (
    <div className="w-full max-w-3xl space-y-4">
      <GrainGradient
        preset={preset}
        colors={customColors ?? undefined}
        grain={grain}
        warp={warp}
        speed={speed}
        angle={angle}
        scale={scale}
        loopDuration={loopDuration}
        paused={paused}
        interactive={interactive}
        staticGrain={staticGrain}
        className="h-64 w-full rounded-2xl border sm:h-76"
      >
        <div
          className={cn(
            "flex size-full flex-col justify-between p-5 sm:p-6",
            isLight ? "text-stone-900" : "text-white"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium backdrop-blur-sm",
                isLight
                  ? "border-stone-900/15 bg-white/55 text-stone-800"
                  : "border-white/20 bg-black/25 text-white/90"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  paused ? "bg-amber-400" : "bg-emerald-400"
                )}
              />
              {presetConfig.label}
              {customColors ? " · Custom" : ""}
            </span>
            {interactive && (
              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium backdrop-blur-sm",
                  isLight
                    ? "border-stone-900/15 bg-white/55 text-stone-700"
                    : "border-white/20 bg-black/25 text-white/80"
                )}
              >
                Move pointer
              </span>
            )}
          </div>
          <div className="max-w-md space-y-1">
            <p className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
              {presetConfig.label}
            </p>
            <p
              className={cn(
                "text-xs leading-5 sm:text-sm",
                isLight ? "text-stone-700" : "text-white/80"
              )}
            >
              {presetConfig.tagline}
            </p>
          </div>
        </div>
      </GrainGradient>

      <section
        aria-label="Customize grain gradient"
        className="space-y-4 rounded-2xl border bg-card p-4 text-card-foreground sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Customize</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isModified}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90 active:scale-[0.98]"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground">Preset</span>
          <div
            role="group"
            aria-label="Preset"
            className="flex flex-wrap gap-1.5"
          >
            {GRAIN_GRADIENT_PRESETS.map((item) => {
              const active = item.id === preset
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handlePresetChange(item.id)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors active:scale-[0.98]",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "bg-background text-foreground hover:bg-accent"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="size-3 rounded-full border border-black/15"
                    style={{
                      background: `linear-gradient(135deg, ${item.colors[0]} 0%, ${item.colors[2]} 65%, ${item.colors[3]} 100%)`,
                    }}
                  />
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-5 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Grain</span>
              <span className="font-mono font-medium tabular-nums">
                {Math.round(grain * 100)}%
              </span>
            </div>
            <Slider
              min={0}
              max={1}
              step={0.01}
              value={[grain]}
              onValueChange={([v]) => setGrain(v)}
              thumbLabels={["Grain"]}
              formatValue={(v) => `${Math.round(v * 100)}%`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Warp</span>
              <span className="font-mono font-medium tabular-nums">{warp.toFixed(2)}</span>
            </div>
            <Slider
              min={0}
              max={2.5}
              step={0.05}
              value={[warp]}
              onValueChange={([v]) => setWarp(v)}
              thumbLabels={["Warp"]}
              formatValue={(v) => v.toFixed(2)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Speed</span>
              <span className="font-mono font-medium tabular-nums">{speed.toFixed(1)}x</span>
            </div>
            <Slider
              min={0}
              max={4}
              step={0.1}
              value={[speed]}
              onValueChange={([v]) => setSpeed(v)}
              thumbLabels={["Speed"]}
              formatValue={(v) => `${v.toFixed(1)}x`}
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
              step={1}
              value={[angle]}
              onValueChange={([v]) => setAngle(v)}
              thumbLabels={["Angle"]}
              formatValue={(v) => `${v}°`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Scale</span>
              <span className="font-mono font-medium tabular-nums">{scale.toFixed(2)}x</span>
            </div>
            <Slider
              min={0.4}
              max={3}
              step={0.05}
              value={[scale]}
              onValueChange={([v]) => setScale(v)}
              thumbLabels={["Scale"]}
              formatValue={(v) => `${v.toFixed(2)}x`}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Loop</span>
              <span className="font-mono font-medium tabular-nums">{loopDuration}s</span>
            </div>
            <Slider
              min={4}
              max={30}
              step={1}
              value={[loopDuration]}
              onValueChange={([v]) => setLoopDuration(v)}
              thumbLabels={["Loop duration"]}
              formatValue={(v) => `${v}s`}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Colors</span>
            <div className="flex items-center gap-1.5">
              {activeColors.map((hex, index) => (
                <label
                  key={COLOR_LABELS[index]}
                  title={`${COLOR_LABELS[index]} (${hex})`}
                  className="relative flex size-7 cursor-pointer items-center justify-center rounded-full border bg-background p-0.5 transition-colors hover:border-foreground/40"
                >
                  <span
                    aria-hidden="true"
                    className="size-full rounded-full"
                    style={{ backgroundColor: hex }}
                  />
                  <input
                    type="color"
                    aria-label={`${COLOR_LABELS[index]} color`}
                    value={hex}
                    onChange={(e) => handleColorChange(index, e.target.value)}
                    className="sr-only"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Switch
                checked={paused}
                onCheckedChange={setPaused}
                aria-label="Paused"
              />
              <span>Paused</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Switch
                checked={interactive}
                onCheckedChange={setInteractive}
                aria-label="Interactive"
              />
              <span>Interactive</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Switch
                checked={staticGrain}
                onCheckedChange={setStaticGrain}
                aria-label="Static grain"
              />
              <span>Static grain</span>
            </label>
          </div>
        </div>
      </section>
    </div>
  )
}
