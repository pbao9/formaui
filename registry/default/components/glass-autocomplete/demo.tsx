"use client"

import { MapPin } from "lucide-react"

import { GlassAutocomplete } from "./glass-autocomplete"

const stations = [
  { value: "Đà Nẵng", description: "Central coast" },
  { value: "Đồng Hới", description: "North central" },
  { value: "Hà Nội", description: "Red River" },
  { value: "Hải Phòng", description: "Red River" },
  { value: "Huế", description: "Central coast" },
  { value: "Nha Trang", description: "South coast" },
  { value: "Ninh Bình", description: "Red River" },
  { value: "Quy Nhơn", description: "South coast" },
  { value: "Sài Gòn", description: "Southeast" },
]

export default function GlassAutocompleteDemo() {
  return (
    <div className="glass w-full max-w-xs space-y-1.5 rounded-3xl p-6">
      <label htmlFor="station" className="text-sm font-medium">
        Arrival station
      </label>
      <GlassAutocomplete
        id="station"
        options={stations}
        prefix={<MapPin aria-hidden />}
        placeholder="Type a city, such as Huế"
        aria-describedby="station-hint"
      />
      <p id="station-hint" className="text-xs text-foreground/75">
        Accents are optional, and any other place is fine too.
      </p>
    </div>
  )
}
