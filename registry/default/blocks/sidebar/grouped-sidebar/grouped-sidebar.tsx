"use client"

import * as React from "react"
import { cn } from "cn"

import {
  Glyph,
  NavSections,
  PanelToggle,
  SidebarLink,
  SidebarRoot,
  sidebarFocus,
  useCollapsed,
  type NavIcon,
  type NavSection,
  type SidebarNavigation,
} from "@/components/forma-ui/sidebar-kit"
import { WorkspaceSwitcher, type WorkspaceSwitching } from "@/components/forma-ui/workspace-switcher"

export type GroupedSidebarPlan = {
  name: string
  badge: string
  icon: NavIcon
  iconClassName?: string
  href?: string
  onSelect?: () => void
}

export type GroupedSidebarProps = Omit<React.ComponentProps<"div">, "children"> &
  SidebarNavigation &
  WorkspaceSwitching & {
    sections: NavSection[]
    support?: NavSection
    plan?: GroupedSidebarPlan
    collapsible?: boolean
    collapsed?: boolean
    defaultCollapsed?: boolean
    onCollapsedChange?: (collapsed: boolean) => void
  }

export function GroupedSidebar({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  sections,
  support,
  plan,
  collapsible = true,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...props
}: GroupedSidebarProps) {
  const [collapsed, setCollapsed] = useCollapsed(controlled, defaultCollapsed, onCollapsedChange)

  return (
    <SidebarRoot
      data-slot="grouped-sidebar"
      collapsed={collapsed}
      onExpand={() => setCollapsed(false)}
      className={cn(
        "flex-col bg-card transition-[width] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        collapsed ? "w-17" : "w-72",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex shrink-0 items-center gap-1 px-3 pt-4 pb-2",
          collapsed && "flex-col px-0"
        )}
      >
        <WorkspaceSwitcher
          workspaces={workspaces}
          workspaceId={workspaceId}
          onWorkspaceChange={onWorkspaceChange}
          className={cn("font-serif", !collapsed && "flex-1")}
        />
        {collapsible && <PanelToggle collapsed={collapsed} onCollapsedChange={setCollapsed} />}
      </div>
      <NavSections
        sections={sections}
        labelClassName="font-mono text-xs tracking-widest uppercase"
      />
      {support && (
        <NavSections sections={[support]} aria-label={support.label} className="flex-none" />
      )}
      {plan && (
        <div className="shrink-0 p-3">
          <SidebarLink
            item={{ label: plan.name, href: plan.href, onSelect: plan.onSelect }}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl text-left transition-colors hover:bg-foreground/4",
              !collapsed && "border p-1.5 pr-4",
              sidebarFocus
            )}
          >
            <Glyph icon={plan.icon} className={cn("size-11 rounded-lg p-2.5", plan.iconClassName)} />
            <span
              className={cn("min-w-0 flex-1 truncate text-lg font-medium", collapsed && "sr-only")}
            >{plan.name}</span>
            <span className="rounded-md bg-linear-to-r from-blue-700 to-violet-700 px-2.5 py-1 text-sm font-medium text-white group-data-collapsed/sidebar:hidden">
              {plan.badge}
            </span>
          </SidebarLink>
        </div>
      )}
    </SidebarRoot>
  )
}
