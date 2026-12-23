"use client"

import * as React from "react"
import { CourseProgressCard, type CourseProgressSurfaceVariant } from "./course-progress-card"

export default function CourseProgressCardDemo() {
  const [variant, setVariant] = React.useState<CourseProgressSurfaceVariant>("solid")
  const [completed, setCompleted] = React.useState(14)

  return (
    <div className="w-full max-w-lg space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-indigo-200/80 via-sky-100 to-violet-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900"
            : ""
        }
      >
        <CourseProgressCard
          title="Enterprise ERP Architecture & Supply Chain Workflows"
          instructor="Dr. Nguyen Thanh Tung"
          category="Operations"
          level="Advanced"
          completedLessons={completed}
          totalLessons={18}
          remainingMinutes={Math.max(0, (18 - completed) * 18)}
          nextLessonTitle="Lesson 15: Multi-Warehouse Reorder Automation"
          variant={variant}
          onResume={() => setCompleted((c) => Math.min(18, c + 1))}
        />
      </div>
    </div>
  )
}
