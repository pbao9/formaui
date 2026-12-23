"use client"

import * as React from "react"
import { cn } from "cn"
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
} from "lucide-react"

export type CurriculumSurfaceVariant = "solid" | "glass"
export type LessonKind = "video" | "reading" | "quiz" | "assignment"

export type CurriculumLesson = {
  id: string
  title: string
  kind: LessonKind
  duration: string
  completed?: boolean
  locked?: boolean
}

export type CurriculumModule = {
  id: string
  title: string
  lessons: CurriculumLesson[]
}

export type CurriculumOutlineProps = Omit<React.ComponentProps<"div">, "children"> & {
  courseTitle?: string
  modules: CurriculumModule[]
  activeLessonId?: string
  variant?: CurriculumSurfaceVariant
  onSelectLesson?: (lesson: CurriculumLesson) => void
}

const kindIcons: Record<LessonKind, typeof PlayCircle> = {
  video: PlayCircle,
  reading: FileText,
  quiz: HelpCircle,
  assignment: FileText,
}

export function CurriculumOutline({
  courseTitle = "Course Curriculum",
  modules,
  activeLessonId,
  variant = "solid",
  onSelectLesson,
  className,
  ...props
}: CurriculumOutlineProps) {
  const [openModules, setOpenModules] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(modules.map((m, idx) => [m.id, idx === 0]))
  )
  const isGlass = variant === "glass"

  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0)
  const doneLessons = modules.reduce(
    (sum, m) => sum + m.lessons.filter((l) => l.completed).length,
    0
  )

  const toggleModule = (id: string) =>
    setOpenModules((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <div
      data-slot="curriculum-outline"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3.5">
        <h3 className="text-sm font-semibold">{courseTitle}</h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          {doneLessons}/{totalLessons} done
        </span>
      </div>

      <div className="mt-3 space-y-2.5">
        {modules.map((mod, mIdx) => {
          const isOpen = Boolean(openModules[mod.id])
          const modDone = mod.lessons.filter((l) => l.completed).length
          return (
            <div
              key={mod.id}
              className={cn(
                "overflow-hidden rounded-xl",
                isGlass ? "glass glass-soft" : "border border-border/70 bg-background/60"
              )}
            >
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
              >
                <span className="flex min-w-0 items-center gap-2">
                  {isOpen ? (
                    <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  ) : (
                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  )}
                  <span className="truncate">
                    Module {mIdx + 1}: {mod.title}
                  </span>
                </span>
                <span className="shrink-0 font-normal text-muted-foreground tabular-nums">
                  {modDone}/{mod.lessons.length}
                </span>
              </button>

              {isOpen && (
                <ul className="divide-y divide-border/50 border-t border-border/50">
                  {mod.lessons.map((lesson) => {
                    const KindIcon = kindIcons[lesson.kind]
                    const isActive = activeLessonId === lesson.id
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          disabled={lesson.locked}
                          onClick={() => onSelectLesson?.(lesson)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                            lesson.locked
                              ? "cursor-not-allowed opacity-55"
                              : "cursor-pointer hover:bg-muted/40",
                            isActive && "bg-primary/10 font-medium text-primary"
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            {lesson.locked ? (
                              <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                            ) : lesson.completed ? (
                              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
                            ) : (
                              <Circle className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                            <KindIcon className="size-3" aria-hidden />
                            {lesson.duration}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
