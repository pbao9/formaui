"use client"

import * as React from "react"

import {
  SidebarButton,
  SidebarFrame,
  type SidebarFrameProps,
} from "@/components/forma-ui/sidebar-frame"
import { NavSections, type NavSection } from "@/components/forma-ui/sidebar-kit"

export type FinanceSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  runway: { months: number; target: number }
  onNewInvoice?: () => void
}

export function FinanceSidebar({
  sections,
  runway,
  onNewInvoice,
  className,
  ...props
}: FinanceSidebarProps) {
  return (
    <SidebarFrame data-slot="finance-sidebar" className={className} {...props}>
      {onNewInvoice && (
        <SidebarButton label="New invoice" icon="solar:add-circle-linear" onSelect={onNewInvoice} />
      )}
      <NavSections sections={sections} />
      <div className="mx-3 mb-3 shrink-0 rounded-xl bg-foreground/5 p-3 group-data-collapsed/sidebar:hidden">
        <p className="text-sm text-muted-foreground">Cash runway</p>
        <p className="text-xl font-semibold tabular-nums">{runway.months} months</p>
        <div aria-hidden className="mt-2.5 h-2 overflow-hidden rounded-full bg-foreground/10">
          <div
            className="h-full rounded-full bg-amber-500"
            style={{ width: `${Math.min(100, (runway.months / runway.target) * 100)}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">Target {runway.target} months</p>
      </div>
    </SidebarFrame>
  )
}
