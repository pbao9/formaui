"use client"

import * as React from "react"

import { GlassCheckableTag, GlassTag } from "./glass-tag"

const genres = ["Jazz", "Ambient", "Folk", "Techno"]

export default function GlassTagDemo() {
  const [cities, setCities] = React.useState(["Hanoi", "Lisbon", "Oslo"])
  const [chosen, setChosen] = React.useState(["Jazz"])

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap justify-center gap-2">
        <GlassTag tone="success">Live</GlassTag>
        <GlassTag tone="warning">Delayed</GlassTag>
        <GlassTag tone="danger">Sold out</GlassTag>
      </div>
      <div role="group" aria-label="Genres" className="flex flex-wrap justify-center gap-2">
        {genres.map((genre) => (
          <GlassCheckableTag
            key={genre}
            checked={chosen.includes(genre)}
            onCheckedChange={(checked) =>
              setChosen(checked ? [...chosen, genre] : chosen.filter((entry) => entry !== genre))
            }
          >
            {genre}
          </GlassCheckableTag>
        ))}
      </div>
      <div className="flex min-h-8 flex-wrap justify-center gap-2">
        {cities.map((city) => (
          <GlassTag key={city} onRemove={() => setCities(cities.filter((entry) => entry !== city))}>
            {city}
          </GlassTag>
        ))}
      </div>
    </div>
  )
}
