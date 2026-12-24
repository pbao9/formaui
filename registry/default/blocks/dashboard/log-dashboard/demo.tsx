"use client"

import * as React from "react"

import { LogDashboard, type LogDashboardProps } from "./log-dashboard"

const brand = {
  name: "Tracewell",
  detail: "Observability",
  logo: "tabler:terminal-2",
  logoClassName: "bg-violet-500 text-white",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Logs", href: "#logs", icon: "solar:document-text-linear" },
      { label: "Traces", href: "#traces", icon: "solar:routing-2-linear" },
      { label: "Metrics", href: "#metrics", icon: "solar:chart-2-linear" },
      { label: "Alerts", href: "#alerts", icon: "solar:bell-linear", badge: 4 },
      { label: "Settings", href: "#settings", icon: "solar:settings-linear" },
    ],
  },
]

const user = { name: "Jonas Weber", email: "jonas@tracewell.example", avatar: "/avatars/jonasw.svg" }

const kpis = [
  { id: "events", label: "Events per minute", value: 12840, previous: 11920, trend: [10900, 11200, 11050, 11600, 11920, 12300, 12510, 12840] },
  { id: "errors", label: "Error rate", value: 0.018, previous: 0.007, goodWhen: "down" as const, format: { style: "percent", maximumFractionDigits: 1 } as const },
  { id: "latency", label: "p95 latency (ms)", value: 412, previous: 298, goodWhen: "down" as const },
  { id: "alerts", label: "Active alerts", value: 4, previous: 1, goodWhen: "down" as const },
]

const data = {
  volume: {
    title: "Events by level",
    subtitle: "Every five minutes",
    mode: "stacked" as const,
    series: [
      { key: "info", label: "Info", color: "#2a78d6" },
      { key: "warn", label: "Warning", color: "#eda100" },
      { key: "error", label: "Error", color: "#e34948" },
    ],
    data: ["09:00", "09:05", "09:10", "09:15", "09:20", "09:25", "09:30", "09:35"].map((label, index) => ({
      label,
      values: {
        info: [820, 790, 860, 840, 910, 880, 930, 900][index] ?? 0,
        warn: [40, 36, 52, 48, 71, 96, 120, 134][index] ?? 0,
        error: [4, 6, 5, 9, 22, 61, 88, 102][index] ?? 0,
      },
    })),
  },
  entries: [
    { id: "1", time: "09:36:12", level: "error" as const, service: "search-indexer", message: "connect ECONNREFUSED 10.0.4.18:9200" },
    { id: "2", time: "09:36:09", level: "warn" as const, service: "billing-worker", message: "queue depth 4210 above limit 2000" },
    { id: "3", time: "09:35:58", level: "info" as const, service: "api-gateway", message: "GET /v1/invoices 200 in 84ms" },
    { id: "4", time: "09:35:41", level: "error" as const, service: "billing-worker", message: "charge failed: card_declined" },
    { id: "5", time: "09:35:30", level: "info" as const, service: "auth", message: "session refreshed" },
    { id: "6", time: "09:35:02", level: "warn" as const, service: "api-gateway", message: "p95 latency 412ms above target 300ms" },
  ],
  errorBudget: {
    title: "Error budget used",
    value: 68,
    unit: "%",
  },
  tail: {
    cwd: "~/tracewell/search-indexer",
    status: "running" as const,
    entries: [
      {
        command: "tracewell tail --service search-indexer",
        status: "running" as const,
        output: [
          { text: "09:36:04 retry 3 of 5 in 8s", tone: "muted" as const },
          { text: "09:36:12 connect ECONNREFUSED 10.0.4.18:9200", tone: "bad" as const },
          { text: "09:36:13 buffering 1,204 documents", tone: "ok" as const },
        ],
      },
    ],
  },
}

export default function LogDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("search-indexer has been down for 4 minutes.")

  const sidebar: LogDashboardProps["sidebar"] = {
    brand,
    sections,
    services: [
      { label: "api-gateway", href: "#api", status: "healthy" },
      { label: "billing-worker", href: "#billing", status: "degraded" },
      { label: "auth", href: "#auth", status: "healthy" },
      { label: "search-indexer", href: "#search", status: "down" },
    ],
    onSearch: () => setMessage("Search is open."),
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
    <LogDashboard
      storageKey="log-sidebar"
      sidebar={sidebar}
      title="System logs"
      description={message}
      kpis={kpis}
      comparison="vs previous hour"
      {...data}
    />
  )
}
