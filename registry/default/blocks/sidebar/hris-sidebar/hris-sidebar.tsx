"use client"

import * as React from "react"
import { cn } from "cn"

import { SidebarFrame, type SidebarFrameProps } from "@/components/forma-ui/sidebar-frame"
import {
  Glyph,
  NavSections,
  SidebarLink,
  sidebarFocus,
  type NavItem,
  type NavSection,
} from "@/components/forma-ui/sidebar-kit"

export type HrisDepartment = { name: string; href: string; headcount: number; color: string }

export type HrisSidebarProps = SidebarFrameProps & {
  tiles: NavItem[]
  sections: NavSection[]
  departments: HrisDepartment[]
  departmentsLabel?: string
}

export function HrisSidebar({
  tiles,
  sections,
  departments,
  departmentsLabel = "Departments",
  activeHref,
  className,
  ...props
}: HrisSidebarProps) {
  const largest = Math.max(1, ...departments.map(({ headcount }) => headcount))
  const directory: NavSection = {
    label: departmentsLabel,
    collapsible: true,
    items: departments.map(({ name, href, headcount, color }) => ({
      label: name,
      href,
      icon: (
        <span
          className="grid size-5 place-items-center rounded text-[0.6875rem] font-semibold text-white"
          style={{ backgroundColor: color }}
        >
          {name.charAt(0)}
        </span>
      ),
      badge: (
        <span className="flex items-center gap-2">
          <span aria-hidden className="h-1 w-10 overflow-hidden rounded-full bg-foreground/10">
            <span
              className="block h-full rounded-full"
              style={{ width: `${(headcount / largest) * 100}%`, backgroundColor: color }}
            />
          </span>
          <span className="w-7 text-right">{headcount}</span>
        </span>
      ),
    })),
  }

  return (
    <SidebarFrame
      data-slot="hris-sidebar"
      activeHref={activeHref}
      className={cn("bg-background", className)}
      {...props}
    >
      <nav
        aria-label="Quick access"
        className="grid shrink-0 grid-cols-2 gap-2 px-3 py-2 group-data-collapsed/sidebar:grid-cols-1"
      >
        {tiles.map((tile) => (
          <SidebarLink
            key={tile.label}
            item={tile}
            aria-label={tile.label}
            aria-current={tile.href === activeHref ? "page" : undefined}
            className={cn(
              "flex flex-col gap-2 rounded-xl border bg-card p-3 text-sm font-medium transition-colors group-data-collapsed/sidebar:items-center group-data-collapsed/sidebar:p-2 hover:bg-foreground/4 aria-[current=page]:border-primary aria-[current=page]:bg-primary/8",
              sidebarFocus
            )}
          >
            {tile.icon && <Glyph icon={tile.icon} className={cn("size-6", tile.iconClassName)} />}
            <span className="truncate group-data-collapsed/sidebar:hidden">{tile.label}</span>
          </SidebarLink>
        ))}
      </nav>
      <NavSections sections={[...sections, directory]} />
    </SidebarFrame>
  )
}
