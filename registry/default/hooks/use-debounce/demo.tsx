"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { useDebounce } from "./use-debounce"

const cities = [
  "Amsterdam",
  "Barcelona",
  "Copenhagen",
  "Kyoto",
  "Lisbon",
  "Montreal",
  "Seoul",
  "Zurich",
]

export default function UseDebounceDemo() {
  const [query, setQuery] = React.useState("")
  const debouncedQuery = useDebounce(query, 400)
  const isPending = query !== debouncedQuery

  const results = React.useMemo(() => {
    const normalized = debouncedQuery.trim().toLowerCase()
    if (!normalized) return cities
    return cities.filter((city) => city.toLowerCase().includes(normalized))
  }, [debouncedQuery])

  return (
    <div className="w-full max-w-md space-y-4 rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search cities..."
          aria-label="Search cities"
        />
        {query ? (
          <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
            Clear
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/50 p-3 text-xs">
        <div>
          <span className="text-muted-foreground">Live value</span>
          <p className="truncate font-mono text-foreground">{query || "—"}</p>
        </div>
        <div>
          <span className="text-muted-foreground">
            Debounced ({isPending ? "waiting…" : "synced"})
          </span>
          <p className="truncate font-mono text-foreground">
            {debouncedQuery || "—"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {results.length > 0 ? (
          results.map((city) => (
            <span
              key={city}
              className="rounded-md border bg-background px-2.5 py-1 text-xs"
            >
              {city}
            </span>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">No matching cities.</span>
        )}
      </div>
    </div>
  )
}
