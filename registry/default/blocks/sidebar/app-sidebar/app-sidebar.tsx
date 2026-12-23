"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown, PanelLeft } from "lucide-react"
import { Collapsible, Tooltip } from "radix-ui"

export type SidebarItem = {
  label: string
  href?: string
  icon?: React.ReactNode
  badge?: React.ReactNode
  items?: SidebarItem[]
}

export type SidebarSection = {
  label?: string
  action?: React.ReactNode
  items: SidebarItem[]
}

const variants = {
  solid: "border-r bg-card text-card-foreground",
  floating: "rounded-2xl border bg-card text-card-foreground shadow-lg shadow-black/5",
  glass: "glass rounded-3xl text-foreground",
  plain: "text-foreground",
}

export type AppSidebarProps = Omit<React.ComponentProps<"div">, "children"> & {
  sections: SidebarSection[]
  activeHref?: string
  header?: React.ReactNode
  footer?: React.ReactNode
  variant?: keyof typeof variants
  collapsible?: boolean
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  linkComponent?: React.ElementType
  onNavigate?: (item: SidebarItem, event: React.MouseEvent) => void
}

type SidebarContextValue = Pick<AppSidebarProps, "activeHref" | "onNavigate"> & {
  collapsed: boolean
  expand: () => void
  Link: React.ElementType
}

const SidebarContext = React.createContext<SidebarContextValue>({
  collapsed: false,
  expand: () => {},
  Link: "a",
})

const containsHref = (item: SidebarItem, href: string | undefined): boolean =>
  href !== undefined &&
  (item.href === href || Boolean(item.items?.some((child) => containsHref(child, href))))

const rowClass =
  "relative flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&>svg]:size-5 [&>svg]:shrink-0"

const idleClass = "text-foreground/80 hover:bg-foreground/6 hover:text-foreground"

function Hint({
  label,
  enabled,
  children,
}: {
  label: string
  enabled: boolean
  children: React.ReactElement
}) {
  return (
    <Tooltip.Root>
      {React.createElement(Tooltip.Trigger, { asChild: true }, children)}
      {enabled && (
        <Tooltip.Portal>
          <Tooltip.Content
            side="right"
            sideOffset={10}
            className="z-50 animate-in rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background duration-150 fade-in-0 zoom-in-95 motion-reduce:animate-none"
          >
            {label}
          </Tooltip.Content>
        </Tooltip.Portal>
      )}
    </Tooltip.Root>
  )
}

function RowContent({ item, nested }: { item: SidebarItem; nested: boolean }) {
  const { collapsed } = React.use(SidebarContext)

  return (
    <>
      {item.icon ??
        (!nested && (
          <span
            aria-hidden
            className="grid size-5 shrink-0 place-items-center text-xs font-semibold uppercase"
          >
            {item.label.charAt(0)}
          </span>
        ))}
      <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{item.label}</span>
      {item.badge !== undefined && (
        <>
          <span
            className={cn(
              "shrink-0 text-xs font-medium tabular-nums opacity-80",
              collapsed && "sr-only"
            )}
          >
            {item.badge}
          </span>
          {collapsed && (
            <span
              aria-hidden
              className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
            />
          )}
        </>
      )}
    </>
  )
}

function SidebarEntry({ item, nested = false }: { item: SidebarItem; nested?: boolean }) {
  const { activeHref, collapsed, expand, Link, onNavigate } = React.use(SidebarContext)
  const [toggled, setToggled] = React.useState<boolean | null>(null)
  const containsActive = containsHref(item, activeHref)

  if (item.items) {
    return (
      <li>
        <Collapsible.Root
          open={!collapsed && (toggled ?? containsActive)}
          onOpenChange={(next) => {
            setToggled(next)
            if (collapsed) expand()
          }}
        >
          <Hint label={item.label} enabled={collapsed}>
            <Collapsible.Trigger
              className={cn(
                "group/trigger",
                rowClass,
                idleClass,
                containsActive && "font-medium text-foreground",
                containsActive && collapsed && "bg-primary/10 text-primary"
              )}
            >
              <RowContent item={item} nested={nested} />
              {!collapsed && (
                <ChevronDown
                  aria-hidden
                  className="size-4! opacity-70 transition-transform group-aria-expanded/trigger:rotate-180"
                />
              )}
            </Collapsible.Trigger>
          </Hint>
          <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
            <ul className="mt-0.5 ml-5.5 space-y-0.5 border-l pl-2.5">
              {item.items.map((child) => (
                <SidebarEntry key={child.href ?? child.label} item={child} nested />
              ))}
            </ul>
          </Collapsible.Content>
        </Collapsible.Root>
      </li>
    )
  }

  const active = item.href !== undefined && item.href === activeHref

  return (
    <li>
      <Hint label={item.label} enabled={collapsed}>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          onClick={(event: React.MouseEvent) => onNavigate?.(item, event)}
          className={cn(rowClass, active ? "bg-primary/10 font-medium text-primary" : idleClass)}
        >
          <RowContent item={item} nested={nested} />
        </Link>
      </Hint>
    </li>
  )
}

export function AppSidebar({
  sections,
  activeHref,
  header,
  footer,
  variant = "solid",
  collapsible = true,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  linkComponent = "a",
  onNavigate,
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: AppSidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = React.useState(defaultCollapsed)
  const collapsed = controlledCollapsed ?? internalCollapsed

  const changeCollapsed = (next: boolean) => {
    setInternalCollapsed(next)
    onCollapsedChange?.(next)
  }

  return (
    <SidebarContext
      value={{
        activeHref,
        collapsed,
        expand: () => changeCollapsed(false),
        Link: linkComponent,
        onNavigate,
      }}
    >
      <Tooltip.Provider delayDuration={150}>
        <div
          data-slot="app-sidebar"
          data-collapsed={collapsed || undefined}
          className={cn(
            "group/sidebar flex h-full shrink-0 flex-col transition-[width] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)]",
            collapsed ? "w-17" : "w-64",
            variants[variant],
            className
          )}
          {...props}
        >
          {header && <div className="shrink-0 px-3 pt-3">{header}</div>}
          <nav
            aria-label={ariaLabel}
            className="min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto p-3"
          >
            {sections.map((section, index) => (
              <div key={section.label ?? index}>
                {section.label && (
                  <div
                    className={cn(
                      "flex min-h-8 items-center justify-between pl-3",
                      collapsed && "sr-only"
                    )}
                  >
                    <p className="truncate text-xs font-medium text-muted-foreground">
                      {section.label}
                    </p>
                    {!collapsed && section.action}
                  </div>
                )}
                <ul className="space-y-0.5">
                  {section.items.map((item) => (
                    <SidebarEntry key={item.href ?? item.label} item={item} />
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          {(footer || collapsible) && (
            <div className="shrink-0 space-y-0.5 border-t border-foreground/10 p-3">
              {collapsible && (
                <Hint label="Expand sidebar" enabled={collapsed}>
                  <button
                    type="button"
                    aria-expanded={!collapsed}
                    onClick={() => changeCollapsed(!collapsed)}
                    className={cn(rowClass, idleClass)}
                  >
                    <PanelLeft aria-hidden />
                    <span className={cn("truncate", collapsed && "sr-only")}>
                      {collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    </span>
                  </button>
                </Hint>
              )}
              {footer}
            </div>
          )}
        </div>
      </Tooltip.Provider>
    </SidebarContext>
  )
}
