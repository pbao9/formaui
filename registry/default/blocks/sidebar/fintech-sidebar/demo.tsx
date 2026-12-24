"use client"

import * as React from "react"

import { FintechSidebar, type FintechSidebarProps } from "./fintech-sidebar"

const brand = {
  name: "Vaulta",
  detail: "Payments console",
  logo: "tabler:wallet",
  logoClassName: "bg-emerald-500 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Payments", href: "#payments", icon: "solar:card-transfer-linear", badge: "482" },
      { label: "Cards", href: "#cards", icon: "solar:card-linear" },
      { label: "Wallets", href: "#wallets", icon: "solar:wallet-linear" },
      { label: "Disputes", href: "#disputes", icon: "solar:shield-warning-linear", badge: 3 },
      { label: "Developers", href: "#developers", icon: "solar:code-linear" },
    ],
  },
]

const user = { name: "Priya Raman", email: "priya@vaulta.example", avatar: "/avatars/priyar.svg" }

export default function FintechSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: FintechSidebarProps = {
    brand,
    sections,
    balance: 248310.55,
    onSend: () => setMessage("New transfer is open."),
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
      <FintechSidebar {...sidebar} />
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
