"use client"

import * as React from "react"

import { LogSidebar, type LogSidebarProps } from "./log-sidebar"

const brand = {
  name: "Tracewell",
  detail: "Observability",
  logo: "tabler:terminal-2",
  logoClassName: "bg-violet-500 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Logs", href: "#logs", icon: "solar:document-text-linear" },
      { label: "Traces", href: "#traces", icon: "solar:routing-2-linear" },
      { label: "Metrics", href: "#metrics", icon: "solar:chart-2-linear" },
      { label: "Alerts", href: "#alerts", icon: "solar:bell-linear", badge: 4 },
      { label: "Settings", href: "#settings", icon: "solar:settings-linear" },
    ],
  },
]

const user = { name: "Jonas Weber", email: "jonas@tracewell.example", avatar: "/avatars/jonasw.svg" }

export default function LogSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: LogSidebarProps = {
    brand,
    sections,
    services: [
      { label: "api-gateway", href: "#api", status: "healthy" },
      { label: "billing-worker", href: "#billing", status: "degraded" },
      { label: "auth", href: "#auth", status: "healthy" },
      { label: "search-indexer", href: "#search", status: "down" },
    ],
    onSearch: () => setMessage("Search is open."),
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
      <LogSidebar {...sidebar} />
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
