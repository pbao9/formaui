"use client"

import * as React from "react"

import { GlassRate } from "./glass-rate"

const words = ["No rating yet", "Poor", "Fair", "Good", "Great", "Excellent"]

export default function GlassRateDemo() {
  const [rating, setRating] = React.useState(3.5)

  return (
    <div className="flex flex-col items-center gap-5">
      <GlassRate allowHalf size="lg" label="Stay" value={rating} onValueChange={setRating} />
      <p aria-live="polite" className="glass glass-soft rounded-full px-4 py-1.5 text-sm">
        {rating > 0 && `${rating} · `}
        {words[Math.ceil(rating)]}
      </p>
      <GlassRate readOnly size="sm" label="Average" value={4.3} />
    </div>
  )
}
