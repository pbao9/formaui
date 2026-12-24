"use client"

import * as React from "react"
import { cn } from "cn"

import { SidebarFrame, type SidebarFrameProps } from "@/components/forma-ui/sidebar-frame"
import { Glyph, NavSections, ProgressRing, type NavSection } from "@/components/forma-ui/sidebar-kit"

export type LmsCourse = { title: string; href: string; progress: number }

export type LmsSidebarProps = SidebarFrameProps & {
  sections: NavSection[]
  courses: LmsCourse[]
  coursesLabel?: string
  week?: { day: string; studied: boolean }[]
}

export function LmsSidebar({
  sections,
  courses,
  coursesLabel = "My courses",
  week = [],
  className,
  ...props
}: LmsSidebarProps) {
  const studied = week.filter((entry) => entry.studied).length
  const learning: NavSection = {
    label: coursesLabel,
    items: courses.map(({ title, href, progress }) => ({
      label: title,
      href,
      badge: `${Math.round(progress)}%`,
      icon: (
        <ProgressRing
          value={progress}
          className={cn(progress >= 100 && "text-emerald-600 dark:text-emerald-400")}
        />
      ),
    })),
  }

  return (
    <SidebarFrame
      data-slot="lms-sidebar"
      className={cn("rounded-3xl border shadow-lg shadow-black/5", className)}
      {...props}
    >
      <NavSections sections={[...sections, learning]} />
      {week.length > 0 && (
        <div className="mx-3 mb-3 shrink-0 rounded-2xl bg-primary/8 p-3 group-data-collapsed/sidebar:hidden">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Glyph icon="solar:fire-bold" className="text-orange-600 dark:text-orange-400" />
            {studied} of {week.length} days studied
          </p>
          <ul className="mt-3 flex justify-between">
            {week.map((entry) => (
              <li
                key={entry.day}
                className="flex flex-col items-center gap-1 text-xs text-muted-foreground"
              >
                <span
                  className={cn(
                    "grid size-6 place-items-center rounded-full",
                    entry.studied ? "bg-primary text-primary-foreground" : "bg-foreground/8"
                  )}
                >
                  {entry.studied && <Glyph icon="tabler:check" className="size-4" />}
                </span>
                <span aria-hidden>{entry.day.charAt(0)}</span>
                <span className="sr-only">
                  {entry.day}, {entry.studied ? "studied" : "not studied"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </SidebarFrame>
  )
}
