"use client"

import * as React from "react"

import { FlowSankey, type SankeyLink, type SankeyNode } from "./flow-sankey"

const nodes: SankeyNode[] = [
  { id: "prompts", label: "Prompts", column: 0, color: "#2563eb" },
  { id: "webhooks", label: "Webhooks", column: 0, color: "#0ea5e9" },
  { id: "planner", label: "Planner", column: 1, color: "#8b5cf6" },
  { id: "tools", label: "Tool Runner", column: 1, color: "#10b981" },
  { id: "merged", label: "Merged PRs", column: 2, color: "#10b981" },
  { id: "review", label: "Human Review", column: 2, color: "#f59e0b" },
]

const links: SankeyLink[] = [
  { source: "prompts", target: "planner", value: 680 },
  { source: "prompts", target: "tools", value: 240 },
  { source: "webhooks", target: "tools", value: 360 },
  { source: "planner", target: "merged", value: 490 },
  { source: "planner", target: "review", value: 190 },
  { source: "tools", target: "merged", value: 440 },
  { source: "tools", target: "review", value: 160 },
]

export default function FlowSankeyDemo() {
  return (
    <div className="w-full max-w-2xl">
      <FlowSankey
        title="Agent execution flow"
        subtitle="Requests routed from triggers through planners to outcomes"
        nodes={nodes}
        links={links}
      />
    </div>
  )
}
