"use client"

import * as React from "react"
import { cn } from "cn"

import {
  SidebarButton,
  SidebarFrame,
  type SidebarFrameProps,
} from "@/components/forma-ui/sidebar-frame"
import { NavSections, type NavSection } from "@/components/forma-ui/sidebar-kit"

export type FintechSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  balance: number
  balanceLabel?: string
  currency?: string
  locale?: string
  onSend?: () => void
}

export function FintechSidebar({
  sections,
  balance,
  balanceLabel = "Available balance",
  currency = "USD",
  locale = "en-US",
  onSend,
  className,
  ...props
}: FintechSidebarProps) {
  return (
    <SidebarFrame data-slot="fintech-sidebar" className={cn("dark bg-[oklch(0.23_0.04_165)]", className)} {...props}>
      {onSend && (
        <SidebarButton label="Send money" icon="solar:plain-linear" onSelect={onSend} />
      )}
      <NavSections sections={sections} />
      <div className="mx-3 mb-3 shrink-0 rounded-xl bg-foreground/7 p-3 group-data-collapsed/sidebar:hidden">
        <p className="text-sm text-muted-foreground">{balanceLabel}</p>
        <p className="text-xl font-semibold tabular-nums">
          {new Intl.NumberFormat(locale, { style: "currency", currency }).format(balance)}
        </p>
      </div>
    </SidebarFrame>
  )
}
