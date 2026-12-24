"use client"

import * as React from "react"

import type { ApprovalStep } from "@/components/forma-ui/approval-flow"
import { ErpDashboard, type ErpDashboardProps } from "./erp-dashboard"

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

const kpis = [
  { id: "revenue", label: "Revenue", value: 842600, previous: 791300, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const, trend: [702, 715, 741, 738, 760, 791, 812, 843] },
  { id: "orders", label: "Open orders", value: 42, previous: 39 },
  { id: "ontime", label: "Delivered on time", value: 0.963, previous: 0.948, format: { style: "percent", maximumFractionDigits: 1 } as const },
  { id: "overdue", label: "Overdue invoices", value: 18400, previous: 26900, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const, goodWhen: "down" as const },
]

const orders = [
  { id: "SO-2041", customer: "Kestrel Freight", warehouse: "Hamburg", total: 18420.5, status: "processing" as const },
  { id: "SO-2040", customer: "Oakfield Schools", warehouse: "Hamburg", total: 4310, status: "shipped" as const },
  { id: "SO-2038", customer: "Lumen Grocers", warehouse: "Đà Nẵng", total: 27995.9, status: "delayed" as const },
  { id: "SO-2035", customer: "Harrow Clinics", warehouse: "Leipzig", total: 9640, status: "shipped" as const },
  { id: "SO-2033", customer: "Tidewater Bank", warehouse: "Leipzig", total: 12075.25, status: "processing" as const },
]

const firstSteps: ApprovalStep[] = [
  { id: "1", role: "Department manager", approver: "Ngozi Okafor", status: "approved", timestamp: "Today, 09:15", comment: "Matches the maintenance plan." },
  { id: "2", role: "Finance", approver: "Jonas Weber", status: "pending", slaHours: 4 },
]

export default function ErpDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("One order is delayed and one purchase needs approval.")
  const [workspaceId, setWorkspaceId] = React.useState("ironwood")
  const [steps, setSteps] = React.useState(firstSteps)
  const [incoming, setIncoming] = React.useState(200)

  const decide = (status: ApprovalStep["status"]) => (stepId: string, comment: string) =>
    setSteps(
      steps.map((step) =>
        step.id === stepId ? { ...step, status, comment: comment || undefined, timestamp: "Just now" } : step
      )
    )

  const sidebar: ErpDashboardProps["sidebar"] = {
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
    <ErpDashboard
      storageKey="erp-sidebar"
      sidebar={sidebar}
      title="Operations overview"
      description={message}
      kpis={kpis}
      comparison="vs last month"
      orders={orders}
      approval={{
        title: "Replacement bearings",
        documentCode: "PO-0418",
        amount: "$24,800",
        steps,
        onApprove: decide("approved"),
        onReject: decide("rejected"),
      }}
      inventory={{
        sku: "BRG-6204",
        productName: "Ball bearing 6204",
        category: "Spare parts",
        available: 84,
        reorderPoint: 120,
        maxCapacity: 500,
        incomingQty: incoming,
        incomingEta: "28 Dec",
        warehouses: [
          { warehouse: "Hamburg", quantity: 52, reserved: 14 },
          { warehouse: "Leipzig", quantity: 32, reserved: 6 },
        ],
        onRestock: () => setIncoming(incoming + 100),
      }}
      budget={{
        costCenter: "Plant maintenance",
        period: "Fourth quarter",
        allocated: 180000,
        spent: 114500,
        committed: 38200,
        categories: [
          { id: "1", name: "Spare parts", allocated: 90000, spent: 64000, committed: 18000 },
          { id: "2", name: "Contractors", allocated: 60000, spent: 36500, committed: 14200 },
          { id: "3", name: "Tools", allocated: 30000, spent: 14000, committed: 6000 },
        ],
      }}
    />
  )
}
