"use client"

import * as React from "react"
import { cn } from "cn"

import {
  SidebarButton,
  SidebarFrame,
  type SidebarFrameProps,
} from "@/components/forma-ui/sidebar-frame"
import { NavSections, type NavSection } from "@/components/forma-ui/sidebar-kit"

export type CrmStage = {
  label: string
  href: string
  deals: number
  value: number
  color: string
}

export type CrmSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  stages: CrmStage[]
  stagesLabel?: string
  currency?: string
  locale?: string
  onSearch?: () => void
}

export function CrmSidebar({
  sections,
  stages,
  stagesLabel = "Pipeline",
  currency = "USD",
  locale = "en-US",
  onSearch,
  className,
  ...props
}: CrmSidebarProps) {
  const total = stages.reduce((sum, { value }) => sum + value, 0)
  const pipeline: NavSection = {
    label: stagesLabel,
    items: stages.map(({ label, href, deals, color }) => ({
      label,
      href,
      badge: deals,
      icon: <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />,
    })),
  }

  return (
    <SidebarFrame
      data-slot="crm-sidebar"
      className={cn("dark bg-[oklch(0.24_0.05_275)]", className)}
      {...props}
    >
      {onSearch && (
        <SidebarButton label="Search contacts and deals" icon="solar:magnifer-linear" onSelect={onSearch} />
      )}
      <NavSections sections={[...sections, pipeline]} />
      <div className="mx-3 mb-3 shrink-0 rounded-xl bg-foreground/7 p-3 group-data-collapsed/sidebar:hidden">
        <p className="text-sm text-muted-foreground">Open pipeline</p>
        <p className="text-xl font-semibold tabular-nums">
          {new Intl.NumberFormat(locale, {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
          }).format(total)}
        </p>
        <div aria-hidden className="mt-2.5 flex h-2 gap-0.5 overflow-hidden rounded-full">
          {stages.map(({ label, value, color }) => (
            <span key={label} style={{ flexGrow: value, backgroundColor: color }} />
          ))}
        </div>
      </div>
    </SidebarFrame>
  )
}
