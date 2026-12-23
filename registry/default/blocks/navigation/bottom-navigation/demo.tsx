"use client"

import * as React from "react"
import { Anchor, CalendarRange, CloudSun, Home, Receipt, Settings } from "lucide-react"

import { BottomNavigation, type BottomNavigationProps } from "./bottom-navigation"

const items = [
  { label: "Today", href: "#today", icon: <Home /> },
  { label: "Bookings", href: "#bookings", icon: <CalendarRange />, badge: 3 },
  { label: "Berths", href: "#berths", icon: <Anchor /> },
  { label: "Weather", href: "#weather", icon: <CloudSun /> },
  { label: "Invoices", href: "#invoices", icon: <Receipt />, badge: 1 },
  { label: "Settings", href: "#settings", icon: <Settings /> },
]

const variants = ["bar", "floating", "glass"] as const

const arrivals = [
  { boat: "Aurora", time: "09:40", berth: "N12" },
  { boat: "Kittiwake", time: "11:15", berth: "N14" },
  { boat: "Old Salt", time: "13:00", berth: "S03" },
  { boat: "Petrel", time: "14:30", berth: "S08" },
  { boat: "Solveig", time: "16:10", berth: "S11" },
]

export default function BottomNavigationDemo() {
  const [activeHref, setActiveHref] = React.useState("#today")
  const [variant, setVariant] = React.useState<BottomNavigationProps["variant"]>("glass")
  const active = items.find((item) => item.href === activeHref)

  return (
    <div className="min-h-dvh w-full self-stretch bg-background pb-28">
      <div className="aspect-[5/2] max-h-72 w-full bg-[url(/scenes/harbor.svg)] bg-cover bg-center" />
      <div className="mx-auto max-w-lg px-5 pt-6">
        <h1 className="text-2xl font-semibold tracking-tight">{active?.label}</h1>
        <fieldset className="mt-4 flex gap-1 rounded-xl bg-muted p-1 text-sm">
          <legend className="sr-only">Navigation variant</legend>
          {variants.map((name) => (
            <label
              key={name}
              className="flex-1 cursor-pointer rounded-lg px-3 py-2 text-center capitalize has-checked:bg-card has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="variant"
                className="sr-only"
                checked={variant === name}
                onChange={() => setVariant(name)}
              />
              {name}
            </label>
          ))}
        </fieldset>
        <h2 className="mt-8 font-semibold">Arriving boats</h2>
        <ul className="mt-2 divide-y border-y">
          {arrivals.map(({ boat, time, berth }) => (
            <li key={boat} className="flex gap-4 py-4 tabular-nums">
              <span className="w-14 text-muted-foreground">{time}</span>
              <span className="flex-1 font-medium">{boat}</span>
              {berth}
            </li>
          ))}
        </ul>
      </div>
      <BottomNavigation
        items={items}
        activeHref={activeHref}
        variant={variant}
        onNavigate={(item, event) => {
          event.preventDefault()
          setActiveHref(item.href)
        }}
      />
    </div>
  )
}
