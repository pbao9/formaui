"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Check,
  Copy,
  Pause,
  Play,
  Search,
  Sparkles,
} from "lucide-react"

import {
  BorderBeam,
  type BorderBeamColorVariant,
  type BorderBeamDitherStyle,
  type BorderBeamLook,
  type BorderBeamMoodName,
  type BorderBeamSize,
} from "./border-beam"

type Family = "rotate" | "pulse"

const FAMILY_SIZES: Record<Family, Array<{ value: BorderBeamSize; label: string }>> = {
  rotate: [
    { value: "md", label: "Large" },
    { value: "sm", label: "Small" },
    { value: "line", label: "Line" },
  ],
  pulse: [
    { value: "pulse-inner", label: "Pulse Inner" },
    { value: "pulse-outside", label: "Pulse Outside" },
  ],
}

const LOOKS: Array<{ value: BorderBeamLook; label: string }> = [
  { value: "glow", label: "Glow" },
  { value: "dither", label: "Dither Canvas" },
]

const DITHER_STYLES: Array<{ value: BorderBeamDitherStyle; label: string }> = [
  { value: "dither", label: "Bayer 4×4" },
  { value: "halftone", label: "Halftone" },
  { value: "mosaic", label: "Mosaic" },
]

const MOODS: Array<{ value: BorderBeamMoodName; label: string }> = [
  { value: "calm", label: "Calm" },
  { value: "confused", label: "Confused" },
  { value: "frustrated", label: "Frustrated" },
]

const PALETTES: Array<{
  value: BorderBeamColorVariant
  label: string
  swatch: string
}> = [
  { value: "colorful", label: "Colorful", swatch: "linear-gradient(135deg,#ff3264,#288cff,#32c850)" },
  { value: "ocean", label: "Ocean", swatch: "linear-gradient(135deg,#3c78ff,#6450dc,#328cdc)" },
  { value: "sunset", label: "Sunset", swatch: "linear-gradient(135deg,#ff5032,#ffa028,#ffc832)" },
  { value: "forest", label: "Forest", swatch: "linear-gradient(135deg,#2ea05a,#1ebe78,#78d246)" },
  { value: "candy", label: "Candy", swatch: "linear-gradient(135deg,#f046aa,#ff5a8c,#c850f0)" },
  { value: "ice", label: "Ice", swatch: "linear-gradient(135deg,#5ac8f0,#82dcfa,#6ed2ff)" },
  { value: "gold", label: "Gold", swatch: "linear-gradient(135deg,#f0be3c,#ffd25a,#ffe178)" },
  { value: "mono", label: "Mono", swatch: "linear-gradient(135deg,#b4b4b4,#8c8c8c,#6e6e6e)" },
]

function buildSnippet(opts: {
  size: BorderBeamSize
  look: BorderBeamLook
  ditherStyle: BorderBeamDitherStyle
  colorVariant: BorderBeamColorVariant
  mood: BorderBeamMoodName
  active: boolean
}) {
  const props: string[] = []
  if (opts.size !== "md") props.push(`size="${opts.size}"`)
  if (opts.look !== "glow") props.push(`look="${opts.look}"`)
  if (opts.look === "dither" && opts.ditherStyle !== "dither") {
    props.push(`ditherStyle="${opts.ditherStyle}"`)
  }
  if (opts.colorVariant !== "colorful") {
    props.push(`colorVariant="${opts.colorVariant}"`)
  }
  if (opts.look === "dither" && opts.mood !== "calm") {
    props.push(`mood="${opts.mood}"`)
  }
  if (!opts.active) props.push("active={false}")
  const attr = props.length ? ` ${props.join(" ")}` : ""
  return `<BorderBeam${attr}>\n  <div className="rounded-2xl bg-card p-6">Content</div>\n</BorderBeam>`
}

