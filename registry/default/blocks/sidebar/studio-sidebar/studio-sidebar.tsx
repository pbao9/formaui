"use client"

import * as React from "react"
import { cn } from "cn"

import { Avatar } from "@/components/forma-ui/avatar"
import {
  ActionButton,
  Glyph,
  NavSections,
  PanelToggle,
  ProgressRing,
  SidebarLink,
  SidebarRoot,
  sidebarFocus,
  useCollapsed,
  type NavItem,
  type NavSection,
  type SidebarAction,
  type SidebarNavigation,
} from "@/components/forma-ui/sidebar-kit"
import { UserMenu, type User, type UserMenuAction } from "@/components/forma-ui/user-menu"
import { WorkspaceSwitcher, type WorkspaceSwitching } from "@/components/forma-ui/workspace-switcher"

export type StudioSidebarProps = Omit<React.ComponentProps<"div">, "children"> &
  SidebarNavigation &
  WorkspaceSwitching & {
    actions?: SidebarAction[]
    shortcuts?: NavItem[]
    sections: NavSection[]
    support?: NavItem[]
    usage?: { label: string; value: number }
    user: User & { role?: string }
    userActions: UserMenuAction[]
    collapsible?: boolean
    collapsed?: boolean
    defaultCollapsed?: boolean
    onCollapsedChange?: (collapsed: boolean) => void
  }

export function StudioSidebar({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  actions = [],
  shortcuts = [],
  sections,
  support,
  usage,
  user,
  userActions,
  activeHref,
  collapsible = true,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...props
}: StudioSidebarProps) {
  const [collapsed, setCollapsed] = useCollapsed(controlled, defaultCollapsed, onCollapsedChange)

  return (
    <SidebarRoot
      data-slot="studio-sidebar"
      activeHref={activeHref}
      collapsed={collapsed}
      onExpand={() => setCollapsed(false)}
      className={cn(
        "flex-col bg-background transition-[width] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        collapsed ? "w-17" : "w-76",
        className
      )}
      {...props}
    >
      <div className={cn("flex shrink-0 items-center px-3 pt-4 pb-2", collapsed && "flex-col")}>
        <WorkspaceSwitcher
          workspaces={workspaces}
          workspaceId={workspaceId}
          onWorkspaceChange={onWorkspaceChange}
        />
        <div className={cn("ml-auto flex", collapsed && "ml-0 flex-col")}>
          {actions.map((action) => (
            <ActionButton
              key={action.label}
              action={action}
              side={collapsed ? "right" : "bottom"}
            />
          ))}
          {collapsible && (
            <PanelToggle collapsed={collapsed} onCollapsedChange={setCollapsed} />
          )}
        </div>
      </div>
      {shortcuts.length > 0 && (
        <nav aria-label="Shortcuts" className="shrink-0 px-3 py-1">
          {collapsed ? (
            <NavSections sections={[{ items: shortcuts }]} aria-label="Shortcuts" className="p-0" />
          ) : (
            <ul className="flex gap-1">
              {shortcuts.map((item) => {
                const active = item.href === activeHref
                const icon = (active && item.activeIcon) || item.icon
                return (
                  <li key={item.label}>
                    <SidebarLink
                      item={item}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center gap-2 rounded-full px-3.5 text-[0.9375rem] text-foreground/75 transition-colors hover:bg-foreground/4 aria-[current=page]:bg-foreground/7 aria-[current=page]:font-medium aria-[current=page]:text-foreground",
                        sidebarFocus
                      )}
                    >
                      {icon && <Glyph icon={icon} />}
                      {item.label}
                    </SidebarLink>
                  </li>
                )
              })}
            </ul>
          )}
        </nav>
      )}
      <NavSections sections={sections} />
      {usage && !collapsed && (
        <div className="mx-3 my-1 flex shrink-0 items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm shadow-md shadow-black/5">
          <ProgressRing value={usage.value} className="size-7 text-red-600" />
          <span className="min-w-0 flex-1 truncate font-medium">{usage.label}</span>
          <span className="tabular-nums">{Math.round(usage.value)}%</span>
        </div>
      )}
      {support && (
        <NavSections sections={[{ items: support }]} aria-label="Support" className="flex-none" />
      )}
      <div className="shrink-0 px-3 pt-1 pb-3">
        <UserMenu
          user={user}
          actions={userActions}
          side="top"
          align="start"
          className={cn(
            "flex w-full items-center gap-3 rounded-xl text-left",
            !collapsed && "bg-foreground/6 p-2.5 hover:bg-foreground/9"
          )}
        >
          <Avatar aria-hidden name={user.name} src={user.avatar} />
          <span className={cn("min-w-0 flex-1", collapsed && "hidden")}>
            <span className="block truncate text-sm font-medium">{user.name}</span>
            <span className="block truncate text-sm text-muted-foreground">
              {user.role ?? user.email}
            </span>
          </span>
          {!collapsed && <Glyph icon="tabler:dots" className="mr-1 text-muted-foreground" />}
        </UserMenu>
      </div>
    </SidebarRoot>
  )
}
