"use client"

import * as React from "react"

import { cn } from "cn"

import { AreaTrendCard, type AreaTrendCardProps } from "@/components/forma-ui/area-trend-card"
import { HmisSidebar, type HmisSidebarProps } from "@/components/forma-ui/hmis-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
  type StatusTone,
} from "@/components/forma-ui/dashboard-frame"

export type HmisPatient = {
  id: string
  name: string
  age: number
  reason: string
  triage: "immediate" | "urgent" | "standard"
  waitingMinutes: number
  doctor?: string
}

export type HmisBed = { id: string; status: "occupied" | "free" | "cleaning"; patient?: string }

export type HmisDashboardProps = DashboardPage & {
  sidebar: Omit<HmisSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  queue: HmisPatient[]
  ward: { name: string; beds: HmisBed[] }
  admissions: AreaTrendCardProps
  onCall: { name: string; role: string; until: string }[]
}

const triage: Record<HmisPatient["triage"], { label: string; tone: StatusTone }> = {
  immediate: { label: "Immediate", tone: "bad" },
  urgent: { label: "Urgent", tone: "warn" },
  standard: { label: "Standard", tone: "good" },
}

const bedStatus: Record<HmisBed["status"], { label: string; className: string }> = {
  occupied: { label: "Occupied", className: "border-transparent bg-teal-700 text-white" },
  free: { label: "Free", className: "bg-card" },
  cleaning: {
    label: "Cleaning",
    className: "border-dashed border-amber-600 bg-amber-500/12",
  },
}

export function HmisDashboard({
  sidebar,
  queue,
  ward,
  admissions,
  onCall,
  ...page
}: HmisDashboardProps) {
  const free = ward.beds.filter(({ status }) => status === "free").length

  return (
    <DashboardFrame
      data-slot="hmis-dashboard"
      variant="classic"
      sidebar={HmisSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <DashboardPanel title="Emergency queue" detail={`${queue.length} waiting`}>
              <RecordTable
                label="Emergency queue"
                columns={["Patient", "Age", "Reason", "Triage", "Waiting", "Doctor"]}
                rows={queue.map((patient) => ({
                  id: patient.id,
                  cells: [
                    patient.name,
                    patient.age,
                    patient.reason,
                    <StatusPill key="triage" tone={triage[patient.triage].tone}>
                      {triage[patient.triage].label}
                    </StatusPill>,
                    `${patient.waitingMinutes} min`,
                    patient.doctor ?? "Unassigned",
                  ],
                }))}
              />
            </DashboardPanel>
            <DashboardPanel title={ward.name} detail={`${free} of ${ward.beds.length} beds free`}>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2 border-t p-5">
                {ward.beds.map(({ id, status, patient }) => (
                  <li
                    key={id}
                    className={cn("rounded-xl border p-3 text-sm", bedStatus[status].className)}
                  >
                    <p className="font-semibold">{id}</p>
                    <p className="truncate">{patient ?? bedStatus[status].label}</p>
                  </li>
                ))}
              </ul>
            </DashboardPanel>
          </>
        }
        side={
          <>
            <AreaTrendCard {...admissions} />
            <DashboardPanel title="On call">
              <ul className="divide-y border-t">
                {onCall.map(({ name, role, until }) => (
                  <li key={name} className="flex items-center justify-between gap-4 px-5 py-3">
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="text-sm text-muted-foreground">{role}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">until {until}</p>
                  </li>
                ))}
              </ul>
            </DashboardPanel>
          </>
        }
      />
    </DashboardFrame>
  )
}