export default function BorderBeamDemo() {
  const [family, setFamily] = React.useState<Family>("rotate")
  const [size, setSize] = React.useState<BorderBeamSize>("md")
  const [look, setLook] = React.useState<BorderBeamLook>("dither")
  const [ditherStyle, setDitherStyle] = React.useState<BorderBeamDitherStyle>("dither")
  const [colorVariant, setColorVariant] = React.useState<BorderBeamColorVariant>("colorful")
  const [mood, setMood] = React.useState<BorderBeamMoodName>("calm")
  const [active, setActive] = React.useState(true)
  const [copied, setCopied] = React.useState(false)

  const handleFamilyChange = (next: Family) => {
    setFamily(next)
    setSize(FAMILY_SIZES[next][0].value)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        buildSnippet({ size, look, ditherStyle, colorVariant, mood, active })
      )
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="relative flex min-h-64 flex-col items-center justify-center rounded-2xl border border-border/60 bg-zinc-950 p-10 text-zinc-100">
        {size === "sm" ? (
          <BorderBeam
            size="sm"
            look={look}
            ditherStyle={ditherStyle}
            colorVariant={colorVariant}
            mood={mood}
            active={active}
            theme="dark"
            borderRadius={999}
          >
            <button
              type="button"
              onClick={() => setActive((v) => !v)}
              className="relative inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-100"
            >
              <Sparkles className="size-4" />
              Generate
            </button>
          </BorderBeam>
        ) : size === "line" ? (
          <BorderBeam
            size="line"
            look={look}
            ditherStyle={ditherStyle}
            colorVariant={colorVariant}
            mood={mood}
            active={active}
            theme="dark"
            borderRadius={20}
            className="w-full max-w-md"
          >
            <div className="flex items-center gap-3 rounded-[20px] bg-zinc-900/95 px-4 py-3.5 text-sm text-zinc-400">
              <Search className="size-4 shrink-0 text-zinc-400" />
              <span className="flex-1">Ask anything or search workspace…</span>
              <kbd className="rounded-md border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-zinc-300">
                ⌘K
              </kbd>
            </div>
          </BorderBeam>
        ) : (
          <BorderBeam
            size={size}
            look={look}
            ditherStyle={ditherStyle}
            colorVariant={colorVariant}
            mood={mood}
            active={active}
            theme="dark"
            borderRadius={18}
            className="w-full max-w-md"
          >
            <div className="rounded-[18px] bg-zinc-900/95 p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <Sparkles className="size-3.5 text-zinc-300" />
                  Prompt
                </span>
                <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">
                  {look === "dither" ? `Canvas · ${ditherStyle}` : "CSS Glow"}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-zinc-100">
                Generate a cinematic 35mm film sequence of a vintage sports car
                racing along a coastal highway at dusk.
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-zinc-500">
                  Move pointer near the edge in Dither mode
                </span>
                <span className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-950">
                  Generate
                </span>
              </div>
            </div>
          </BorderBeam>
        )}

        <div className="mt-6 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActive((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            {active ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {active ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy JSX"}
          </button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 text-xs sm:grid-cols-2">
        <div className="space-y-1.5">
          <span className="font-medium text-muted-foreground">Family</span>
          <div className="flex flex-wrap gap-1.5">
            {(["rotate", "pulse"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleFamilyChange(item)}
                className={cn(
                  "rounded-md border px-2.5 py-1 capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  family === item
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="font-medium text-muted-foreground">Type</span>
          <div className="flex flex-wrap gap-1.5">
            {FAMILY_SIZES[family].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setSize(item.value)}
                className={cn(
                  "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  size === item.value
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

        {look === "dither" && (
          <div className="space-y-1.5">
            <span className="font-medium text-muted-foreground">Canvas Pattern</span>
            <div className="flex flex-wrap gap-1.5">
              {DITHER_STYLES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setDitherStyle(item.value)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    ditherStyle === item.value
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-1.5 sm:col-span-2">
          <span className="font-medium text-muted-foreground">Color Palette</span>
          <div className="flex flex-wrap gap-1.5">
            {PALETTES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setColorVariant(item.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  colorVariant === item.value
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: item.swatch }}
                />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {look === "dither" && (
          <div className="space-y-1.5 sm:col-span-2">
            <span className="font-medium text-muted-foreground">Mood (Canvas)</span>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setMood(item.value)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    mood === item.value
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
