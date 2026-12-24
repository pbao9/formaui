"use client"

import * as React from "react"

import { AreaTrendCard, type AreaTrendCardProps } from "@/components/forma-ui/area-trend-card"
import { DitherDonutChart, type DitherDonutChartProps } from "@/components/forma-ui/dither-donut-chart"
import { PaymentMethodCard, type PaymentMethodCardProps } from "@/components/forma-ui/payment-method-card"
import { TransactionLedger, type TransactionLedgerProps } from "@/components/forma-ui/transaction-ledger"
import { FintechSidebar, type FintechSidebarProps } from "@/components/forma-ui/fintech-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
  type StatusTone,
} from "@/components/forma-ui/dashboard-frame"

export type FlaggedPayment = {
  id: string
  merchant: string
  reason: string
  amount: number
  risk: "low" | "medium" | "high"
}

export type FintechDashboardProps = DashboardPage & {
  sidebar: Omit<FintechSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  volume: AreaTrendCardProps
  ledger: TransactionLedgerProps
  flagged: FlaggedPayment[]
  cards: PaymentMethodCardProps
  spending: DitherDonutChartProps
  currency?: string
  locale?: string
}

const risks: Record<FlaggedPayment["risk"], { label: string; tone: StatusTone }> = {
  low: { label: "Low", tone: "neutral" },
  medium: { label: "Medium", tone: "warn" },
  high: { label: "High", tone: "bad" },
}

export function FintechDashboard({
  sidebar,
  volume,
  ledger,
  flagged,
  cards,
  spending,
  currency = "USD",
  locale = "en-US",
  ...page
}: FintechDashboardProps) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency })

  return (
    <DashboardFrame
      data-slot="fintech-dashboard"
      variant="classic"
      sidebar={FintechSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <AreaTrendCard {...volume} />
            <DitherDonutChart {...spending} />
            <DashboardPanel title="Flagged payments" detail={`${flagged.length} to review`}>
              <RecordTable
                label="Flagged payments"
                columns={["Payment", "Merchant", "Reason", "Amount", "Risk"]}
                rows={flagged.map(({ id, merchant, reason, amount, risk }) => ({
                  id,
                  cells: [
                    id,
                    merchant,
                    reason,
                    <span key="amount" className="tabular-nums">
                      {money.format(amount)}
                    </span>,
                    <StatusPill key="risk" tone={risks[risk].tone}>
                      {risks[risk].label}
                    </StatusPill>,
                  ],
                }))}
              />
            </DashboardPanel>
            <TransactionLedger {...ledger} />
          </>
        }
        side={
          <>
            <PaymentMethodCard {...cards} />
          </>
        }
      />
    </DashboardFrame>
  )
}
