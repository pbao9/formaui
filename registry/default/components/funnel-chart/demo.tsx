"use client"

import * as React from "react"

import { FunnelChart, type FunnelStage } from "./funnel-chart"

const stages: FunnelStage[] = [
  { id: "visit", label: "Docs Visit", value: 12400, color: "#2563eb" },
  { id: "copy", label: "CLI Command", value: 6820, color: "#0ea5e9" },
  { id: "install", label: "Installed", value: 4190, color: "#10b981" },
  { id: "ship", label: "Shipped", value: 2310, color: "#f59e0b" },
]

export default function FunnelChartDemo() {
  return (
    <div className="w-full max-w-2xl">
      <FunnelChart
        title="Registry adoption funnel"
        subtitle="From documentation view to production deploy"
        stages={stages}
      />
    </div>
  )
}
