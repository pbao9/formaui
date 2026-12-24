"use client"

import * as React from "react"
import { Icon } from "@iconify/react"
import { cn } from "cn"
import { Collapsible, Tooltip } from "radix-ui"

export type NavIcon = string | React.ReactElement

export type NavItem = {
  label: string
  href?: string
  icon?: NavIcon
  activeIcon?: NavIcon
  iconClassName?: string
  badge?: React.ReactNode
  dot?: boolean
  items?: NavItem[]
}

export type NavSection = {
  label?: string
  collapsible?: boolean
  action?: SidebarAction
  items: NavItem[]
}

export type NavModule = {
  id: string
  label: string
  icon: NavIcon
  iconClassName?: string
  sections: NavSection[]
}

export type SidebarAction = {
  label: string
  icon?: NavIcon
  href?: string
  dot?: boolean
  onSelect?: () => void
}

export type SidebarNavigation = {
  activeHref?: string
  linkComponent?: React.ElementType
  onNavigate?: (item: { label: string; href?: string }, event: React.MouseEvent) => void
}

type SidebarContextValue = SidebarNavigation & { collapsed: boolean; expand: () => void }

const SidebarContext = React.createContext<SidebarContextValue>({
  collapsed: false,
  expand: () => {},
})

export function SidebarRoot({
  activeHref,
  linkComponent,
  onNavigate,
  collapsed = false,
  onExpand,
  className,
  ...props
}: SidebarNavigation & {
  collapsed?: boolean
  onExpand?: () => void
} & React.ComponentProps<"div">) {
  return (
    <SidebarContext
      value={{ activeHref, linkComponent, onNavigate, collapsed, expand: () => onExpand?.() }}
    >
      <Tooltip.Provider delayDuration={150}>
        <div
          data-collapsed={collapsed || undefined}
          className={cn("group/sidebar flex h-full shrink-0 text-card-foreground", className)}
          {...props}
        />
      </Tooltip.Provider>
    </SidebarContext>
  )
}

export function useCollapsed(
  controlled: boolean | undefined,
  initial: boolean,
  onChange?: (collapsed: boolean) => void
) {
  const [internal, setInternal] = React.useState(initial)
  const change = (next: boolean) => {
    setInternal(next)
    onChange?.(next)
  }
  return [controlled ?? internal, change] as const
}

const holdsHref = (item: NavItem, href: string | undefined): boolean =>
  href !== undefined &&
  (item.href === href || Boolean(item.items?.some((child) => holdsHref(child, href))))

export function useNavModule(modules: NavModule[], activeHref: string | undefined) {
  const [chosen, setChosen] = React.useState<string | null>(null)
  const current =
    modules.find(({ id }) => id === chosen) ??
    modules.find(({ sections }) =>
      sections.some(({ items }) => items.some((item) => holdsHref(item, activeHref)))
    ) ??
    modules[0]
  return [current, setChosen] as const
}

export function Glyph({ icon, className }: { icon: NavIcon; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-5 shrink-0 place-items-center [&>svg]:size-full", className)}
    >
      {typeof icon === "string" ? <Icon icon={icon} /> : icon}
    </span>
  )
}

export function Hint({
  label,
  enabled = true,
  side = "right",
  children,
}: {
  label: string
  enabled?: boolean
  side?: "right" | "bottom"
  children: React.ReactElement
}) {
  return (
    <Tooltip.Root>
      {React.createElement(Tooltip.Trigger, { asChild: true }, children)}
      {enabled && (
        <Tooltip.Portal>
          <Tooltip.Content
            side={side}
            sideOffset={8}
            className="z-50 animate-in rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background duration-150 fade-in-0 zoom-in-95 motion-reduce:animate-none"
          >
            {label}
            <Tooltip.Arrow className="fill-foreground" />
          </Tooltip.Content>
        </Tooltip.Portal>
      )}
    </Tooltip.Root>
  )
}

export function SidebarLink({
  item,
  ...props
}: { item: { label: string; href?: string; onSelect?: () => void } } & Omit<
  React.ComponentProps<"a">,
  "href" | "onClick"
>) {
  const { linkComponent: Link = "a", onNavigate } = React.use(SidebarContext)

  if (item.href === undefined) {
    return (
      <button
        type="button"
        {...(props as React.ComponentProps<"button">)}
        onClick={() => item.onSelect?.()}
      />
    )
  }

  return (
    <Link
      {...props}
      href={item.href}
      onClick={(event: React.MouseEvent) => {
        item.onSelect?.()
        onNavigate?.(item, event)
      }}
    />
  )
}

