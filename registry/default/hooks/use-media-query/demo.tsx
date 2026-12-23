"use client"

import * as React from "react"

import { Input } from "@/components/ui/input"

import { useMediaQuery } from "./use-media-query"

const presets = [
  "(min-width: 768px)",
  "(min-width: 1024px)",
  "(prefers-color-scheme: dark)",
  "(prefers-reduced-motion: reduce)",
]

function QueryRow({ query }: { query: string }) {
  const matches = useMediaQuery(query)

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2 text-xs">
      <span className="truncate font-mono text-foreground">{query}</span>
      <span
        className={
          matches
            ? "shrink-0 rounded-full bg-primary/15 px-2 py-0.5 font-medium text-primary"
            : "shrink-0 rounded-full bg-muted px-2 py-0.5 text-muted-foreground"
        }
      >
        {matches ? "matches" : "no match"}
      </span>
    </div>
  )
}

export default function UseMediaQueryDemo() {
  const [customQuery, setCustomQuery] = React.useState("(min-width: 640px)")

  return (
    <div className="w-full max-w-md space-y-3 rounded-xl border bg-card p-4">
      <div className="space-y-2">
        {presets.map((query) => (
          <QueryRow key={query} query={query} />
        ))}
      </div>

      <div className="space-y-2 border-t pt-3">
        <Input
          value={customQuery}
          onChange={(event) => setCustomQuery(event.target.value)}
          placeholder="Try a custom media query..."
          aria-label="Custom media query"
        />
        <QueryRow query={customQuery || "(min-width: 0px)"} />
      </div>
    </div>
  )
}
