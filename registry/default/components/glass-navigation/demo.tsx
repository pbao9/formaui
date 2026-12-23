"use client"

import * as React from "react"

import { GlassNavigation } from "./glass-navigation"

const items = [
  { label: "Rooms", href: "#rooms" },
  { label: "Restaurant", href: "#restaurant" },
  { label: "Sauna", href: "#sauna" },
  { label: "Getting here", href: "#getting-here" },
]

export default function GlassNavigationDemo() {
  const [active, setActive] = React.useState("#rooms")

  return (
    <GlassNavigation
      aria-label="Hotel"
      className="max-w-2xl self-start"
      brand={<span className="font-semibold">Hotel Vela</span>}
      items={items}
      activeHref={active}
      onNavigate={(item, event) => {
        event.preventDefault()
        setActive(item.href)
      }}
      actions={
        <button
          type="button"
          className="h-10 rounded-full bg-foreground px-4 text-sm font-medium text-background"
        >
          Book
        </button>
      }
    />
  )
}
