"use client"

import * as React from "react"
import { cn } from "cn"

import {
  ActionButton,
  Glyph,
  ModuleButton,
  NavSections,
  PanelToggle,
  ProgressCard,
  SidebarLink,
  SidebarPanel,
  SidebarRoot,
  sidebarFocus,
  useCollapsed,
  useNavModule,
  type NavIcon,
  type NavModule,
  type NavSection,
  type SidebarAction,
  type SidebarNavigation,
  type SidebarProgress,
} from "@/components/forma-ui/sidebar-kit"

export type ProjectSidebarProps = Omit<React.ComponentProps<"div">, "children"> &
  SidebarNavigation & {
    brand: { name: string; logo: NavIcon; logoClassName?: string }
    modules: NavModule[]
    actions?: SidebarAction[]
    createAction?: SidebarAction
    filterAction?: SidebarAction
    suggestions?: NavSection
    trial?: SidebarProgress
    collapsed?: boolean
    defaultCollapsed?: boolean
    onCollapsedChange?: (collapsed: boolean) => void
  }

export function ProjectSidebar({
  brand,
  modules,
  actions = [],
  createAction,
  filterAction,
  suggestions,
  trial,
  activeHref,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...props
}: ProjectSidebarProps) {
  const [collapsed, setCollapsed] = useCollapsed(controlled, defaultCollapsed, onCollapsedChange)
  const [current, setCurrent] = useNavModule(modules, activeHref)

  return (
    <SidebarRoot
      data-slot="project-sidebar"
      activeHref={activeHref}
      className={cn("bg-background", className)}
      {...props}
    >
      <div className="flex w-16 shrink-0 flex-col items-center gap-3 py-3">
        <Glyph icon={brand.logo} className={cn("size-10 rounded-xl p-2", brand.logoClassName)} />
        {collapsed && <PanelToggle collapsed onCollapsedChange={setCollapsed} />}
        <div
          role="group"
          aria-label={`${brand.name} areas`}
          className="flex min-h-0 flex-1 flex-col items-center gap-1.5 overflow-y-auto pt-1"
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
              className="group-aria-pressed/module:bg-card group-aria-pressed/module:text-primary"
            />
          ))}
        </div>
        {actions.map((action) => (
          <ActionButton key={action.label} action={action} side="right" />
        ))}
      </div>
      <SidebarPanel open={!collapsed} className="my-2 mr-2 h-[calc(100%-1rem)] rounded-2xl border">
        <p className="flex h-12 shrink-0 items-center gap-1.5 border-b px-5 text-[0.9375rem]">
          <span className="text-muted-foreground">{brand.name} /</span>
          <span className="truncate">{current.label}</span>
        </p>
        <div className="flex shrink-0 items-center gap-0.5 pt-2 pr-3 pl-5">
          <p className="min-w-0 flex-1 truncate font-semibold">{current.label}</p>
          {filterAction && <ActionButton action={filterAction} />}
          <PanelToggle collapsed={false} onCollapsedChange={setCollapsed} />
        </div>
        {createAction && (
          <div className="shrink-0 px-3 pt-2 pb-1">
            <SidebarLink
              item={createAction}
              className={cn(
                "flex h-10 w-full items-center gap-2 rounded-lg border px-3 text-[0.9375rem] font-medium transition-colors hover:bg-foreground/4",
                sidebarFocus
              )}
            >
              <Glyph icon={createAction.icon ?? "tabler:plus"} className="size-4.5" />
              {createAction.label}
            </SidebarLink>
          </div>
        )}
        <NavSections
          sections={suggestions ? [...current.sections, suggestions] : current.sections}
          aria-label={current.label}
          labelClassName="text-xs tracking-wide uppercase"
        />
        {trial && <ProgressCard progress={trial} />}
      </SidebarPanel>
    </SidebarRoot>
  )
}
