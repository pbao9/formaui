"use client"

import * as React from "react"

import { FinanceSidebar, type FinanceSidebarProps } from "./finance-sidebar"

const brand = {
  name: "Ledgerly",
  detail: "Accounting",
  logo: "tabler:chart-pie",
  logoClassName: "bg-amber-500 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Cash flow", href: "#cash-flow", icon: "solar:graph-up-linear" },
      { label: "Invoices", href: "#invoices", icon: "solar:bill-list-linear", badge: 12 },
      { label: "Expenses", href: "#expenses", icon: "solar:wallet-money-linear" },
      { label: "Budgets", href: "#budgets", icon: "solar:pie-chart-2-linear" },
      { label: "Reports", href: "#reports", icon: "solar:chart-square-linear" },
    ],
  },
]

const user = { name: "Sara Lind", email: "sara@ledgerly.example", avatar: "/avatars/saralind.svg" }

export default function FinanceSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: FinanceSidebarProps = {
    brand,
    sections,
    runway: { months: 14, target: 18 },
    onNewInvoice: () => setMessage("A new invoice is open."),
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
      <FinanceSidebar {...sidebar} />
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
