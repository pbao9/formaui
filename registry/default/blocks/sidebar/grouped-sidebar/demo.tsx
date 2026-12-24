"use client"

import * as React from "react"

import { GroupedSidebar } from "./grouped-sidebar"

const workspaces = [
  { id: "meridian", name: "Meridian", logo: "tabler:ripple", logoClassName: "text-blue-700 dark:text-blue-400" },
  { id: "northwind", name: "Northlight", logo: "tabler:aperture", logoClassName: "text-emerald-700 dark:text-emerald-400" },
]

const sections = [
  {
    items: [
      { label: "Home", href: "#home", icon: "solar:home-2-linear", activeIcon: "solar:home-2-bold" },
      { label: "Agent", href: "#agent", icon: "solar:stars-minimalistic-linear", activeIcon: "solar:stars-minimalistic-bold" },
    ],
  },
  {
    label: "Review",
    items: [
      { label: "Goals", href: "#goals", icon: "solar:clipboard-list-linear" },
      { label: "Reports", href: "#reports", icon: "solar:pie-chart-2-linear" },
      { label: "User activity", href: "#user-activity", icon: "solar:pulse-linear" },
      { label: "Flow activity", href: "#flow-activity", icon: "solar:widget-5-linear" },
    ],
  },
  {
    label: "Onboarding",
    items: [
      { label: "Flows", href: "#flows", icon: "tabler:sitemap" },
      { label: "Checklists", href: "#checklists", icon: "solar:checklist-minimalistic-linear" },
      { label: "Product tours", href: "#tours", icon: "solar:map-linear" },
      { label: "Nudges", href: "#nudges", icon: "solar:map-point-wave-linear" },
      { label: "Message library", href: "#messages", icon: "solar:chat-round-line-linear" },
    ],
  },
  {
    label: "Audience",
    items: [
      { label: "Users", href: "#users", icon: "solar:users-group-rounded-linear" },
      { label: "Segments", href: "#segments", icon: "solar:pie-chart-linear" },
    ],
  },
]

const support = {
  label: "Support",
  items: [
    { label: "Help centre", href: "#help", icon: "solar:question-circle-linear" },
    { label: "Settings", href: "#settings", icon: "solar:settings-linear" },
  ],
}

export default function GroupedSidebarDemo() {
  const [workspaceId, setWorkspaceId] = React.useState("meridian")
  const [activeHref, setActiveHref] = React.useState("#goals")
  const [message, setMessage] = React.useState("Goals is open.")

  return (
    <div className="flex h-dvh w-full bg-background">
      <GroupedSidebar
        workspaces={workspaces}
        workspaceId={workspaceId}
        onWorkspaceChange={setWorkspaceId}
        sections={sections}
        support={support}
        activeHref={activeHref}
        onNavigate={(item, event) => {
          event.preventDefault()
          if (item.href) setActiveHref(item.href)
          setMessage(`${item.label} is open.`)
        }}
        plan={{
          name: "Lazuli team",
          badge: "Pro",
          icon: "tabler:leaf",
          iconClassName: "bg-linear-to-br from-emerald-800 to-lime-500 text-white",
          onSelect: () => setMessage("Plan details are open."),
        }}
      />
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
