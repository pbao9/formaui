"use client"

import * as React from "react"

import type { CustomerActivityItem } from "@/components/forma-ui/customer-activity-feed"
import { CrmDashboard, type CrmDashboardProps } from "./crm-dashboard"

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

const kpis = [
  { id: "won", label: "Closed this month", value: 128400, previous: 109200, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const, trend: [62, 70, 74, 81, 88, 97, 109, 128] },
  { id: "deals", label: "Open deals", value: 31, previous: 27, trend: [21, 22, 25, 24, 26, 27, 29, 31] },
  { id: "rate", label: "Win rate", value: 0.34, previous: 0.31, format: { style: "percent", maximumFractionDigits: 1 } as const },
  { id: "cycle", label: "Days to close", value: 38, previous: 44, goodWhen: "down" as const },
]

const dealStages = [
  { id: "qualified", label: "Qualified", probability: 20, daysInStage: 3 },
  { id: "proposal", label: "Proposal", probability: 50, daysInStage: 6 },
  { id: "negotiation", label: "Negotiation", probability: 75, daysInStage: 4 },
  { id: "verbal", label: "Verbal yes", probability: 90 },
  { id: "won", label: "Won", probability: 100 },
]

const deals = [
  { id: "1", name: "Fleet tracking", account: "Kestrel Freight", owner: "Ngozi Okafor", stage: "Negotiation", value: 64000, closeDate: "28 Dec" },
  { id: "2", name: "Store rollout", account: "Lumen Grocers", owner: "Jonas Weber", stage: "Proposal", value: 48500, closeDate: "12 Jan" },
  { id: "3", name: "Support renewal", account: "Harrow Clinics", owner: "Sara Lind", stage: "Verbal yes", value: 22000, closeDate: "30 Dec" },
  { id: "4", name: "Data migration", account: "Tidewater Bank", owner: "Minh Đức", stage: "Qualified", value: 37000, closeDate: "4 Feb" },
  { id: "5", name: "Training package", account: "Oakfield Schools", owner: "Priya Raman", stage: "Proposal", value: 15800, closeDate: "20 Jan" },
]

const firstNotes = [
  { id: "1", type: "call" as const, title: "Call with Kestrel Freight", body: "They want delivery split over two quarters.", author: "Ngozi Okafor", timestamp: "Today, 10:20", pinned: true },
  { id: "2", type: "email" as const, title: "Quote sent to Lumen Grocers", body: "Includes 40 stores and on-site setup.", author: "Jonas Weber", timestamp: "Yesterday, 15:05" },
]

export default function CrmDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Three deals are due to close this week.")
  const [stageId, setStageId] = React.useState("negotiation")
  const [notes, setNotes] = React.useState<CustomerActivityItem[]>(firstNotes)

  const sidebar: CrmDashboardProps["sidebar"] = {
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
    <CrmDashboard
      storageKey="crm-sidebar"
      sidebar={sidebar}
      title="Good morning, Ngozi"
      description={message}
      kpis={kpis}
      comparison="vs last month"
      deals={deals}
      pipeline={{
        dealName: "Fleet tracking",
        accountName: "Kestrel Freight",
        dealValue: "$64,000",
        closeDate: "28 Dec",
        stages: dealStages,
        activeStageId: stageId,
        onStageChange: setStageId,
      }}
      quota={{
        title: "Team quota",
        period: "Fourth quarter",
        quota: 420000,
        closedWon: 318000,
        weightedPipeline: 74000,
        reps: [
          { id: "1", name: "Ngozi Okafor", closed: 124000, quota: 140000 },
          { id: "2", name: "Jonas Weber", closed: 106000, quota: 140000 },
          { id: "3", name: "Sara Lind", closed: 88000, quota: 140000 },
        ],
      }}
      activity={{
        title: "Recent activity",
        items: notes,
        onAddNote: (body) =>
          setNotes([
            { id: `note-${notes.length}`, type: "note", title: "Note", body, author: "You", timestamp: "Just now" },
            ...notes,
          ]),
      }}
    />
  )
}
