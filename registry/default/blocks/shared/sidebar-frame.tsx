"use client"

import * as React from "react"
import { cn } from "cn"

import { Avatar } from "@/components/forma-ui/avatar"
import {
  Glyph,
  Hint,
  PanelToggle,
  SidebarRoot,
  sidebarFocus,
  useCollapsed,
  type NavIcon,
  type SidebarNavigation,
} from "@/components/forma-ui/sidebar-kit"
import { UserMenu, type User, type UserMenuAction } from "@/components/forma-ui/user-menu"

export type SidebarBrand = {
  name: string
  detail?: string
  logo: NavIcon
  logoClassName?: string
}

export type SidebarFrameProps = Omit<React.ComponentProps<"div">, "children"> &
  SidebarNavigation & {
    brand: SidebarBrand
    user: User
    userActions: UserMenuAction[]
    collapsible?: boolean
    collapsed?: boolean
    defaultCollapsed?: boolean
    onCollapsedChange?: (collapsed: boolean) => void
  }

export function SidebarFrame({
  brand,
  user,
  userActions,
  header,
  collapsible = true,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  children,
  ...props
}: SidebarFrameProps & { header?: React.ReactNode; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useCollapsed(controlled, defaultCollapsed, onCollapsedChange)

  return (
    <SidebarRoot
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
          collapsed && "flex-col gap-2"
        )}
      >
        {header ?? (
          <div className={cn("flex min-w-0 items-center gap-3", !collapsed && "flex-1 pl-2")}>
            <Glyph
              icon={brand.logo}
              className={cn("size-9 rounded-lg p-1.5", brand.logoClassName)}
            />
            <span className={cn("min-w-0", collapsed && "sr-only")}>
              <span className="block truncate leading-5 font-semibold">{brand.name}</span>
              {brand.detail && (
                <span className="block truncate text-xs text-muted-foreground">{brand.detail}</span>
              )}
            </span>
          </div>
        )}
        {collapsible && <PanelToggle collapsed={collapsed} onCollapsedChange={setCollapsed} />}
      </div>
      {children}
      <div className="shrink-0 border-t p-3">
        <UserMenu
          user={user}
          actions={userActions}
          side="top"
          align="start"
          className={cn(
            "flex items-center gap-3 rounded-lg text-left",
            !collapsed && "w-full p-1.5 hover:bg-foreground/5"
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

export function SidebarButton({
  label,
  icon,
  onSelect,
  className,
}: {
  label: string
  icon: NavIcon
  onSelect: () => void
  className?: string
}) {
  return (
    <div className="shrink-0 px-3 py-1.5">
      <Hint label={label}>
        <button
          type="button"
          onClick={onSelect}
          className={cn(
            "flex h-10 w-full items-center gap-3 rounded-lg border px-3 text-sm transition-colors hover:bg-foreground/5",
            sidebarFocus,
            className
          )}
        >
          <Glyph icon={icon} />
          <span className="truncate group-data-collapsed/sidebar:sr-only">{label}</span>
        </button>
      </Hint>
    </div>
  )
}
