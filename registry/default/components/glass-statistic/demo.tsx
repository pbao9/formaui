"use client"

import * as React from "react"

import { GlassStatistic } from "./glass-statistic"

const periods = [
  { label: "This week", revenue: 18420, orders: 312, refunds: 1.8, changes: [12.4, 6.1, -0.4] },
  { label: "Last week", revenue: 16388, orders: 294, refunds: 2.2, changes: [-3.2, 1.7, 0.6] },
]

export default function GlassStatisticDemo() {
  const [index, setIndex] = React.useState(0)
  const period = periods[index]

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <GlassStatistic
          label="Revenue"
          prefix="$"
          value={period.revenue}
          change={period.changes[0]}
        />
        <GlassStatistic label="Orders" value={period.orders} change={period.changes[1]} />
        <GlassStatistic
          label="Refund rate"
          suffix="%"
          value={period.refunds}
          format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
          change={period.changes[2]}
          invertChange
        />
      </div>
      <button
        type="button"
        onClick={() => setIndex(1 - index)}
        className="glass glass-soft mx-auto block h-10 rounded-full px-5 text-sm font-medium"
      >
        Show {periods[1 - index].label.toLowerCase()}
      </button>
    </div>
  )
}
