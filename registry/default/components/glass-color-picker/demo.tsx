"use client"

import * as React from "react"

import { GlassColorPicker } from "./glass-color-picker"

export default function GlassColorPickerDemo() {
  const [color, setColor] = React.useState("#e0563f")

  return (
    <div className="glass flex items-center gap-5 rounded-3xl p-5">
      <div
        aria-hidden
        className="size-20 rounded-2xl transition-colors"
        style={{ backgroundColor: color }}
      />
      <div className="space-y-2">
        <p className="text-sm font-medium">Cover color</p>
        <GlassColorPicker
          label="Cover color"
          value={color}
          onValueChange={setColor}
          presets={["#3462e0", "#e0563f", "#e8a33d", "#3aa883", "#1f1d24", "#f4efe6"]}
        />
      </div>
    </div>
  )
}
