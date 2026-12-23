"use client"

import * as React from "react"
import { cn } from "cn"
import { BookOpen, Clock, GraduationCap, Play } from "lucide-react"

export type CourseProgressSurfaceVariant = "solid" | "glass"

export type CourseProgressCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  title: string
  instructor: string
  category?: string
  level?: "Beginner" | "Intermediate" | "Advanced"
  completedLessons: number
  totalLessons: number
  remainingMinutes?: number
  nextLessonTitle?: string
  variant?: CourseProgressSurfaceVariant
  onResume?: () => void
}

export function CourseProgressCard({
  title,
  instructor,
  category,
  level = "Intermediate",
  completedLessons,
  totalLessons,
  remainingMinutes,
  nextLessonTitle,
  variant = "solid",
  onResume,
  className,
  ...props
}: CourseProgressCardProps) {
  const isGlass = variant === "glass"
  const pct = Math.min(100, Math.max(0, Math.round((completedLessons / Math.max(1, totalLessons)) * 100)))
  const isCompleted = pct === 100

  return (
    <div
      data-slot="course-progress-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <GraduationCap className="size-4 text-primary" aria-hidden />
          {category && <span className="font-medium text-foreground">{category}</span>}
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium">{level}</span>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums",
            isCompleted
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              : "bg-primary/12 text-primary"
          )}
        >
          {isCompleted ? "Completed" : `${pct}% complete`}
        </span>
      </div>

      <h3 className="mt-2.5 text-base font-semibold leading-snug">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">Instructor: {instructor}</p>

      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5" aria-hidden />
            {completedLessons} of {totalLessons} lessons
          </span>
          {remainingMinutes !== undefined && !isCompleted && (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="size-3.5" aria-hidden />
              {remainingMinutes}m left
            </span>
          )}
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full transition-all", isCompleted ? "bg-emerald-500" : "bg-primary")}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {nextLessonTitle && !isCompleted && (
        <div
          className={cn(
            "mt-4 flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5",
            isGlass ? "glass glass-soft" : "bg-muted/50"
          )}
        >
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Up next</p>
            <p className="truncate text-xs font-medium">{nextLessonTitle}</p>
          </div>
          {onResume && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Play className="size-3 fill-current" aria-hidden />
              Resume
            </button>
          )}
        </div>
      )}
    </div>
  )
}