export const sidebarFocus =
  "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

function Dot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("size-2 shrink-0 rounded-full bg-red-600", className)} />
}

export function ActionButton({
  action,
  side = "bottom",
  className,
}: {
  action: SidebarAction
  side?: "right" | "bottom"
  className?: string
}) {
  return (
    <Hint label={action.label} side={side}>
      <SidebarLink
        item={action}
        aria-label={action.label}
        className={cn(
          "relative grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground",
          sidebarFocus,
          className
        )}
      >
        {action.icon && <Glyph icon={action.icon} />}
        {action.dot && <Dot className="absolute top-1.5 right-1.5" />}
      </SidebarLink>
    </Hint>
  )
}

const rowClass = cn(
  "relative flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[0.9375rem] leading-5 text-foreground/85 transition-colors hover:bg-foreground/4 hover:text-foreground aria-[current=page]:bg-foreground/6 aria-[current=page]:font-medium aria-[current=page]:text-foreground",
  sidebarFocus
)

function RowContent({ item, active }: { item: NavItem; active: boolean }) {
  const { collapsed } = React.use(SidebarContext)
  const icon = (active && item.activeIcon) || item.icon

  return (
    <>
      {icon && (
        <Glyph
          icon={icon}
          className={item.iconClassName ?? (active ? undefined : "text-foreground/65")}
        />
      )}
      <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{item.label}</span>
      {item.badge !== undefined && (
        <span
          className={cn(
            "shrink-0 text-xs text-muted-foreground tabular-nums",
            collapsed && "sr-only"
          )}
        >
          {item.badge}
        </span>
      )}
      {item.dot && <Dot className={collapsed ? "absolute top-1.5 right-1.5" : undefined} />}
    </>
  )
}

const branchClass =
  "relative pl-4 before:absolute before:top-0 before:left-0 before:h-1/2 before:w-3 before:rounded-bl-lg before:border-b before:border-l before:border-foreground/15 not-last:after:absolute not-last:after:inset-y-0 not-last:after:left-0 not-last:after:border-l not-last:after:border-foreground/15"

export function NavEntry({ item, nested = false }: { item: NavItem; nested?: boolean }) {
  const { activeHref, collapsed, expand } = React.use(SidebarContext)
  const [toggled, setToggled] = React.useState<boolean | null>(null)
  const holdsActive = holdsHref(item, activeHref)

  if (item.items) {
    return (
      <li className={cn(nested && branchClass)}>
        <Collapsible.Root
          open={!collapsed && (toggled ?? holdsActive)}
          onOpenChange={(next) => {
            setToggled(next)
            if (collapsed) expand()
          }}
        >
          <Hint label={item.label} enabled={collapsed}>
            <Collapsible.Trigger className={cn("group/trigger", rowClass)}>
              <RowContent item={item} active={holdsActive} />
              {!collapsed && (
                <Glyph
                  icon="tabler:chevron-down"
                  className="size-4 text-muted-foreground transition-transform group-aria-expanded/trigger:rotate-180"
                />
              )}
            </Collapsible.Trigger>
          </Hint>
          <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
            <ul className="ml-5.5">
              {item.items.map((child) => (
                <NavEntry key={child.href ?? child.label} item={child} nested />
              ))}
            </ul>
          </Collapsible.Content>
        </Collapsible.Root>
      </li>
    )
  }

  const active = item.href !== undefined && item.href === activeHref

  return (
    <li className={cn(nested && branchClass)}>
      <Hint label={item.label} enabled={collapsed}>
        <SidebarLink item={item} aria-current={active ? "page" : undefined} className={rowClass}>
          <RowContent item={item} active={active} />
        </SidebarLink>
      </Hint>
    </li>
  )
}

function NavGroup({ section, labelClassName }: { section: NavSection; labelClassName?: string }) {
  const { collapsed } = React.use(SidebarContext)
  const labelClass = cn("truncate text-sm text-muted-foreground", labelClassName)
  const list = (
    <ul className="space-y-0.5">
      {section.items.map((item) => (
        <NavEntry key={item.href ?? item.label} item={item} />
      ))}
    </ul>
  )

  if (!section.label || collapsed) return list

  if (section.collapsible) {
    return (
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger
          className={cn(
            "group/section mb-1 flex min-h-8 items-center gap-1.5 rounded-lg px-3",
            sidebarFocus
          )}
        >
          <span className={labelClass}>{section.label}</span>
          <Glyph
            icon="tabler:chevron-down"
            className="size-4 -rotate-90 text-muted-foreground transition-transform group-aria-expanded/section:rotate-0"
          />
        </Collapsible.Trigger>
        <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
          {list}
        </Collapsible.Content>
      </Collapsible.Root>
    )
  }

  return (
    <div>
      <div className="mb-1 flex min-h-8 items-center justify-between pl-3">
        <p className={labelClass}>{section.label}</p>
        {section.action && <ActionButton action={section.action} className="size-8" />}
      </div>
      {list}
    </div>
  )
}

