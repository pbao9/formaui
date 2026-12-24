"use client"

import * as React from "react"

import {
  CourseProgressCard,
  type CourseProgressCardProps,
} from "@/components/forma-ui/course-progress-card"
import { CurriculumOutline, type CurriculumOutlineProps } from "@/components/forma-ui/curriculum-outline"
import { GradebookSummary, type GradebookSummaryProps } from "@/components/forma-ui/gradebook-summary"
import { LmsSidebar, type LmsSidebarProps } from "@/components/forma-ui/lms-sidebar"
import {
  DashboardColumns,
  DashboardFrame,
  DashboardPanel,
  type DashboardPage,
} from "@/components/forma-ui/dashboard-frame"

export type LmsDeadline = { id: string; title: string; course: string; due: string }

export type LmsDashboardProps = DashboardPage & {
  sidebar: Omit<LmsSidebarProps, "collapsed" | "defaultCollapsed" | "collapsible" | "onCollapsedChange">
  course: CourseProgressCardProps
  curriculum: CurriculumOutlineProps
  deadlines: LmsDeadline[]
  grades: GradebookSummaryProps
}

export function LmsDashboard({
  sidebar,
  course,
  curriculum,
  deadlines,
  grades,
  ...page
}: LmsDashboardProps) {
  return (
    <DashboardFrame
      data-slot="lms-dashboard"
      variant="floating"
      sidebar={LmsSidebar}
      sidebarProps={sidebar}
      {...page}
    >
      <DashboardColumns
        main={
          <>
            <CourseProgressCard {...course} />
            <CurriculumOutline {...curriculum} />
          </>
        }
        side={
          <>
            <DashboardPanel title="Due soon">
              <ul className="divide-y border-t">
                {deadlines.map(({ id, title, course: courseTitle, due }) => (
                  <li key={id} className="flex items-baseline justify-between gap-4 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{title}</p>
                      <p className="truncate text-sm text-muted-foreground">{courseTitle}</p>
                    </div>
                    <p className="shrink-0 text-sm font-medium">{due}</p>
                  </li>
                ))}
              </ul>
            </DashboardPanel>
            <GradebookSummary {...grades} />
          </>
        }
      />
    </DashboardFrame>
  )
}
