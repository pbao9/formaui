"use client"

import * as React from "react"

import { GlassAnchor } from "./glass-anchor"

const sections = [
  { id: "arrive", label: "Arriving", text: "Trains leave the airport every twelve minutes." },
  { id: "stay", label: "Where to stay", text: "The old town is quiet after ten." },
  { id: "eat", label: "Eating", text: "Lunch is the main meal and the best value." },
  { id: "walk", label: "Walks", text: "Follow the river east until the second bridge." },
]

export default function GlassAnchorDemo() {
  const container = React.useRef<HTMLDivElement>(null)

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 sm:flex-row">
      <GlassAnchor links={sections} containerRef={container} className="shrink-0" />
      <div
        ref={container}
        role="region"
        aria-label="Guide"
        tabIndex={0}
        className="glass h-72 w-full overflow-y-auto rounded-3xl px-6"
      >
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="min-h-56 pt-6">
            <h3 className="text-lg font-semibold">{section.label}</h3>
            <p className="mt-2 text-sm leading-6">{section.text}</p>
          </section>
        ))}
      </div>
    </div>
  )
}
