"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/forma-ui/tooltip"

export type SidebarItem = {
  label: string
  href?: string
  icon?: React.ReactNode
  badge?: string | number
  items?: SidebarItem[]
}

export type SidebarSection = {
  title?: string
  items: SidebarItem[]
}

export type CollapsibleSidebarProps = Omit<React.ComponentProps<"aside">, "children"> & {
  sections: SidebarSection[]
  activeHref?: string
  header?: React.ReactNode
  footer?: React.ReactNode
  variant?: "solid" | "floating" | "glass"
  collapsible?: boolean
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  linkComponent?: React.ElementType
  onNavigate?: (href: string, event: React.MouseEvent) => void
}

type SidebarState = {
  activeHref?: string
  collapsed: boolean
  expand: () => void
  linkComponent: React.ElementType
  onNavigate?: (href: string, event: React.MouseEvent) => void
}

const SidebarContext = React.createContext<SidebarState | null>(null)

const variants = {
  solid: "border-r bg-card",
  floating: "rounded-2xl border bg-card shadow-lg",
  glass: "glass rounded-2xl",
}

const rowClass =
  "flex h-10 w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left text-sm text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:h-9 [&_svg]:size-4.5 [&_svg]:shrink-0"

const activeClass = "bg-primary/12 font-medium text-primary hover:bg-primary/12 hover:text-primary"

const containsHref = (item: SidebarItem, href?: string): boolean =>
  href !== undefined &&
  Boolean(item.items?.some((child) => child.href === href || containsHref(child, href)))

export function CollapsibleSidebar({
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
}: CollapsibleSidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = React.useState(defaultCollapsed)
  const collapsed = controlledCollapsed ?? internalCollapsed

  const setCollapsed = (next: boolean) => {
    setInternalCollapsed(next)
    onCollapsedChange?.(next)
  }

  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar"

  return (
    <SidebarContext
      value={{
        activeHref,
        collapsed,
        expand: () => setCollapsed(false),
        linkComponent,
        onNavigate,
      }}
    >
      <aside
        data-slot="collapsible-sidebar"
        data-collapsed={collapsed || undefined}
        className={cn(
          "group/sidebar flex h-full w-64 flex-col overflow-hidden text-foreground transition-[width] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] data-collapsed:w-15.5 motion-reduce:transition-none",
          variants[variant],
          className
        )}
        {...props}
      >
        {header && <div className="shrink-0 px-2.5 pt-3 pb-2">{header}</div>}
        <nav
          aria-label={ariaLabel}
          className="min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-2.5 py-2 [scrollbar-width:none]"
        >
          {sections.map((section, index) => (
            <div key={section.title ?? index}>
              {section.title && (
                <h2 className="mb-1 truncate px-2.5 font-sans text-xs leading-6 font-medium text-muted-foreground transition-opacity group-data-collapsed/sidebar:opacity-0">
                  {section.title}
                </h2>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <SidebarRow key={item.href ?? item.label} item={item} depth={0} />
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {(footer || collapsible) && (
          <div className="shrink-0 space-y-0.5 px-2.5 pt-2 pb-3">
            {collapsible && (
              <RowTooltip label={toggleLabel}>
                <button
                  type="button"
                  aria-label={toggleLabel}
                  aria-expanded={!collapsed}
                  onClick={() => setCollapsed(!collapsed)}
                  className={rowClass}
                >
                  {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
                  <span className="truncate transition-opacity group-data-collapsed/sidebar:opacity-0">
                    Collapse
                  </span>
                </button>
              </RowTooltip>
            )}
            {footer}
          </div>
        )}
      </aside>
    </SidebarContext>
  )
}

function RowTooltip({ label, children }: { label: string; children: React.ReactElement }) {
  const { collapsed } = React.use(SidebarContext)!
  const [open, setOpen] = React.useState(false)

  return (
    <Tooltip open={collapsed && open} onOpenChange={setOpen} delayDuration={100}>
      {React.createElement(TooltipTrigger, { asChild: true }, children)}
      <TooltipContent side="right" sideOffset={10}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

function SidebarRow({ item, depth }: { item: SidebarItem; depth: number }) {
  const {
    activeHref,
    collapsed,
    expand,
    linkComponent: Link,
    onNavigate,
  } = React.use(SidebarContext)!
  const id = React.useId()
  const [toggled, setToggled] = React.useState<boolean | null>(null)
  const holdsActive = containsHref(item, activeHref)
  const open = !collapsed && (toggled ?? holdsActive)
  const active = item.href !== undefined && item.href === activeHref
  const markParent = holdsActive && !open

  const content = (
    <>
      {item.icon}
      <span className="min-w-0 flex-1 truncate transition-opacity group-data-collapsed/sidebar:opacity-0">
        {item.label}
      </span>
      {item.badge !== undefined && (
        <span className="rounded-full bg-foreground/8 px-1.5 text-xs leading-5 font-medium text-foreground tabular-nums transition-opacity group-data-collapsed/sidebar:opacity-0">
          {item.badge}
        </span>
      )}
    </>
  )

  if (!item.items?.length) {
    const link = (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={(event: React.MouseEvent) => item.href && onNavigate?.(item.href, event)}
        className={cn(rowClass, active && activeClass)}
      >
        {content}
      </Link>
    )
    return <li>{depth === 0 ? <RowTooltip label={item.label}>{link}</RowTooltip> : link}</li>
  }

  const trigger = (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={id}
      onClick={() => {
        if (collapsed) expand()
        setToggled(collapsed || !open)
      }}
      className={cn(rowClass, markParent && activeClass)}
    >
      {content}
      <ChevronRight
        aria-hidden
        className={cn(
          "size-4! transition group-data-collapsed/sidebar:opacity-0 motion-reduce:transition-none",
          open && "rotate-90"
        )}
      />
    </button>
  )

  return (
    <li>
      {depth === 0 ? <RowTooltip label={item.label}>{trigger}</RowTooltip> : trigger}
      <div
        id={id}
        inert={!open}
        className={cn(
          "grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none",
          open && "grid-rows-[1fr]"
        )}
      >
        <ul
          className={cn(
            "min-h-0 space-y-0.5 overflow-hidden border-l pl-2",
            depth === 0 ? "ml-4.5" : "ml-3"
          )}
        >
          {item.items.map((child) => (
            <SidebarRow key={child.href ?? child.label} item={child} depth={depth + 1} />
          ))}
        </ul>
      </div>
    </li>
  )
}
