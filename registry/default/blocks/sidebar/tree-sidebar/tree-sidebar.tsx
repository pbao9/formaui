"use client"

import * as React from "react"
import { cn } from "cn"

import { Avatar } from "@/components/forma-ui/avatar"
import {
  ActionButton,
  Glyph,
  NavSections,
  SidebarRoot,
  useCollapsed,
  type NavIcon,
  type NavItem,
  type NavSection,
  type SidebarNavigation,
} from "@/components/forma-ui/sidebar-kit"
import { UserMenu, type User, type UserMenuAction } from "@/components/forma-ui/user-menu"

export type TreeSidebarProps = Omit<React.ComponentProps<"div">, "children"> &
  SidebarNavigation & {
    brand: { name: string; logo: NavIcon }
    sections: NavSection[]
    support?: NavItem[]
    user: User
    userActions: UserMenuAction[]
    collapsible?: boolean
    collapsed?: boolean
    defaultCollapsed?: boolean
    onCollapsedChange?: (collapsed: boolean) => void
  }

export function TreeSidebar({
  brand,
  sections,
  support,
  user,
  userActions,
  collapsible = true,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...props
}: TreeSidebarProps) {
  const [collapsed, setCollapsed] = useCollapsed(controlled, defaultCollapsed, onCollapsedChange)

  return (
    <SidebarRoot
      data-slot="tree-sidebar"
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
          "flex shrink-0 items-center gap-2.5 px-5 pt-4 pb-3",
          collapsed && "flex-col px-3"
        )}
      >
        <Glyph icon={brand.logo} className="size-7" />
        <span className={cn("min-w-0 flex-1 truncate font-serif text-xl", collapsed && "sr-only")}>
          {brand.name}
        </span>
        {collapsible && (
          <ActionButton
            side={collapsed ? "right" : "bottom"}
            action={{
              label: collapsed ? "Expand sidebar" : "Collapse sidebar",
              icon: collapsed ? "tabler:chevrons-right" : "tabler:chevrons-left",
              onSelect: () => setCollapsed(!collapsed),
            }}
            className="border bg-card shadow-sm shadow-black/5"
          />
        )}
      </div>
      <NavSections sections={sections} />
      {support && (
        <NavSections sections={[{ items: support }]} aria-label="Support" className="flex-none" />
      )}
      <div className="shrink-0 border-t p-3">
        <UserMenu
          user={user}
          actions={userActions}
          side="top"
          align="start"
          className={cn(
            "flex w-full items-center gap-3 rounded-xl text-left hover:bg-foreground/4",
            !collapsed && "border p-2 shadow-sm shadow-black/5"
          )}
        >
          <Avatar aria-hidden name={user.name} src={user.avatar} />
          <span className={cn("min-w-0 flex-1", collapsed && "hidden")}>
            <span className="block truncate text-sm font-medium">{user.name}</span>
            <span className="block truncate text-sm text-muted-foreground">{user.email}</span>
          </span>
        </UserMenu>
      </div>
    </SidebarRoot>
  )
}
