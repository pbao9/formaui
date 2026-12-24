"use client"

import * as React from "react"

import { BudgetTracker, type BudgetTrackerProps } from "@/components/forma-ui/budget-tracker"
import { DitherBarChart, type DitherBarChartProps } from "@/components/forma-ui/dither-bar-chart"
import { InvoiceSummary, type InvoiceSummaryProps } from "@/components/forma-ui/invoice-summary"
import { FinanceSidebar, type FinanceSidebarProps } from "@/components/forma-ui/finance-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
  type StatusTone,
} from "@/components/forma-ui/dashboard-frame"

export type FinanceReceivable = {
  id: string
  client: string
  due: string
  amount: number
  status: "scheduled" | "due" | "overdue"
}

export type FinanceDashboardProps = DashboardPage & {
  sidebar: Omit<FinanceSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  cashflow: DitherBarChartProps
  receivables: FinanceReceivable[]
  budget: BudgetTrackerProps
  invoice: InvoiceSummaryProps
  currency?: string
  locale?: string
}

const statuses: Record<FinanceReceivable["status"], { label: string; tone: StatusTone }> = {
  scheduled: { label: "Scheduled", tone: "info" },
  due: { label: "Due soon", tone: "warn" },
  overdue: { label: "Overdue", tone: "bad" },
}

export function FinanceDashboard({
  sidebar,
  cashflow,
  receivables,
  budget,
  invoice,
  currency = "USD",
  locale = "en-US",
  ...page
}: FinanceDashboardProps) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency })

  return (
    <DashboardFrame
      data-slot="finance-dashboard"
      variant="classic"
      sidebar={FinanceSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <DitherBarChart {...cashflow} />
            <DashboardPanel title="Receivables" detail={`${receivables.length} invoices`}>
              <RecordTable
                label="Receivables"
                columns={["Invoice", "Client", "Due", "Amount", "Status"]}
                rows={receivables.map(({ id, client, due, amount, status }) => ({
                  id,
                  cells: [
                    id,
                    client,
                    due,
                    <span key="amount" className="tabular-nums">
                      {money.format(amount)}
                    </span>,
                    <StatusPill key="status" tone={statuses[status].tone}>
                      {statuses[status].label}
                    </StatusPill>,
                  ],
                }))}
              />
            </DashboardPanel>
          </>
        }
        side={
          <>
            <BudgetTracker {...budget} />
            <InvoiceSummary {...invoice} />
          </>
        }
      />
    </DashboardFrame>
  )
}
