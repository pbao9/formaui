"use client"

import * as React from "react"

import { CrmSidebar, type CrmSidebarProps } from "./crm-sidebar"

const brand = {
  name: "Relay",
  detail: "Sales workspace",
  logo: "tabler:topology-star-3",
  logoClassName: "bg-indigo-500 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Contacts", href: "#contacts", icon: "solar:user-rounded-linear", badge: "1,204" },
      { label: "Companies", href: "#companies", icon: "solar:case-minimalistic-linear", badge: 318 },
      { label: "Tasks", href: "#tasks", icon: "solar:checklist-minimalistic-linear", dot: true },
      { label: "Campaigns", href: "#campaigns", icon: "tabler:speakerphone" },
      { label: "Reports", href: "#reports", icon: "solar:chart-square-linear" },
    ],
  },
]

const stages = [
  { label: "Qualified", href: "#qualified", deals: 14, value: 96000, color: "#60a5fa" },
  { label: "Proposal", href: "#proposal", deals: 9, value: 148000, color: "#a78bfa" },
  { label: "Negotiation", href: "#negotiation", deals: 5, value: 172000, color: "#f472b6" },
  { label: "Verbal yes", href: "#verbal", deals: 3, value: 66000, color: "#34d399" },
]

const user = { name: "Ngozi Okafor", email: "ngozi@relay.example", avatar: "/avatars/nokafor.svg" }

export default function CrmSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: CrmSidebarProps = {
    brand,
    sections,
    stages,
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    onSearch: () => setMessage("Search is open."),
    activeHref,
    onNavigate: (item, event) => {
      event.preventDefault()
      if (item.href) setActiveHref(item.href)
      setMessage(`${item.label} is open.`)
    },
  }

  return (
    <div className="flex h-dvh w-full bg-background">
      <CrmSidebar {...sidebar} />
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
