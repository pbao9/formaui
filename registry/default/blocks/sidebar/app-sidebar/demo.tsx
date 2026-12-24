"use client"

import * as React from "react"
import { cn } from "cn"
import { Anchor, CalendarRange, LayoutDashboard, Receipt, Sailboat, Settings, Users } from "lucide-react"

import { AppSidebar, type AppSidebarProps } from "./app-sidebar"

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: <LayoutDashboard /> },
      { label: "Bookings", href: "#bookings", icon: <CalendarRange />, badge: 12 },
      {
        label: "Berths",
        icon: <Anchor />,
        items: [
          { label: "Harbour map", href: "#map" },
          {
            label: "Pontoons",
            items: [
              { label: "North pontoon", href: "#north" },
              { label: "South pontoon", href: "#south" },
            ],
          },
          { label: "Maintenance", href: "#maintenance", badge: 3 },
        ],
      },
      { label: "Boats", href: "#boats", icon: <Sailboat /> },
    ],
  },
  {
    label: "Office",
    items: [
      { label: "Invoices", href: "#invoices", icon: <Receipt /> },
      { label: "Crew", href: "#crew", icon: <Users /> },
      { label: "Settings", href: "#settings", icon: <Settings /> },
    ],
  },
]

const scene = "bg-[url(/scenes/harbor.svg)] bg-cover bg-center"

const variants = ["solid", "floating", "glass", "plain"] as const

export default function AppSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#north")
  const [variant, setVariant] = React.useState<AppSidebarProps["variant"]>("solid")
  const detached = variant === "floating" || variant === "glass"

  return (
    <div className={cn("flex h-dvh w-full bg-background", detached && scene)}>
      <div className={cn(detached && "p-3")}>
        <AppSidebar
          sections={sections}
          activeHref={activeHref}
          variant={variant}
          onNavigate={(item, event) => {
            event.preventDefault()
            if (item.href) setActiveHref(item.href)
          }}
          header={
            <div className="flex h-11 items-center gap-3 px-3 font-semibold">
              <Sailboat className="size-5 shrink-0 text-primary" aria-hidden />
              <span className="truncate group-data-collapsed/sidebar:hidden">Halyard</span>
            </div>
          }
        />
      </div>
      <div className="min-w-0 flex-1 p-2 sm:p-5">
        <div className={cn("flex h-full rounded-lg", !detached && scene)}>
          <fieldset className="m-auto flex flex-col gap-1 rounded-2xl border bg-card p-3 text-sm sm:flex-row">
            <legend className="sr-only">Sidebar variant</legend>
            {variants.map((name) => (
              <label
                key={name}
                className="cursor-pointer rounded-lg px-3 py-2 capitalize has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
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
        </div>
      </div>
    </div>
  )
}
