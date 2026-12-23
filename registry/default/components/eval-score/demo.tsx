"use client"

import * as React from "react"

import { EvalScore, type EvalMetric } from "./eval-score"

const metrics: EvalMetric[] = [
  { id: "accuracy", label: "Task Accuracy", score: 94, threshold: 85 },
  { id: "latency", label: "Latency Budget", score: 88, threshold: 80 },
  { id: "safety", label: "Policy Compliance", score: 98, threshold: 95 },
  { id: "cost", label: "Token Efficiency", score: 76, threshold: 80 },
]

export default function EvalScoreDemo() {
  return (
    <div className="w-full max-w-xl">
      <EvalScore
        title="Agent release benchmark"
        subtitle="140 golden tasks across 4 dimensions"
        score={89}
        threshold={80}
        metrics={metrics}
      />
    </div>
  )
}
