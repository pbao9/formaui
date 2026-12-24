"use client"

import * as React from "react"

import { TrackingSidebar, type TrackingSidebarProps } from "./tracking-sidebar"

const brand = {
  name: "Waybill",
  detail: "Logistics",
  logo: "tabler:truck-delivery",
  logoClassName: "bg-sky-500 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Shipments", href: "#shipments", icon: "solar:box-linear", badge: "1,286" },
      { label: "Live map", href: "#live-map", icon: "solar:map-point-linear" },
      { label: "Drivers", href: "#drivers", icon: "solar:user-rounded-linear", dot: true },
      { label: "Warehouses", href: "#warehouses", icon: "solar:buildings-2-linear" },
      { label: "Returns", href: "#returns", icon: "solar:restart-linear", badge: 18 },
    ],
  },
]

const user = { name: "Minh Đức", email: "duc@waybill.example", avatar: "/avatars/minhduc.svg" }

export default function TrackingSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: TrackingSidebarProps = {
    brand,
    sections,
    fleet: [
      { label: "On route", count: 42, color: "#2a78d6" },
      { label: "Loading", count: 11, color: "#eda100" },
      { label: "Idle", count: 6, color: "#94a3b8" },
    ],
    onTrack: () => setMessage("Parcel search is open."),
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    activeHref,
    onNavigate: (item, event) => {
      event.preventDefault()
      if (item.href) setActiveHref(item.href)
      setMessage(`${item.label} is open.`)
    },
  }

  return (
    <div className="flex h-dvh w-full bg-background">
      <TrackingSidebar {...sidebar} />
      <div className="hidden min-w-0 flex-1 p-5 sm:block">
        <div className="flex h-full rounded-lg bg-[url(/scenes/harbor.svg)] bg-cover bg-center">
          <p role="status" className="m-auto rounded-xl bg-card px-5 py-3 font-medium">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
