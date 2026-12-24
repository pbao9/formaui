"use client"

import * as React from "react"
import { cn } from "cn"

import { DitherBarChart, type DitherBarChartProps } from "@/components/forma-ui/dither-bar-chart"
import { GaugeChart, type GaugeChartProps } from "@/components/forma-ui/gauge-chart"
import { TerminalStream, type TerminalStreamProps } from "@/components/forma-ui/terminal-stream"
import { LogSidebar, type LogSidebarProps } from "@/components/forma-ui/log-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
  type StatusTone,
} from "@/components/forma-ui/dashboard-frame"

export type LogLevel = "info" | "warn" | "error"

export type LogEntry = {
  id: string
  time: string
  level: LogLevel
  service: string
  message: string
}

export type LogDashboardProps = DashboardPage & {
  sidebar: Omit<LogSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  volume: DitherBarChartProps
  entries: LogEntry[]
  errorBudget: GaugeChartProps
  tail: TerminalStreamProps
}

const levels: Record<LogLevel, { label: string; tone: StatusTone }> = {
  info: { label: "Info", tone: "info" },
  warn: { label: "Warning", tone: "warn" },
  error: { label: "Error", tone: "bad" },
}

const filters = ["all", "info", "warn", "error"] as const

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function LogDashboard({
  sidebar,
  volume,
  entries,
  errorBudget,
  tail,
  ...page
}: LogDashboardProps) {
  const [filter, setFilter] = React.useState<(typeof filters)[number]>("all")
  const [query, setQuery] = React.useState("")
  const needle = query.trim().toLowerCase()
  const visible = entries.filter(
    (entry) =>
      (filter === "all" || entry.level === filter) &&
      `${entry.service} ${entry.message}`.toLowerCase().includes(needle)
  )

  return (
    <DashboardFrame
      data-slot="log-dashboard"
      variant="classic"
      sidebar={LogSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DitherBarChart {...volume} />
      <DashboardPanel
        title="Log entries"
        detail={<span role="status">{`${visible.length} of ${entries.length}`}</span>}
      >
        <div className="flex flex-wrap items-center gap-2 px-5 pb-4">
          <input
            type="search"
            aria-label="Search log entries"
            placeholder="Search service or message"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={cn("h-9 min-w-0 flex-1 rounded-lg border bg-transparent px-3 text-sm", focus)}
          />
          <div role="group" aria-label="Level" className="flex gap-1">
            {filters.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  "h-9 rounded-lg px-3 text-sm",
                  filter === value ? "bg-foreground text-background" : "hover:bg-foreground/6",
                  focus
                )}
              >
                {value === "all" ? "All" : levels[value].label}
              </button>
            ))}
          </div>
        </div>
        <RecordTable
          label="Log entries"
          columns={["Time", "Level", "Service", "Message"]}
          rows={visible.map(({ id, time, level, service, message }) => ({
            id,
            cells: [
              <span key="time" className="font-mono text-xs tabular-nums">
                {time}
              </span>,
              <StatusPill key="level" tone={levels[level].tone}>
                {levels[level].label}
              </StatusPill>,
              service,
              <span key="message" className="font-mono text-xs">
                {message}
              </span>,
            ],
          }))}
        />
      </DashboardPanel>
      <DashboardColumns
        main={<TerminalStream {...tail} />}
        side={<GaugeChart {...errorBudget} />}
      />
    </DashboardFrame>
  )
}
