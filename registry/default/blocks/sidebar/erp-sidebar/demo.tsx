"use client"

import * as React from "react"

import { ErpSidebar, type ErpSidebarProps } from "./erp-sidebar"

const brand = { name: "Ironwood", logo: "tabler:building-factory-2" }

const workspaces = [
  { id: "ironwood", name: "Ironwood GmbH", logo: "tabler:building-factory-2", logoClassName: "rounded-lg bg-amber-500 p-1.5 text-black" },
  { id: "asia", name: "Ironwood Asia", logo: "tabler:building-warehouse", logoClassName: "rounded-lg bg-cyan-600 p-1.5 text-white" },
]

const sections = [
  { items: [{ label: "Overview", href: "#overview", icon: "solar:widget-linear" }] },
  {
    label: "Operations",
    collapsible: true,
    items: [
      {
        label: "Sales",
        icon: "solar:cart-large-2-linear",
        items: [
          { label: "Orders", href: "#orders", badge: 42 },
          { label: "Quotations", href: "#quotations" },
          { label: "Customers", href: "#customers" },
        ],
      },
      { label: "Purchasing", href: "#purchasing", icon: "solar:bag-4-linear", badge: 6 },
      { label: "Inventory", href: "#inventory", icon: "solar:box-linear", dot: true },
      { label: "Production", href: "#production", icon: "tabler:building-factory-2" },
      { label: "Shipping", href: "#shipping", icon: "tabler:truck-delivery" },
    ],
  },
  {
    label: "Finance",
    collapsible: true,
    items: [
      { label: "General ledger", href: "#ledger", icon: "solar:notebook-linear" },
      { label: "Invoices", href: "#invoices", icon: "solar:bill-list-linear", badge: 11 },
      { label: "Budgets", href: "#budgets", icon: "solar:pie-chart-2-linear" },
    ],
  },
]

const user = { name: "Jonas Weber", email: "jonas@ironwood.example", avatar: "/avatars/jonasw.svg" }

export default function ErpSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")
  const [workspaceId, setWorkspaceId] = React.useState("ironwood")

  const sidebar: ErpSidebarProps = {
    brand,
    workspaces,
    sections,
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    workspaceId,
    onWorkspaceChange: setWorkspaceId,
    period: {
      title: "December close",
      icon: "solar:calendar-linear",
      barClassName: "bg-amber-500",
      value: 60,
      note: "9 of 15 tasks done",
      action: { label: "Open tasks", onSelect: () => setMessage("The closing tasks are open.") },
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
      <ErpSidebar {...sidebar} />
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
