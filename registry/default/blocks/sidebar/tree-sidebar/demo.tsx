"use client"

import * as React from "react"

import { TreeSidebar } from "./tree-sidebar"

const tile = "size-7 rounded-lg p-1.5 text-white bg-linear-to-b"

const sections = [
  {
    items: [
      { label: "Dashboard", href: "#dashboard", icon: "solar:home-smile-linear" },
      { label: "Analytics", href: "#analytics", icon: "solar:chart-square-linear" },
    ],
  },
  {
    label: "Transactions",
    collapsible: true,
    items: [
      {
        label: "All transactions",
        icon: "solar:card-transfer-linear",
        items: [
          { label: "Income", href: "#income", icon: "solar:inbox-linear", badge: 12 },
          { label: "Expenses", href: "#expenses", icon: "solar:inbox-out-linear", badge: 8 },
          { label: "Pending", href: "#pending", icon: "solar:clock-circle-linear", badge: 5 },
        ],
      },
      { label: "Recurring bills", href: "#bills", icon: "solar:calendar-linear" },
    ],
  },
  {
    label: "Accounts",
    collapsible: true,
    items: [
      { label: "Cards and bank", href: "#cards", icon: "solar:card-2-bold", iconClassName: `${tile} from-neutral-600 to-neutral-900`, dot: true },
      { label: "Savings", href: "#savings", icon: "solar:bookmark-bold", iconClassName: `${tile} from-blue-500 to-blue-700` },
      { label: "Investments", href: "#investments", icon: "solar:graph-up-bold", iconClassName: `${tile} from-orange-500 to-orange-700` },
      { label: "Loans", href: "#loans", icon: "solar:dollar-minimalistic-bold", iconClassName: `${tile} from-green-600 to-green-800` },
    ],
  },
  {
    label: "Goals",
    collapsible: true,
    items: [
      { label: "Savings goals", href: "#savings-goals", icon: "solar:flag-linear" },
      { label: "Budget limits", href: "#budget", icon: "solar:hourglass-linear" },
    ],
  },
]

const support = [
  { label: "Help centre", href: "#help", icon: "solar:question-circle-linear" },
  { label: "Settings", href: "#settings", icon: "solar:settings-linear" },
]

export default function TreeSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#income")
  const [message, setMessage] = React.useState("Income is open.")

  return (
    <div className="flex h-dvh w-full bg-background">
      <TreeSidebar
        brand={{ name: "Pennywise", logo: "tabler:aperture" }}
        sections={sections}
        support={support}
        activeHref={activeHref}
        onNavigate={(item, event) => {
          event.preventDefault()
          if (item.href) setActiveHref(item.href)
          setMessage(`${item.label} is open.`)
        }}
        user={{ name: "Minh Đức", email: "duc@pennywise.example", avatar: "/avatars/minhduc.svg" }}
        userActions={[{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }]}
      />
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
