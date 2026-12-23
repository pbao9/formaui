"use client"

import * as React from "react"

import { DitherPieChart, type DitherPieDatum } from "./dither-pie-chart"

const data: DitherPieDatum[] = [
  { id: "direct", label: "Direct CLI", value: 4620, color: "#2563eb" },
  { id: "mcp", label: "MCP Server", value: 3180, color: "#0ea5e9" },
  { id: "github", label: "GitHub Action", value: 1940, color: "#10b981" },
  { id: "ide", label: "IDE Extension", value: 1260, color: "#f59e0b" },
]

export default function DitherPieChartDemo() {
  return (
    <div className="w-full max-w-xl">
      <DitherPieChart
        title="Registry installs by surface"
        subtitle="Editorial Bayer halftone wedges with outer cardinal dial"
        data={data}
      />
    </div>
  )
}
