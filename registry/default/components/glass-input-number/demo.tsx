"use client"

import { GlassInputNumber } from "./glass-input-number"

export default function GlassInputNumberDemo() {
  return (
    <div className="glass grid w-full max-w-xs gap-4 rounded-3xl p-6 text-sm">
      <label className="space-y-1.5">
        <span className="font-medium">Guests</span>
        <GlassInputNumber defaultValue={2} min={1} max={8} />
      </label>
      <label className="space-y-1.5">
        <span className="font-medium">Nightly budget</span>
        <GlassInputNumber defaultValue={120} min={0} step={5} precision={2} prefix="$" />
      </label>
      <label className="space-y-1.5">
        <span className="font-medium">Deposit</span>
        <GlassInputNumber defaultValue={12.5} min={0} max={100} step={0.5} suffix="%" />
      </label>
    </div>
  )
}
