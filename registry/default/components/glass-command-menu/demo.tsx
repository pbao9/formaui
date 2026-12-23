"use client"

import * as React from "react"
import { Bike, Coffee, Landmark, Search, Trees } from "lucide-react"

import { GlassCommandMenu, type GlassCommandGroup } from "./glass-command-menu"

const groups: GlassCommandGroup[] = [
  {
    heading: "Nearby",
    items: [
      { id: "kiln", label: "Kiln Coffee", description: "Open until 18:00", icon: <Coffee /> },
      {
        id: "botanic",
        label: "Botanic Garden",
        description: "12 minutes on foot",
        icon: <Trees />,
        keywords: ["park"],
      },
      {
        id: "museum",
        label: "Maritime Museum",
        description: "Free on Sundays",
        icon: <Landmark />,
      },
    ],
  },
  {
    heading: "Getting around",
    items: [{ id: "bike", label: "Bike share", description: "7 bikes at Pier 4", icon: <Bike /> }],
  },
]

export default function GlassCommandMenuDemo() {
  const [open, setOpen] = React.useState(false)
  const [place, setPlace] = React.useState<string>()

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="glass inline-flex h-12 w-full max-w-sm items-center gap-3 rounded-full px-5 text-sm"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">{place ?? "Search places"}</span>
        <kbd className="font-sans text-xs">⌘J</kbd>
      </button>
      <GlassCommandMenu
        open={open}
        onOpenChange={setOpen}
        hotkey="j"
        label="Search places"
        placeholder="Search places"
        groups={groups}
        onSelect={(item) => setPlace(item.label)}
      />
    </>
  )
}
