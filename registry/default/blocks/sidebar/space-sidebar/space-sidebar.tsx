"use client"

import * as React from "react"
import { cn } from "cn"

import {
  ActionButton,
  Glyph,
  ModuleButton,
  NavSections,
  PanelToggle,
  SidebarLink,
  SidebarPanel,
  SidebarRoot,
  sidebarFocus,
  useCollapsed,
  useNavModule,
  type NavModule,
  type SidebarAction,
  type SidebarNavigation,
} from "@/components/forma-ui/sidebar-kit"
import { WorkspaceSwitcher, type WorkspaceSwitching } from "@/components/forma-ui/workspace-switcher"

export type SpaceSidebarProps = Omit<React.ComponentProps<"div">, "children"> &
  SidebarNavigation &
  WorkspaceSwitching & {
    modules: NavModule[]
    actions?: SidebarAction[]
    createAction?: SidebarAction
    upgrade?: { badge?: string; title: string; description: string; action: SidebarAction }
    collapsed?: boolean
    defaultCollapsed?: boolean
    onCollapsedChange?: (collapsed: boolean) => void
  }

export function SpaceSidebar({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  modules,
  actions = [],
  createAction,
  upgrade,
  activeHref,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...props
}: SpaceSidebarProps) {
  const [collapsed, setCollapsed] = useCollapsed(controlled, defaultCollapsed, onCollapsedChange)
  const [current, setCurrent] = useNavModule(modules, activeHref)

  return (
    <SidebarRoot
      data-slot="space-sidebar"
      activeHref={activeHref}
      className={cn("flex-col bg-background", className)}
      {...props}
    >
      <div className="flex h-16 w-0 min-w-full shrink-0 items-center px-2">
        <WorkspaceSwitcher
          workspaces={workspaces}
          workspaceId={workspaceId}
          onWorkspaceChange={onWorkspaceChange}
          indicator="tabler:chevron-down"
          indicatorClassName={cn(
            "size-6 rounded-md border bg-card p-1",
            collapsed && "hidden"
          )}
          className={cn(collapsed && "[&>span:nth-child(2)]:sr-only")}
        />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-16 shrink-0 flex-col items-center gap-1 pb-3">
          {collapsed && <PanelToggle collapsed onCollapsedChange={setCollapsed} />}
          <div
            role="group"
            aria-label="Areas"
            className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto"
          >
            {modules.map((module) => (
              <ModuleButton
                key={module.id}
                labelled
                module={module}
                active={module.id === current.id}
                onSelect={() => {
                  setCollapsed(false)
                  setCurrent(module.id)
                }}
              />
            ))}
          </div>
          {actions.map((action) => (
            <ActionButton key={action.label} action={action} side="right" />
          ))}
        </div>
        <SidebarPanel open={!collapsed} className="rounded-tl-2xl border-t border-l">
          <div className="flex shrink-0 items-center pt-3 pr-3 pl-5">
            <p className="min-w-0 flex-1 truncate text-lg font-medium">{current.label}</p>
            <PanelToggle collapsed={false} onCollapsedChange={setCollapsed} />
          </div>
          {createAction && (
            <div className="shrink-0 px-3 pt-2 pb-1">
              <SidebarLink
                item={createAction}
                className={cn(
                  "flex h-11 w-full items-center gap-3 rounded-xl border bg-card pr-1.5 pl-3 text-sm font-medium shadow-sm shadow-black/5 transition-colors hover:bg-foreground/4",
                  sidebarFocus
                )}
              >
                {createAction.icon && <Glyph icon={createAction.icon} />}
                <span className="flex-1 truncate text-left">{createAction.label}</span>
                <Glyph icon="tabler:plus" className="size-7 rounded-lg bg-foreground/5 p-1.5" />
              </SidebarLink>
            </div>
          )}
          <NavSections
            sections={current.sections}
            aria-label={current.label}
            labelClassName="uppercase"
          />
          {upgrade && (
            <div className="m-3 shrink-0 rounded-xl bg-foreground/4 p-3 text-sm">
              {upgrade.badge && (
                <span className="rounded bg-foreground/12 px-1.5 py-0.5 text-xs">
                  {upgrade.badge}
                </span>
              )}
              <p className="mt-2 font-medium">{upgrade.title}</p>
              <p className="text-muted-foreground">{upgrade.description}</p>
              <SidebarLink
                item={upgrade.action}
                className={cn(
                  "mt-3 flex h-9 w-full items-center justify-center rounded-lg bg-foreground font-medium text-background transition-colors hover:bg-foreground/85 focus-visible:outline-offset-2",
                  sidebarFocus
                )}
              >
                {upgrade.action.label}
              </SidebarLink>
            </div>
          )}
        </SidebarPanel>
      </div>
    </SidebarRoot>
  )
}
