"use client"

import * as React from "react"
import {
  CurriculumOutline,
  type CurriculumModule,
  type CurriculumSurfaceVariant,
} from "./curriculum-outline"

const modules: CurriculumModule[] = [
  {
    id: "m1",
    title: "Foundations of People Analytics",
    lessons: [
      { id: "l1", title: "Introduction to HRIS Data Models", kind: "video", duration: "12m", completed: true },
      { id: "l2", title: "Employee Lifecycle & Retention Metrics", kind: "reading", duration: "8m", completed: true },
      { id: "l3", title: "Module 1 Knowledge Check", kind: "quiz", duration: "5m", completed: false },
    ],
  },
  {
    id: "m2",
    title: "Compensation & Compliance",
    lessons: [
      { id: "l4", title: "Payroll Tax Rules & Audit Readiness", kind: "video", duration: "16m", completed: false },
      { id: "l5", title: "Capstone Case Study", kind: "assignment", duration: "30m", locked: true },
    ],
  },
]

export default function CurriculumOutlineDemo() {
  const [variant, setVariant] = React.useState<CurriculumSurfaceVariant>("solid")
  const [activeLessonId, setActiveLessonId] = React.useState("l3")

  return (
    <div className="w-full max-w-xl space-y-3">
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
            ? "rounded-3xl bg-gradient-to-br from-sky-100 via-teal-50 to-indigo-200/80 p-5 dark:from-slate-900 dark:via-sky-950 dark:to-slate-900"
            : ""
        }
      >
        <CurriculumOutline
          courseTitle="HRIS & People Analytics Certification"
          modules={modules}
          activeLessonId={activeLessonId}
          variant={variant}
          onSelectLesson={(lesson) => setActiveLessonId(lesson.id)}
        />
      </div>
    </div>
  )
}
