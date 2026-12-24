"use client"

import * as React from "react"
import { cn } from "cn"

import { DashboardShell, type DashboardShellProps } from "@/components/forma-ui/dashboard-shell"
import {
  ActionButton,
  Glyph,
  Hint,
  NavSections,
  PanelToggle,
  SidebarLink,
  SidebarRoot,
  sidebarFocus,
  type NavIcon,
  type NavItem,
  type SidebarAction,
  type SidebarNavigation,
} from "@/components/forma-ui/sidebar-kit"

export type FramedShellProps = Omit<
  DashboardShellProps,
  "sidebar" | "header" | "variant"
> &
  SidebarNavigation & {
    brand: { name: string; logo: NavIcon }
    items: NavItem[]
    shortcuts?: NavItem[]
    shortcutsLabel?: string
    shortcutAction?: SidebarAction
    actions?: SidebarAction[]
  }

function RailList({
  items,
  activeHref,
  tiled = false,
}: {
  items: NavItem[]
  activeHref?: string
  tiled?: boolean
}) {
  return (
    <ul className="flex flex-col items-center gap-2">
      {items.map((item) => (
        <li key={item.href ?? item.label}>
          <Hint label={item.label}>
            <SidebarLink
              item={item}
              aria-label={item.label}
              aria-current={item.href === activeHref ? "page" : undefined}
              className={cn(
                "grid size-12 place-items-center rounded-lg text-foreground/55 transition-colors hover:bg-foreground/4 hover:text-foreground aria-[current=page]:bg-foreground/8 aria-[current=page]:text-foreground",
                tiled && "size-10 border bg-card",
                sidebarFocus
              )}
            >
              {item.icon && (
                <Glyph icon={item.icon} className={cn(!tiled && "size-6", item.iconClassName)} />
              )}
            </SidebarLink>
          </Hint>
        </li>
      ))}
    </ul>
  )
}

export function FramedShell({
  brand,
  items,
  shortcuts = [],
  shortcutsLabel = "Shortcuts",
  shortcutAction,
  actions = [],
  activeHref,
  linkComponent,
  onNavigate,
  defaultCollapsed = true,
  children,
  ...props
}: FramedShellProps) {
  return (
    <DashboardShell
      data-slot="framed-shell"
      variant="framed"
      defaultCollapsed={defaultCollapsed}
      sidebar={({ isDrawer, closeDrawer, collapsed, setCollapsed }) =>
        isDrawer || !collapsed ? (
          <SidebarRoot
            activeHref={activeHref}
            linkComponent={linkComponent}
            onNavigate={(item, event) => {
              onNavigate?.(item, event)
              closeDrawer()
            }}
            className={cn("flex-col", !isDrawer && "w-64")}
          >
            <div className="flex items-center gap-3 px-6 pt-5 pb-3 text-lg font-semibold">
              <Glyph icon={brand.logo} className="size-7" />
              <span className="min-w-0 flex-1 truncate">{brand.name}</span>
              {!isDrawer && <PanelToggle collapsed={false} onCollapsedChange={setCollapsed} />}
            </div>
            <NavSections
              sections={[
                { items },
                ...(shortcuts.length
                  ? [{ label: shortcutsLabel, action: shortcutAction, items: shortcuts }]
                  : []),
              ]}
            />
            {actions.length > 0 && (
              <div className="flex gap-1 border-t p-3">
                {actions.map((action) => (
                  <ActionButton key={action.label} action={action} />
                ))}
              </div>
            )}
          </SidebarRoot>
        ) : (
          <SidebarRoot
            activeHref={activeHref}
            linkComponent={linkComponent}
            onNavigate={onNavigate}
            className="w-20 flex-col items-center py-5"
          >
            <span role="img" aria-label={brand.name}>
              <Glyph icon={brand.logo} className="size-9" />
            </span>
            <div className="mt-3">
              <PanelToggle collapsed onCollapsedChange={setCollapsed} />
            </div>
            <nav
              aria-label="Main"
              className="mt-3 flex min-h-0 w-full flex-1 flex-col items-center gap-5 overflow-y-auto border-t border-foreground/10 pt-5"
            >
              <RailList items={items} activeHref={activeHref} />
              {(shortcuts.length > 0 || shortcutAction) && (
                <div
                  role="group"
                  aria-label={shortcutsLabel}
                  className="flex w-12 flex-col items-center gap-2 border-t border-foreground/10 pt-5"
                >
                  <RailList items={shortcuts} activeHref={activeHref} tiled />
                  {shortcutAction && (
                    <ActionButton
                      action={shortcutAction}
                      side="right"
                      className="text-foreground [&_svg]:size-6"
                    />
                  )}
                </div>
              )}
            </nav>
            {actions.map((action) => (
              <ActionButton key={action.label} action={action} side="right" />
            ))}
          </SidebarRoot>
        )
      }
      header={({ openDrawer }) => (
        <div className="flex h-14 shrink-0 items-center gap-2 border-b px-3 lg:hidden">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={openDrawer}
            className={cn(
              "grid size-10 place-items-center rounded-lg hover:bg-foreground/6",
              sidebarFocus
            )}
          >
            <Glyph icon="solar:hamburger-menu-linear" className="size-6" />
          </button>
          <Glyph icon={brand.logo} className="size-6" />
          <span className="truncate font-semibold">{brand.name}</span>
        </div>
      )}
      {...props}
    >
      {children}
    </DashboardShell>
  )
}
