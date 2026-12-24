"use client"

import * as React from "react"

import { ApprovalFlow, type ApprovalFlowProps } from "@/components/forma-ui/approval-flow"
import { BudgetTracker, type BudgetTrackerProps } from "@/components/forma-ui/budget-tracker"
import {
  InventoryLevelCard,
  type InventoryLevelCardProps,
} from "@/components/forma-ui/inventory-level-card"
import { ErpSidebar, type ErpSidebarProps } from "@/components/forma-ui/erp-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
  type StatusTone,
} from "@/components/forma-ui/dashboard-frame"

export type ErpOrder = {
  id: string
  customer: string
  warehouse: string
  total: number
  status: "processing" | "shipped" | "delayed"
}

export type ErpDashboardProps = DashboardPage & {
  sidebar: Omit<ErpSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  orders: ErpOrder[]
  approval: ApprovalFlowProps
  inventory: InventoryLevelCardProps
  budget: BudgetTrackerProps
  currency?: string
  locale?: string
}

const statuses: Record<ErpOrder["status"], { label: string; tone: StatusTone }> = {
  processing: { label: "Processing", tone: "info" },
  shipped: { label: "Shipped", tone: "good" },
  delayed: { label: "Delayed", tone: "bad" },
}

export function ErpDashboard({
  sidebar,
  orders,
  approval,
  inventory,
  budget,
  currency = "USD",
  locale = "en-US",
  ...page
}: ErpDashboardProps) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency })

  return (
    <DashboardFrame
      data-slot="erp-dashboard"
      variant="classic"
      sidebar={ErpSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <DashboardPanel title="Sales orders" detail={`${orders.length} open`}>
              <RecordTable
                label="Sales orders"
                columns={["Order", "Customer", "Warehouse", "Total", "Status"]}
                rows={orders.map(({ id, customer, warehouse, total, status }) => ({
                  id,
                  cells: [
                    id,
                    customer,
                    warehouse,
                    <span key="total" className="tabular-nums">
                      {money.format(total)}
                    </span>,
                    <StatusPill key="status" tone={statuses[status].tone}>
                      {statuses[status].label}
                    </StatusPill>,
                  ],
                }))}
              />
            </DashboardPanel>
            <ApprovalFlow {...approval} />
          </>
        }
        side={
          <>
            <InventoryLevelCard {...inventory} />
            <BudgetTracker {...budget} />
          </>
        }
      />
    </DashboardFrame>
  )
}