export function NavSections({
  sections,
  labelClassName,
  className,
  "aria-label": ariaLabel = "Main",
}: {
  sections: NavSection[]
  labelClassName?: string
  className?: string
  "aria-label"?: string
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-3 py-2",
        className
      )}
    >
      {sections.map((section, index) => (
        <NavGroup
          key={section.label ?? index}
          section={section}
          labelClassName={labelClassName}
        />
      ))}
    </nav>
  )
}

export function ModuleButton({
  module,
  active,
  labelled = false,
  onSelect,
  className,
}: {
  module: NavModule
  active: boolean
  labelled?: boolean
  onSelect: () => void
  className?: string
}) {
  const tile = (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={cn(
        "group/module flex flex-col items-center gap-1.5 rounded-xl text-xs text-muted-foreground aria-pressed:text-foreground",
        sidebarFocus
      )}
    >
      <span
        className={cn(
          "grid size-10 place-items-center rounded-lg transition-colors group-hover/module:bg-foreground/6 group-aria-pressed/module:bg-foreground/8",
          className
        )}
      >
        <Glyph icon={module.icon} className={module.iconClassName} />
      </span>
      <span className={cn(!labelled && "sr-only")}>{module.label}</span>
    </button>
  )

  return (
    <Hint label={module.label} enabled={!labelled}>
      {tile}
    </Hint>
  )
}

export function SidebarPanel({
  open,
  className,
  children,
}: {
  open: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      inert={!open}
      className={cn(
        "min-w-0 overflow-hidden transition-[width] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        open ? "w-66 flex-1" : "w-0"
      )}
    >
      <div className={cn("flex h-full min-w-66 flex-col bg-card", className)}>{children}</div>
    </div>
  )
}

export function PanelToggle({
  collapsed,
  onCollapsedChange,
}: {
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
}) {
  return (
    <ActionButton
      side={collapsed ? "right" : "bottom"}
      action={{
        label: collapsed ? "Expand sidebar" : "Collapse sidebar",
        icon: "tabler:layout-sidebar",
        onSelect: () => onCollapsedChange(!collapsed),
      }}
    />
  )
}

export function ProgressRing({ value, className }: { value: number; className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={cn("size-5 shrink-0 -rotate-90 text-primary", className)}>
      <circle cx="18" cy="18" r="14" fill="none" strokeWidth="6" className="stroke-foreground/12" />
      <circle
        cx="18"
        cy="18"
        r="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        pathLength="100"
        strokeDasharray={`${Math.min(100, Math.max(0, value))} 100`}
      />
    </svg>
  )
}

export type SidebarProgress = {
  title: string
  icon: NavIcon
  iconClassName?: string
  badge?: string
  value: number
  barClassName?: string
  note?: string
  action?: SidebarAction
}

export function ProgressCard({ progress }: { progress: SidebarProgress }) {
  return (
    <div className="m-3 shrink-0 rounded-xl border bg-foreground/3 p-3 text-sm">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg border bg-card">
          <Glyph icon={progress.icon} className={progress.iconClassName} />
        </span>
        <p className="min-w-0 flex-1 truncate font-medium">{progress.title}</p>
        {progress.badge && (
          <span className="rounded-md border bg-card px-2 py-0.5 text-xs">{progress.badge}</span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={progress.title}
        aria-valuenow={Math.round(progress.value)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/12"
      >
        <div
          className={cn("h-full rounded-full bg-primary", progress.barClassName)}
          style={{ width: `${Math.min(100, Math.max(0, progress.value))}%` }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-3 text-xs">
        <span className="truncate text-muted-foreground">{progress.note}</span>
        {progress.action && (
          <SidebarLink
            item={progress.action}
            className={cn("shrink-0 rounded font-medium hover:underline", sidebarFocus)}
          >
            {progress.action.label}
          </SidebarLink>
        )}
      </div>
    </div>
  )
}
