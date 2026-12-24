"use client"

import * as React from "react"

import {
  CustomerActivityFeed,
  type CustomerActivityFeedProps,
} from "@/components/forma-ui/customer-activity-feed"
import { DealPipelineBar, type DealPipelineBarProps } from "@/components/forma-ui/deal-pipeline-bar"
import { SalesQuotaCard, type SalesQuotaCardProps } from "@/components/forma-ui/sales-quota-card"
import { CrmSidebar, type CrmSidebarProps } from "@/components/forma-ui/crm-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  RecordTable,
  StatusPill,
  type DashboardPage,
} from "@/components/forma-ui/dashboard-frame"

export type CrmDeal = {
  id: string
  name: string
  account: string
  owner: string
  stage: string
  value: number
  closeDate: string
}

export type CrmDashboardProps = DashboardPage & {
  sidebar: Omit<CrmSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  pipeline: DealPipelineBarProps
  deals: CrmDeal[]
  quota: SalesQuotaCardProps
  activity: CustomerActivityFeedProps
  currency?: string
  locale?: string
}

export function CrmDashboard({
  sidebar,
  pipeline,
  deals,
  quota,
  activity,
  currency = "USD",
  locale = "en-US",
  ...page
}: CrmDashboardProps) {
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  })

  return (
    <DashboardFrame
      data-slot="crm-dashboard"
      variant="classic"
      sidebar={CrmSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <DealPipelineBar {...pipeline} />
            <DashboardPanel title="Open deals" detail={`${deals.length} deals`}>
              <RecordTable
                label="Open deals"
                columns={["Deal", "Account", "Stage", "Value", "Owner", "Closes"]}
                rows={deals.map((deal) => ({
                  id: deal.id,
                  cells: [
                    deal.name,
                    deal.account,
                    <StatusPill key="stage" tone="info">
                      {deal.stage}
                    </StatusPill>,
                    <span key="value" className="tabular-nums">
                      {money.format(deal.value)}
                    </span>,
                    deal.owner,
                    deal.closeDate,
                  ],
                }))}
              />
            </DashboardPanel>
          </>
        }
        side={
          <>
            <SalesQuotaCard {...quota} />
            <CustomerActivityFeed {...activity} />
          </>
        }
      />
    </DashboardFrame>
  )
}
