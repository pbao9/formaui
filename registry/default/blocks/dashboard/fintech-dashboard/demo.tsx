"use client"

import * as React from "react"

import { FintechDashboard, type FintechDashboardProps } from "./fintech-dashboard"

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

const kpis = [
  { id: "volume", label: "Processed today", value: 184200, previous: 162900, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const, trend: [120, 131, 128, 144, 150, 163, 172, 184] },
  { id: "success", label: "Success rate", value: 0.982, previous: 0.976, format: { style: "percent", maximumFractionDigits: 1 } as const },
  { id: "payments", label: "Payments", value: 482, previous: 441, trend: [360, 372, 401, 398, 420, 441, 460, 482] },
  { id: "disputes", label: "Open disputes", value: 3, previous: 5, goodWhen: "down" as const },
]

const data = {
  volume: {
    title: "Payment volume",
    value: "$1.12M",
    delta: 8.4,
    deltaLabel: "vs last week",
    data: [
      { label: "Mon", value: 142000 },
      { label: "Tue", value: 158000 },
      { label: "Wed", value: 151000 },
      { label: "Thu", value: 176000 },
      { label: "Fri", value: 201000 },
      { label: "Sat", value: 108000 },
      { label: "Sun", value: 184200 },
    ],
  },
  flagged: [
    { id: "PAY-9041", merchant: "Northwind Travel", reason: "Unusual country", amount: 4280, risk: "high" as const },
    { id: "PAY-9038", merchant: "Pixel Arcade", reason: "Five tries in a minute", amount: 189.9, risk: "medium" as const },
    { id: "PAY-9022", merchant: "Lumen Grocers", reason: "New device", amount: 642.15, risk: "low" as const },
  ],
  ledger: {
    title: "Recent transactions",
    transactions: [
      { id: "1", description: "Payout to bank", counterparty: "Tidewater Bank", type: "debit" as const, status: "settled" as const, amount: 42000, timestamp: "Today, 09:12" },
      { id: "2", description: "Card sales", counterparty: "Lumen Grocers", type: "credit" as const, status: "settled" as const, amount: 18640.5, timestamp: "Today, 08:00" },
      { id: "3", description: "Invoice payment", counterparty: "Harrow Clinics", type: "credit" as const, status: "pending" as const, amount: 7200, timestamp: "Yesterday, 17:45" },
      { id: "4", description: "Refund", counterparty: "Pixel Arcade", type: "debit" as const, status: "failed" as const, amount: 189.9, timestamp: "Yesterday, 11:20" },
    ],
  },
  cards: {
    title: "Company cards",
    methods: [
      { id: "1", type: "card" as const, brand: "visa" as const, label: "Operations", last4: "4242", expiry: "08/29", status: "active" as const, isDefault: true },
      { id: "2", type: "card" as const, brand: "mastercard" as const, label: "Marketing", last4: "5521", expiry: "01/27", status: "expiring" as const },
      { id: "3", type: "bank" as const, brand: "ach" as const, label: "Payout account", last4: "0913" },
    ],
  },
  spending: {
    title: "Spend by category",
    totalLabel: "This month",
    data: [
      { id: "software", label: "Software", value: 18400 },
      { id: "travel", label: "Travel", value: 9200 },
      { id: "ads", label: "Advertising", value: 14100 },
      { id: "office", label: "Office", value: 4300 },
    ],
  },
}

export default function FintechDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Three payments are waiting for review.")

  const sidebar: FintechDashboardProps["sidebar"] = {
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
    <FintechDashboard
      storageKey="fintech-sidebar"
      sidebar={sidebar}
      title="Good morning, Priya"
      description={message}
      kpis={kpis}
      comparison="vs last week"
      {...data}
    />
  )
}
