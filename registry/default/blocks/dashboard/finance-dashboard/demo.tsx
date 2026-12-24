"use client"

import * as React from "react"

import { FinanceDashboard, type FinanceDashboardProps } from "./finance-dashboard"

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

const kpis = [
  { id: "cash", label: "Cash on hand", value: 1284000, previous: 1219000, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const, trend: [1090, 1120, 1105, 1160, 1185, 1219, 1250, 1284] },
  { id: "revenue", label: "Revenue", value: 342000, previous: 318000, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const },
  { id: "expenses", label: "Expenses", value: 251000, previous: 262000, goodWhen: "down" as const, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const },
  { id: "margin", label: "Net margin", value: 0.266, previous: 0.176, format: { style: "percent", maximumFractionDigits: 1 } as const },
]

const data = {
  cashflow: {
    title: "Income and expenses",
    subtitle: "Last six months, in thousands of dollars",
    mode: "grouped" as const,
    series: [
      { key: "income", label: "Income", color: "#2a78d6" },
      { key: "expenses", label: "Expenses", color: "#eb6834" },
    ],
    data: [
      { label: "Jul", values: { income: 281, expenses: 244 } },
      { label: "Aug", values: { income: 296, expenses: 252 } },
      { label: "Sep", values: { income: 305, expenses: 268 } },
      { label: "Oct", values: { income: 331, expenses: 259 } },
      { label: "Nov", values: { income: 318, expenses: 262 } },
      { label: "Dec", values: { income: 342, expenses: 251 } },
    ],
  },
  receivables: [
    { id: "INV-2041", client: "Kestrel Freight", due: "12 Dec", amount: 18400, status: "overdue" as const },
    { id: "INV-2044", client: "Oakfield Schools", due: "18 Dec", amount: 6250, status: "overdue" as const },
    { id: "INV-2050", client: "Harrow Clinics", due: "28 Dec", amount: 12900, status: "due" as const },
    { id: "INV-2053", client: "Lumen Grocers", due: "14 Jan", amount: 31500, status: "scheduled" as const },
  ],
  budget: {
    costCenter: "Operating budget",
    period: "Fourth quarter",
    allocated: 820000,
    spent: 643000,
    committed: 71000,
    categories: [
      { id: "payroll", name: "Payroll", allocated: 520000, spent: 431000 },
      { id: "infra", name: "Infrastructure", allocated: 160000, spent: 122000 },
      { id: "marketing", name: "Marketing", allocated: 140000, spent: 90000 },
    ],
  },
  invoice: {
    invoiceNumber: "INV-2050",
    vendorName: "Ledgerly",
    customerName: "Harrow Clinics",
    issueDate: "28 Nov",
    dueDate: "28 Dec",
    status: "pending" as const,
    taxRate: 0,
    items: [
      { id: "1", description: "Annual support", quantity: 1, unitPrice: 9900 },
      { id: "2", description: "Training day", quantity: 2, unitPrice: 1500 },
    ],
  },
}

export default function FinanceDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Two invoices are overdue.")

  const sidebar: FinanceDashboardProps["sidebar"] = {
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
    <FinanceDashboard
      storageKey="finance-sidebar"
      sidebar={sidebar}
      title="Company finances"
      description={message}
      kpis={kpis}
      comparison="vs last month"
      {...data}
    />
  )
}
