"use client"

import * as React from "react"

import { AttendanceClock, type AttendanceClockProps } from "@/components/forma-ui/attendance-clock"
import {
  LeaveRequestCard,
  type LeaveRequestCardProps,
} from "@/components/forma-ui/leave-request-card"
import { HrmSidebar, type HrmSidebarProps } from "@/components/forma-ui/hrm-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
  type StatusTone,
} from "@/components/forma-ui/dashboard-frame"

export type HrmShift = {
  id: string
  name: string
  team: string
  hours: string
  status: "present" | "late" | "remote" | "leave"
}

export type HrmDashboardProps = DashboardPage & {
  sidebar: Omit<HrmSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  shifts: HrmShift[]
  requests: (LeaveRequestCardProps & { id: string })[]
  attendance: AttendanceClockProps
}

const statuses: Record<HrmShift["status"], { label: string; tone: StatusTone }> = {
  present: { label: "At work", tone: "good" },
  late: { label: "Late", tone: "warn" },
  remote: { label: "Remote", tone: "info" },
  leave: { label: "On leave", tone: "neutral" },
}

export function HrmDashboard({
  sidebar,
  shifts,
  requests,
  attendance,
  ...page
}: HrmDashboardProps) {
  const waiting = requests.filter(({ status }) => status === "pending").length

  return (
    <DashboardFrame
      data-slot="hrm-dashboard"
      variant="framed"
      sidebar={HrmSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <DashboardPanel title="Today’s shifts" detail={`${shifts.length} people`}>
              <RecordTable
                label="Today’s shifts"
                columns={["Name", "Team", "Hours", "Status"]}
                rows={shifts.map(({ id, name, team, hours, status }) => ({
                  id,
                  cells: [
                    name,
                    team,
                    hours,
                    <StatusPill key="status" tone={statuses[status].tone}>
                      {statuses[status].label}
                    </StatusPill>,
                  ],
                }))}
              />
            </DashboardPanel>
            <AttendanceClock {...attendance} />
          </>
        }
        side={
          <section className="space-y-4">
            <h2 className="flex justify-between font-semibold">
              Leave requests
              <span className="text-sm font-normal text-muted-foreground">{waiting} waiting</span>
            </h2>
            {requests.map(({ id, ...request }) => (
              <LeaveRequestCard key={id} {...request} />
            ))}
          </section>
        }
      />
    </DashboardFrame>
  )
}
