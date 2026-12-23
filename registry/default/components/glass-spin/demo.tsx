"use client"

import * as React from "react"

import { GlassSpin } from "./glass-spin"

export default function GlassSpinDemo() {
  const [spinning, setSpinning] = React.useState(true)

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5">
      <GlassSpin spinning={spinning} showLabel label="Updating forecast" className="w-full">
        <div className="glass rounded-3xl p-6">
          <p className="text-sm">Đà Lạt</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums">18°</p>
          <p className="mt-3 text-sm">Light rain until four, then clear.</p>
        </div>
      </GlassSpin>
      <button
        type="button"
        onClick={() => setSpinning(!spinning)}
        className="glass glass-soft h-10 rounded-full px-5 text-sm font-medium"
      >
        {spinning ? "Finish loading" : "Load again"}
      </button>
    </div>
  )
}
