"use client"

import * as React from "react"
import { Anchor, CalendarDays, CreditCard, LifeBuoy, Map, Sailboat, Settings } from "lucide-react"

import { CollapsibleSidebar, type SidebarSection } from "./collapsible-sidebar"

const sections: SidebarSection[] = [
  {
    items: [
      { label: "Harbour map", href: "#map", icon: <Map /> },
      { label: "Arrivals", href: "#arrivals", icon: <Sailboat />, badge: 6 },
      { label: "Bookings", href: "#bookings", icon: <CalendarDays /> },
    ],
  },
  {
    title: "Manage",
    items: [
      {
        label: "Berths",
        icon: <Anchor />,
        items: [
          { label: "All berths", href: "#berths" },
          {
            label: "Piers",
            items: [
              { label: "North pier", href: "#north", badge: 2 },
              { label: "Guest pier", href: "#guest" },
              { label: "Fuel dock", href: "#fuel" },
            ],
          },
          { label: "Rates", href: "#rates" },
        ],
      },
      { label: "Payments", href: "#payments", icon: <CreditCard /> },
      { label: "Settings", href: "#settings", icon: <Settings /> },
      { label: "Help", href: "#help", icon: <LifeBuoy /> },
    ],
  },
]

const flatten = (items: SidebarSection["items"]): SidebarSection["items"] =>
  items.flatMap((item) => [item, ...flatten(item.items ?? [])])

const pages = flatten(sections.flatMap((section) => section.items))

export default function CollapsibleSidebarDemo() {
  const [active, setActive] = React.useState("#north")

  return (
    <div className="flex h-dvh">
      <CollapsibleSidebar
        sections={sections}
        activeHref={active}
        onNavigate={(href, event) => {
          event.preventDefault()
          setActive(href)
        }}
        header={
          <div className="flex h-10 items-center gap-3 px-1.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Anchor className="size-4" aria-hidden />
            </span>
            <span className="truncate font-display font-semibold group-data-collapsed/sidebar:hidden">
              Tidemark
            </span>
          </div>
        }
      />
      <div className="min-w-0 flex-1 p-2 sm:p-5">
        <div className="h-full overflow-y-auto rounded-lg border bg-card p-4 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">
            {pages.find((page) => page.href === active)?.label}
          </h1>
          <p className="mt-2 max-w-[48ch] text-muted-foreground">
            Collapse the sidebar to leave only icons. Opening a group from there brings the labels
            back.
          </p>
        </div>
      </div>
    </div>
  )
}
