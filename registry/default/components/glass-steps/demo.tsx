"use client"

import * as React from "react"

import { GlassSteps } from "./glass-steps"

const steps = [
  { title: "Cart", description: "3 items" },
  { title: "Delivery", description: "Tuesday morning" },
  { title: "Payment", description: "Card ending 4242" },
  { title: "Review", description: "Place the order" },
]

export default function GlassStepsDemo() {
  const [current, setCurrent] = React.useState(1)

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-5">
      <GlassSteps steps={steps} current={current} onStepClick={setCurrent} />
      <div className="flex gap-2 text-sm font-medium">
        <button
          type="button"
          disabled={current === 0}
          onClick={() => setCurrent(current - 1)}
          className="glass glass-soft h-10 rounded-full px-5 disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          disabled={current === steps.length}
          onClick={() => setCurrent(current + 1)}
          className="glass glass-soft h-10 rounded-full px-5 disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
