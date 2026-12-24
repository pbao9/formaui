"use client"

import * as React from "react"
import { cn } from "cn"

import {
  SidebarButton,
  SidebarFrame,
  type SidebarFrameProps,
} from "@/components/forma-ui/sidebar-frame"
import { NavSections, type NavSection } from "@/components/forma-ui/sidebar-kit"

export type LogSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  services: { label: string; href: string; status: "healthy" | "degraded" | "down" }[]
  servicesLabel?: string
  onSearch?: () => void
}

const serviceColors = {
  healthy: "bg-emerald-400",
  degraded: "bg-amber-400",
  down: "bg-red-500",
}

export function LogSidebar({
  sections,
  services,
  servicesLabel = "Services",
  onSearch,
  className,
  ...props
}: LogSidebarProps) {
  const monitored: NavSection = {
    label: servicesLabel,
    items: services.map(({ label, href, status }) => ({
      label: `${label}, ${status}`,
      href,
      icon: <span className={cn("size-2.5 rounded-full", serviceColors[status])} />,
    })),
  }

  return (
    <SidebarFrame data-slot="log-sidebar" className={cn("dark bg-[oklch(0.2_0.02_280)]", className)} {...props}>
      {onSearch && (
        <SidebarButton label="Search logs" icon="solar:magnifer-linear" onSelect={onSearch} />
      )}
      <NavSections sections={[...sections, monitored]} />
    </SidebarFrame>
  )
}
