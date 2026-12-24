"use client"

import * as React from "react"

import { HrisSidebar, type HrisSidebarProps } from "./hris-sidebar"

const brand = {
  name: "Rosterly",
  detail: "Employee records",
  logo: "tabler:id-badge-2",
  logoClassName: "bg-violet-700 text-white",
}

const tiles = [
  { label: "Overview", href: "#overview", icon: "solar:widget-bold-duotone", iconClassName: "text-violet-700 dark:text-violet-300" },
  { label: "Directory", href: "#directory", icon: "solar:users-group-rounded-bold-duotone", iconClassName: "text-blue-700 dark:text-blue-300" },
  { label: "Documents", href: "#documents", icon: "solar:folder-with-files-bold-duotone", iconClassName: "text-amber-700 dark:text-amber-300" },
  { label: "Benefits", href: "#benefits", icon: "solar:heart-bold-duotone", iconClassName: "text-rose-700 dark:text-rose-300" },
]

const sections = [
  {
    label: "Administration",
    items: [
      { label: "Org chart", href: "#org", icon: "tabler:sitemap" },
      { label: "Compensation", href: "#compensation", icon: "solar:wallet-money-linear" },
      { label: "Compliance", href: "#compliance", icon: "solar:shield-check-linear", badge: 4 },
      { label: "Change log", href: "#changes", icon: "solar:history-linear" },
    ],
  },
]

const departments = [
  { name: "Engineering", href: "#engineering", headcount: 128, color: "#2563eb" },
  { name: "Customer care", href: "#care", headcount: 74, color: "#0f766e" },
  { name: "Sales", href: "#sales", headcount: 52, color: "#c2410c" },
  { name: "Finance", href: "#finance", headcount: 21, color: "#7e22ce" },
]

const user = { name: "Bảo Châu", email: "chau@rosterly.example", avatar: "/avatars/baochau.svg" }

export default function HrisSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: HrisSidebarProps = {
    brand,
    tiles,
    sections,
    departments,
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
      <HrisSidebar {...sidebar} />
      <div className="hidden min-w-0 flex-1 p-5 sm:block">
        <div className="flex h-full rounded-lg bg-[url(/scenes/peaks.svg)] bg-cover bg-center">
          <p role="status" className="m-auto rounded-xl bg-card px-5 py-3 font-medium">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
