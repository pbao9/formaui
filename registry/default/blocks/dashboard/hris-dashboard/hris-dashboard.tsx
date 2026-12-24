"use client"

import * as React from "react"

import { AreaTrendCard, type AreaTrendCardProps } from "@/components/forma-ui/area-trend-card"
import { AuditLogViewer, type AuditLogViewerProps } from "@/components/forma-ui/audit-log-viewer"
import { OrgChartTree, type OrgChartTreeProps } from "@/components/forma-ui/org-chart-tree"
import { HrisSidebar, type HrisSidebarProps } from "@/components/forma-ui/hris-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
} from "@/components/forma-ui/dashboard-frame"

export type HrisEmployee = {
  id: string
  name: string
  role: string
  department: string
  startDate: string
  recordComplete: boolean
}

export type HrisDashboardProps = DashboardPage & {
  sidebar: Omit<HrisSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  employees: HrisEmployee[]
  organisation: OrgChartTreeProps
  headcount: AreaTrendCardProps
  changes: AuditLogViewerProps
}

export function HrisDashboard({
  sidebar,
  employees,
  organisation,
  headcount,
  changes,
  ...page
}: HrisDashboardProps) {
  const [query, setQuery] = React.useState("")
  const matches = employees.filter(({ name, role, department }) =>
    `${name} ${role} ${department}`.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <DashboardFrame
      data-slot="hris-dashboard"
      variant="framed"
      sidebar={HrisSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <DashboardPanel
              title="Employee records"
              detail={
                <input
                  type="search"
                  aria-label="Search employees"
                  placeholder="Search employees"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-9 w-56 rounded-lg border border-input bg-background px-3 text-foreground placeholder:text-muted-foreground focus:border-primary"
                />
              }
            >
              {matches.length > 0 ? (
                <RecordTable
                  label="Employee records"
                  columns={["Name", "Role", "Department", "Started", "Record"]}
                  rows={matches.map((employee) => ({
                    id: employee.id,
                    cells: [
                      employee.name,
                      employee.role,
                      employee.department,
                      employee.startDate,
                      <StatusPill key="record" tone={employee.recordComplete ? "good" : "warn"}>
                        {employee.recordComplete ? "Complete" : "Incomplete"}
                      </StatusPill>,
                    ],
                  }))}
                />
              ) : (
                <p className="border-t px-5 py-8 text-center text-muted-foreground">
                  No employee matches “{query}”.
                </p>
              )}
            </DashboardPanel>
            <OrgChartTree {...organisation} />
          </>
        }
        side={
          <>
            <AreaTrendCard {...headcount} />
            <AuditLogViewer {...changes} />
          </>
        }
      />
    </DashboardFrame>
  )
}
