"use client"

import * as React from "react"

import { DitherHeatmap, type DitherHeatmapCell } from "./dither-heatmap"

const rows = ["Mon", "Tue", "Wed", "Thu", "Fri"]
const cols = ["08h", "10h", "12h", "14h", "16h", "18h", "20h", "22h"]

const pattern = [
  [12, 34, 48, 62, 54, 38, 18, 8],
  [18, 46, 74, 88, 72, 44, 22, 12],
  [24, 58, 82, 96, 84, 52, 26, 14],
  [16, 42, 68, 78, 64, 48, 30, 16],
  [20, 50, 64, 70, 56, 32, 14, 6],
]

const cells: DitherHeatmapCell[] = rows.flatMap((_, r) =>
  cols.map((__, c) => ({
    row: r,
    col: c,
    value: pattern[r][c],
  }))
)

export default function DitherHeatmapDemo() {
  return (
    <div className="w-full max-w-xl">
      <DitherHeatmap
        title="Agent execution density"
        subtitle="Active tasks per two-hour window"
        rows={rows}
        cols={cols}
        cells={cells}
        unit=" runs"
      />
    </div>
  )
}
