"use client"

import * as React from "react"
import { cn } from "cn"

import { SidebarFrame, type SidebarFrameProps } from "@/components/forma-ui/sidebar-frame"
import {
  NavSections,
  ProgressCard,
  type NavSection,
  type SidebarProgress,
} from "@/components/forma-ui/sidebar-kit"
import { WorkspaceSwitcher, type WorkspaceSwitching } from "@/components/forma-ui/workspace-switcher"

export type ErpSidebarProps = SidebarFrameProps &
  WorkspaceSwitching & {
    sections: NavSection[]
    period?: SidebarProgress
  }

export function ErpSidebar({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  sections,
  period,
  className,
  ...props
}: ErpSidebarProps) {
  return (
    <SidebarFrame
      data-slot="erp-sidebar"
      className={cn("dark bg-[oklch(0.19_0.006_260)]", className)}
      header={
        <WorkspaceSwitcher
          workspaces={workspaces}
          workspaceId={workspaceId}
          onWorkspaceChange={onWorkspaceChange}
          className="flex-1 text-base"
        />
      }
      {...props}
    >
      <NavSections
        sections={sections}
        labelClassName="text-xs tracking-wide uppercase"
        className="[&_a]:min-h-9 [&_a]:py-1.5 [&_a]:text-sm [&_li_button]:min-h-9 [&_li_button]:py-1.5 [&_li_button]:text-sm"
      />
      {period && (
        <div className="group-data-collapsed/sidebar:hidden">
          <ProgressCard progress={period} />
        </div>
      )}
    </SidebarFrame>
  )
}
