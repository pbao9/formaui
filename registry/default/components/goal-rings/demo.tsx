"use client"

import * as React from "react"

import { GoalRings, type GoalRingItem } from "./goal-rings"

const items: GoalRingItem[] = [
  { id: "coverage", label: "Component Coverage", value: 82, target: 100, unit: "%", color: "#2563eb" },
  { id: "a11y", label: "A11y Audits", value: 46, target: 50, color: "#10b981" },
  { id: "docs", label: "Interactive Demos", value: 64, target: 80, color: "#f59e0b" },
]

export default function GoalRingsDemo() {
  return (
    <div className="w-full max-w-xl">
      <GoalRings
        title="Release readiness"
        subtitle="Hover or focus a goal to inspect its share"
        items={items}
      />
    </div>
  )
}
