"use client"

import * as React from "react"
import { SlidersHorizontal } from "lucide-react"

import { GlassPopover, GlassPopoverContent, GlassPopoverTrigger } from "./glass-popover"

export default function GlassPopoverDemo() {
  const [brightness, setBrightness] = React.useState(70)
  const [warmth, setWarmth] = React.useState(35)

  return (
    <GlassPopover>
      <GlassPopoverTrigger className="glass inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium">
        <SlidersHorizontal className="size-4" aria-hidden />
        Living room, {brightness}%
      </GlassPopoverTrigger>
      <GlassPopoverContent aria-label="Living room lights">
        <h3 className="font-semibold">Living room</h3>
        <div className="mt-4 space-y-4 text-sm">
          <label className="block">
            <span className="flex justify-between">
              Brightness <span className="tabular-nums">{brightness}%</span>
            </span>
            <input
              type="range"
              value={brightness}
              onChange={(event) => setBrightness(Number(event.target.value))}
              className="mt-2 w-full accent-foreground"
            />
          </label>
          <label className="block">
            <span className="flex justify-between">
              Warmth <span className="tabular-nums">{warmth}%</span>
            </span>
            <input
              type="range"
              value={warmth}
              onChange={(event) => setWarmth(Number(event.target.value))}
              className="mt-2 w-full accent-foreground"
            />
          </label>
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  )
}
