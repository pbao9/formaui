"use client"

import * as React from "react"

import { HrmSidebar, type HrmSidebarProps } from "./hrm-sidebar"

const brand = {
  name: "Daybreak",
  detail: "People operations",
  logo: "solar:sun-2-bold",
  logoClassName: "bg-orange-600 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "People", href: "#people", icon: "solar:users-group-rounded-linear", badge: 86 },
      { label: "Schedule", href: "#schedule", icon: "solar:calendar-linear" },
      { label: "Leave", href: "#leave", icon: "solar:suitcase-linear", badge: 2 },
      { label: "Attendance", href: "#attendance", icon: "solar:clock-circle-linear" },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Hiring", href: "#hiring", icon: "solar:user-plus-rounded-linear", badge: 7 },
      { label: "Reviews", href: "#reviews", icon: "solar:star-linear" },
      { label: "Payroll", href: "#payroll", icon: "solar:wallet-money-linear" },
    ],
  },
]

const away = [
  { name: "Jonas Weber", src: "/avatars/jonasw.svg" },
  { name: "Priya Raman", src: "/avatars/priyar.svg" },
  { name: "Minh Đức", src: "/avatars/minhduc.svg" },
]

const user = { name: "Sara Lind", email: "sara@daybreak.example", avatar: "/avatars/saralind.svg" }

export default function HrmSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")
  const [clockedIn, setClockedIn] = React.useState(true)

  const sidebar: HrmSidebarProps = {
    brand,
    sections,
    away,
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    shift: {
      label: "09:00 to 17:30",
      clockedIn,
      onToggle: () => setClockedIn(!clockedIn),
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
      <HrmSidebar {...sidebar} />
      <div className="hidden min-w-0 flex-1 p-5 sm:block">
        <div className="flex h-full rounded-lg bg-[url(/scenes/dunes.svg)] bg-cover bg-center">
          <p role="status" className="m-auto rounded-xl bg-card px-5 py-3 font-medium">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
