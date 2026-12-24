"use client"

import * as React from "react"

import { HmisSidebar, type HmisSidebarProps } from "./hmis-sidebar"

const brand = {
  name: "St. Alban’s",
  detail: "Hospital operations",
  logo: "solar:health-bold",
  logoClassName: "bg-teal-700 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Patients", href: "#patients", icon: "solar:users-group-rounded-linear", badge: 214 },
      { label: "Appointments", href: "#appointments", icon: "solar:calendar-linear", badge: 38 },
      { label: "Laboratory", href: "#laboratory", icon: "solar:test-tube-linear", dot: true },
      { label: "Pharmacy", href: "#pharmacy", icon: "solar:pill-linear" },
      { label: "Theatres", href: "#theatres", icon: "solar:stethoscope-linear" },
      { label: "Billing", href: "#billing", icon: "solar:bill-list-linear" },
    ],
  },
]

const wards = [
  { name: "Intensive care", href: "#icu", occupied: 11, beds: 12 },
  { name: "Cardiology", href: "#cardiology", occupied: 19, beds: 24 },
  { name: "Maternity", href: "#maternity", occupied: 9, beds: 18 },
  { name: "Paediatrics", href: "#paediatrics", occupied: 13, beds: 20 },
]

const user = { name: "Dr. Priya Raman", email: "priya@stalbans.example", avatar: "/avatars/priyar.svg" }

export default function HmisSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: HmisSidebarProps = {
    brand,
    sections,
    wards,
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    emergency: {
      label: "Emergency admission",
      onSelect: () => setMessage("The emergency admission form is open."),
    },
    activeHref,
    onNavigate: (item, event) => {
      event.preventDefault()
      if (item.href) setActiveHref(item.href)
      setMessage(`${item.label} is open.`)
    },
  }

  return (
    <div className="flex h-dvh w-full bg-background">
      <HmisSidebar {...sidebar} />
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
