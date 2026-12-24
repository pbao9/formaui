"use client"

import * as React from "react"

import type { LeaveStatus } from "@/components/forma-ui/leave-request-card"
import { HrmDashboard, type HrmDashboardProps } from "./hrm-dashboard"

const brand = {
  name: "Daybreak",
  detail: "People operations",
  logo: "solar:sun-2-bold",
  logoClassName: "bg-orange-600 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "People", href: "#people", icon: "solar:users-group-rounded-linear", badge: 86 },
      { label: "Schedule", href: "#schedule", icon: "solar:calendar-linear" },
      { label: "Leave", href: "#leave", icon: "solar:suitcase-linear", badge: 2 },
      { label: "Attendance", href: "#attendance", icon: "solar:clock-circle-linear" },
    ],
  },
  {
    label: "Growth",
    items: [
      { label: "Hiring", href: "#hiring", icon: "solar:user-plus-rounded-linear", badge: 7 },
      { label: "Reviews", href: "#reviews", icon: "solar:star-linear" },
      { label: "Payroll", href: "#payroll", icon: "solar:wallet-money-linear" },
    ],
  },
]

const away = [
  { name: "Jonas Weber", src: "/avatars/jonasw.svg" },
  { name: "Priya Raman", src: "/avatars/priyar.svg" },
  { name: "Minh Đức", src: "/avatars/minhduc.svg" },
]

const user = { name: "Sara Lind", email: "sara@daybreak.example", avatar: "/avatars/saralind.svg" }

const kpis = [
  { id: "people", label: "People", value: 86, previous: 82 },
  { id: "attendance", label: "Attendance today", value: 0.94, previous: 0.92, format: { style: "percent", maximumFractionDigits: 1 } as const },
  { id: "roles", label: "Open roles", value: 7, previous: 9, goodWhen: "down" as const },
  { id: "overtime", label: "Overtime hours", value: 41, previous: 58, goodWhen: "down" as const, trend: [66, 61, 63, 58, 52, 49, 44, 41] },
]

const shifts = [
  { id: "1", name: "Ngozi Okafor", team: "Kitchen", hours: "07:00 to 15:00", status: "present" as const },
  { id: "2", name: "Thùy Linh", team: "Front desk", hours: "08:00 to 16:00", status: "late" as const },
  { id: "3", name: "Bảo Châu", team: "Finance", hours: "09:00 to 17:30", status: "remote" as const },
  { id: "4", name: "Jonas Weber", team: "Maintenance", hours: "Full day", status: "leave" as const },
  { id: "5", name: "Elif Demir", team: "Kitchen", hours: "14:00 to 22:00", status: "present" as const },
]

const leaveRequests = [
  { id: "1", employeeName: "Thùy Linh", role: "Front desk", leaveType: "Annual leave", dateRange: "4 to 8 January", days: 5, remainingBalance: 11, totalEntitlement: 25, reason: "Visiting family.", teamOverlap: ["Elif Demir (5 January)"] },
  { id: "2", employeeName: "Elif Demir", role: "Kitchen", leaveType: "Parental leave", dateRange: "1 February to 30 April", days: 63, remainingBalance: 63, totalEntitlement: 126 },
]

export default function HrmDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Two leave requests need an answer.")
  const [clockedIn, setClockedIn] = React.useState(true)
  const [decisions, setDecisions] = React.useState<Record<string, LeaveStatus>>({})

  const sidebar: HrmDashboardProps["sidebar"] = {
    brand,
    sections,
    away,
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    shift: {
      label: "09:00 to 17:30",
      clockedIn,
      onToggle: () => setClockedIn(!clockedIn),
    },
    activeHref,
    onNavigate: (item, event) => {
      event.preventDefault()
      if (item.href) setActiveHref(item.href)
      setMessage(`${item.label} is open.`)
    },
  }

  return (
    <HrmDashboard
      storageKey="hrm-sidebar"
      sidebar={sidebar}
      title="Good morning, Sara"
      description={message}
      kpis={kpis}
      comparison="vs last month"
      shifts={shifts}
      requests={leaveRequests.map((request) => ({
        ...request,
        status: decisions[request.id] ?? "pending",
        onApprove: () => setDecisions({ ...decisions, [request.id]: "approved" }),
        onDecline: () => setDecisions({ ...decisions, [request.id]: "declined" }),
      }))}
      attendance={{
        employeeName: "Sara Lind",
        shiftLabel: "09:00 to 17:30",
        location: "Head office",
        weeklyHours: 26.5,
        weeklyTarget: 38,
        initialState: "working",
        initialSeconds: 5400,
      }}
    />
  )
}
