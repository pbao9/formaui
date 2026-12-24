"use client"

import * as React from "react"
import { cn } from "cn"

import { Avatar } from "@/components/forma-ui/avatar"
import {
  ActionButton,
  Glyph,
  ModuleButton,
  NavSections,
  PanelToggle,
  ProgressCard,
  SidebarPanel,
  SidebarRoot,
  useCollapsed,
  useNavModule,
  type NavIcon,
  type NavModule,
  type SidebarAction,
  type SidebarNavigation,
  type SidebarProgress,
} from "@/components/forma-ui/sidebar-kit"
import { UserMenu, type User, type UserMenuAction } from "@/components/forma-ui/user-menu"

export type ModuleSidebarProps = Omit<React.ComponentProps<"div">, "children"> &
  SidebarNavigation & {
    brand: { name: string; logo: NavIcon; logoClassName?: string }
    modules: NavModule[]
    actions?: SidebarAction[]
    progress?: SidebarProgress
    user: User
    userActions: UserMenuAction[]
    collapsed?: boolean
    defaultCollapsed?: boolean
    onCollapsedChange?: (collapsed: boolean) => void
  }

export function ModuleSidebar({
  brand,
  modules,
  actions = [],
  progress,
  user,
  userActions,
  activeHref,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...props
}: ModuleSidebarProps) {
  const [collapsed, setCollapsed] = useCollapsed(controlled, defaultCollapsed, onCollapsedChange)
  const [current, setCurrent] = useNavModule(modules, activeHref)

  return (
    <SidebarRoot
      data-slot="module-sidebar"
      activeHref={activeHref}
      className={cn("bg-background", className)}
      {...props}
    >
      <div className="flex w-16 shrink-0 flex-col items-center gap-3 py-3">
        <Glyph
          icon={brand.logo}
          className={cn("size-10 rounded-xl p-2", brand.logoClassName)}
        />
        <span aria-hidden className="h-px w-3 bg-foreground/20" />
        {collapsed && <PanelToggle collapsed onCollapsedChange={setCollapsed} />}
        <div
          role="group"
          aria-label={`${brand.name} modules`}
          className="flex min-h-0 flex-1 flex-col items-center gap-4 overflow-y-auto"
        >
          {modules.map((module) => (
            <ModuleButton
              key={module.id}
              module={module}
              active={module.id === current.id}
              onSelect={() => {
                setCollapsed(false)
                setCurrent(module.id)
              }}
              className="border border-transparent bg-foreground/4 group-aria-pressed/module:border-emerald-600 group-aria-pressed/module:bg-emerald-500/10"
            />
          ))}
        </div>
        {actions.map((action) => (
          <ActionButton key={action.label} action={action} side="right" />
        ))}
        <UserMenu user={user} actions={userActions} side="top" align="start" className="rounded-xl">
          <Avatar aria-hidden name={user.name} src={user.avatar} />
        </UserMenu>
      </div>
      <SidebarPanel open={!collapsed} className="my-2 mr-2 h-[calc(100%-1rem)] rounded-2xl border">
        <div className="flex h-15 shrink-0 items-center gap-1.5 border-b pr-3 pl-5 text-[0.9375rem]">
          <span className="text-muted-foreground">{brand.name} /</span>
          <span className="min-w-0 flex-1 truncate font-medium">{current.label}</span>
          <PanelToggle collapsed={false} onCollapsedChange={setCollapsed} />
        </div>
        <NavSections sections={current.sections} aria-label={current.label} className="pt-3" />
        {progress && <ProgressCard progress={progress} />}
      </SidebarPanel>
    </SidebarRoot>
  )
}
