"use client"

import * as React from "react"
import { cn } from "cn"

import { AvatarGroup } from "@/components/forma-ui/avatar"
import { SidebarFrame, type SidebarFrameProps } from "@/components/forma-ui/sidebar-frame"
import {
  Glyph,
  Hint,
  NavSections,
  sidebarFocus,
  type NavSection,
} from "@/components/forma-ui/sidebar-kit"

export type HrmSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  shift?: { label: string; clockedIn: boolean; onToggle: () => void }
  away?: { name: string; src?: string }[]
}

export function HrmSidebar({ sections, shift, away = [], className, ...props }: HrmSidebarProps) {
  const action = shift?.clockedIn ? "Clock out" : "Clock in"

  return (
    <SidebarFrame
      data-slot="hrm-sidebar"
      className={cn("bg-[oklch(0.965_0.022_75)] dark:bg-[oklch(0.25_0.018_60)]", className)}
      {...props}
    >
      {shift && (
        <div className="mx-3 my-2 flex shrink-0 items-center gap-3 rounded-xl border bg-card p-3 group-data-collapsed/sidebar:justify-center group-data-collapsed/sidebar:border-0 group-data-collapsed/sidebar:bg-transparent group-data-collapsed/sidebar:p-0">
          <div className="min-w-0 flex-1 group-data-collapsed/sidebar:hidden">
            <p className="flex items-center gap-2 text-sm font-medium">
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  shift.clockedIn ? "bg-emerald-600" : "bg-foreground/30"
                )}
              />
              {shift.clockedIn ? "At work" : "Off the clock"}
            </p>
            <p className="truncate text-sm text-muted-foreground">{shift.label}</p>
          </div>
          <Hint label={action}>
            <button
              type="button"
              aria-label={action}
              onClick={shift.onToggle}
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-full text-white transition-colors focus-visible:outline-offset-2",
                shift.clockedIn ? "bg-orange-700 hover:bg-orange-800" : "bg-emerald-700 hover:bg-emerald-800",
                sidebarFocus
              )}
            >
              <Glyph icon={shift.clockedIn ? "solar:stop-bold" : "solar:play-bold"} />
            </button>
          </Hint>
        </div>
      )}
      <NavSections sections={sections} />
      {away.length > 0 && (
        <div className="flex shrink-0 items-center justify-between gap-3 px-6 py-3 text-sm group-data-collapsed/sidebar:hidden">
          <span className="text-muted-foreground">{away.length} away today</span>
          <AvatarGroup people={away} size="sm" />
        </div>
      )}
    </SidebarFrame>
  )
}
