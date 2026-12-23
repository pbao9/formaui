"use client"

import * as React from "react"

import { AreaTrendCard, type AreaTrendPoint } from "./area-trend-card"

const installs: AreaTrendPoint[] = [
  { label: "Mon", value: 412 },
  { label: "Tue", value: 468 },
  { label: "Wed", value: 520 },
  { label: "Thu", value: 495 },
  { label: "Fri", value: 618 },
  { label: "Sat", value: 690 },
  { label: "Sun", value: 742 },
]

const latency: AreaTrendPoint[] = [
  { label: "Mon", value: 780 },
  { label: "Tue", value: 742 },
  { label: "Wed", value: 710 },
  { label: "Thu", value: 695 },
  { label: "Fri", value: 668 },
  { label: "Sat", value: 645 },
  { label: "Sun", value: 620 },
]

export default function AreaTrendCardDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <AreaTrendCard
        title="Weekly CLI installs"
        value="3,945"
        delta={18.4}
        deltaLabel="vs previous 7 days"
        data={installs}
        color="#2563eb"
      />
      <AreaTrendCard
        title="Median response time"
        value="620 ms"
        delta={-12.1}
        deltaLabel="Faster this week"
        unit=" ms"
        data={latency}
        color="#10b981"
      />
    </div>
  )
}
