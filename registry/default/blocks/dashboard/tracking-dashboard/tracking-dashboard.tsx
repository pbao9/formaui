"use client"

import * as React from "react"
import { cn } from "cn"

import { DitherBarChart, type DitherBarChartProps } from "@/components/forma-ui/dither-bar-chart"
import { GaugeChart, type GaugeChartProps } from "@/components/forma-ui/gauge-chart"
import { GlassTimeline, type GlassTimelineItem } from "@/components/forma-ui/glass-timeline"
import { TrackingSidebar, type TrackingSidebarProps } from "@/components/forma-ui/tracking-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
  type StatusTone,
} from "@/components/forma-ui/dashboard-frame"

export type Shipment = {
  id: string
  destination: string
  carrier: string
  eta: string
  status: "transit" | "delivered" | "delayed"
  events: GlassTimelineItem[]
}

export type TrackingDashboardProps = DashboardPage & {
  sidebar: Omit<TrackingSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  shipments: Shipment[]
  deliveries: DitherBarChartProps
  onTime: GaugeChartProps
}

const statuses: Record<Shipment["status"], { label: string; tone: StatusTone }> = {
  transit: { label: "In transit", tone: "info" },
  delivered: { label: "Delivered", tone: "good" },
  delayed: { label: "Delayed", tone: "bad" },
}

export function TrackingDashboard({
  sidebar,
  shipments,
  deliveries,
  onTime,
  ...page
}: TrackingDashboardProps) {
  const [selectedId, setSelectedId] = React.useState<string>()
  const selected = shipments.find((shipment) => shipment.id === selectedId) ?? shipments[0]

  return (
    <DashboardFrame
      data-slot="tracking-dashboard"
      variant="classic"
      sidebar={TrackingSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <DashboardPanel title="Shipments" detail={`${shipments.length} tracked`}>
              <RecordTable
                label="Shipments"
                columns={["Tracking number", "Destination", "Carrier", "Arrives", "Status"]}
                rows={shipments.map(({ id, destination, carrier, eta, status }) => ({
                  id,
                  cells: [
                    <button
                      key="id"
                      type="button"
                      aria-pressed={id === selected?.id}
                      onClick={() => setSelectedId(id)}
                      className={cn(
                        "rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                        id === selected?.id && "font-semibold underline"
                      )}
                    >
                      {id}
                    </button>,
                    destination,
                    carrier,
                    eta,
                    <StatusPill key="status" tone={statuses[status].tone}>
                      {statuses[status].label}
                    </StatusPill>,
                  ],
                }))}
              />
            </DashboardPanel>
            <DitherBarChart {...deliveries} />
          </>
        }
        side={
          <>
            {selected && (
              <DashboardPanel title="Journey" detail={selected.id}>
                <GlassTimeline
                  items={selected.events}
                  className="max-w-none rounded-none border-t bg-transparent! shadow-none! backdrop-filter-none!"
                />
              </DashboardPanel>
            )}
            <GaugeChart {...onTime} />
          </>
        }
      />
    </DashboardFrame>
  )
}
