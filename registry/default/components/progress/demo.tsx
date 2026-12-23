"use client"

import * as React from "react"

import { Progress } from "./progress"

const steps = ["Address", "Delivery", "Payment", "Review"]

export default function ProgressDemo() {
  const [done, setDone] = React.useState(1)

  return (
    <div className="w-full max-w-sm space-y-8">
      <div className="space-y-4">
        <Progress label="Checkout" value={done} max={steps.length} />
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            {done < steps.length ? `Next: ${steps[done]}` : "Order placed"}
          </span>
          <button
            type="button"
            className="font-medium underline underline-offset-4"
            onClick={() => setDone(done < steps.length ? done + 1 : 0)}
          >
            {done < steps.length ? "Complete step" : "Start again"}
          </button>
        </div>
      </div>
      <Progress label="Looking for seats" />
    </div>
  )
}
