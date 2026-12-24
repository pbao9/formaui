"use client"

import * as React from "react"

import { HrisDashboard, type HrisDashboardProps } from "./hris-dashboard"

const brand = {
  name: "Rosterly",
  detail: "Employee records",
  logo: "tabler:id-badge-2",
  logoClassName: "bg-violet-700 text-white",
}

const tiles = [
  { label: "Overview", href: "#overview", icon: "solar:widget-bold-duotone", iconClassName: "text-violet-700 dark:text-violet-300" },
  { label: "Directory", href: "#directory", icon: "solar:users-group-rounded-bold-duotone", iconClassName: "text-blue-700 dark:text-blue-300" },
  { label: "Documents", href: "#documents", icon: "solar:folder-with-files-bold-duotone", iconClassName: "text-amber-700 dark:text-amber-300" },
  { label: "Benefits", href: "#benefits", icon: "solar:heart-bold-duotone", iconClassName: "text-rose-700 dark:text-rose-300" },
]

const sections = [
  {
    label: "Administration",
    items: [
      { label: "Org chart", href: "#org", icon: "tabler:sitemap" },
      { label: "Compensation", href: "#compensation", icon: "solar:wallet-money-linear" },
      { label: "Compliance", href: "#compliance", icon: "solar:shield-check-linear", badge: 4 },
      { label: "Change log", href: "#changes", icon: "solar:history-linear" },
    ],
  },
]

const departments = [
  { name: "Engineering", href: "#engineering", headcount: 128, color: "#2563eb" },
  { name: "Customer care", href: "#care", headcount: 74, color: "#0f766e" },
  { name: "Sales", href: "#sales", headcount: 52, color: "#c2410c" },
  { name: "Finance", href: "#finance", headcount: 21, color: "#7e22ce" },
]

const user = { name: "Bảo Châu", email: "chau@rosterly.example", avatar: "/avatars/baochau.svg" }

const kpis = [
  { id: "headcount", label: "Headcount", value: 275, previous: 261 },
  { id: "turnover", label: "Turnover", value: 0.068, previous: 0.081, format: { style: "percent", maximumFractionDigits: 1 } as const, goodWhen: "down" as const },
  { id: "complete", label: "Complete records", value: 0.985, previous: 0.962, format: { style: "percent", maximumFractionDigits: 1 } as const },
  { id: "tenure", label: "Average years employed", value: 4.2, previous: 4.1 },
]

const employees = [
  { id: "1", name: "Ngozi Okafor", role: "Staff engineer", department: "Engineering", startDate: "3 Mar 2021", recordComplete: true },
  { id: "2", name: "Jonas Weber", role: "Support lead", department: "Customer care", startDate: "14 Sep 2019", recordComplete: true },
  { id: "3", name: "Thùy Linh", role: "Accountant", department: "Finance", startDate: "1 Feb 2024", recordComplete: false },
  { id: "4", name: "Priya Raman", role: "Engineering manager", department: "Engineering", startDate: "20 Jun 2018", recordComplete: true },
  { id: "5", name: "Elif Demir", role: "Account executive", department: "Sales", startDate: "9 Oct 2025", recordComplete: false },
]

const organisation = {
  id: "ceo",
  name: "Sara Lind",
  title: "Chief executive",
  department: "Executive",
  children: [
    {
      id: "engineering",
      name: "Priya Raman",
      title: "Engineering manager",
      department: "Engineering",
      children: [{ id: "staff", name: "Ngozi Okafor", title: "Staff engineer", department: "Engineering" }],
    },
    { id: "care", name: "Jonas Weber", title: "Support lead", department: "Customer care" },
  ],
}

const headcount = [
  { label: "Jul", value: 248 },
  { label: "Aug", value: 252 },
  { label: "Sep", value: 261 },
  { label: "Oct", value: 266 },
  { label: "Nov", value: 270 },
  { label: "Dec", value: 275 },
]

const changes = [
  { id: "1", actor: "Bảo Châu", actorRole: "HR administrator", action: "Updated", resource: "Ngozi Okafor", timestamp: "Today, 09:42", severity: "info" as const, changes: [{ field: "Role", before: "Senior engineer", after: "Staff engineer" }] },
  { id: "2", actor: "Sara Lind", actorRole: "Chief executive", action: "Approved", resource: "Salary band 6", timestamp: "Yesterday, 16:10", severity: "warning" as const },
]

export default function HrisDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Four records are missing a document.")
  const [selectedId, setSelectedId] = React.useState("ceo")

  const sidebar: HrisDashboardProps["sidebar"] = {
    brand,
    tiles,
    sections,
    departments,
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
    <HrisDashboard
      storageKey="hris-sidebar"
      sidebar={sidebar}
      title="Employee records"
      description={message}
      kpis={kpis}
      comparison="vs last quarter"
      employees={employees}
      organisation={{
        root: organisation,
        selectedId,
        onSelectNode: ({ id }) => setSelectedId(id),
      }}
      headcount={{
        title: "Headcount",
        value: "275",
        delta: 5.4,
        deltaLabel: "vs last quarter",
        data: headcount,
        color: "#7c3aed",
      }}
      changes={{ title: "Recent changes", entries: changes }}
    />
  )
}
