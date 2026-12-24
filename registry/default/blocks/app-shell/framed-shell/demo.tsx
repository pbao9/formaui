"use client"

import * as React from "react"
import { Icon } from "@iconify/react"

import { FramedShell } from "./framed-shell"

const pages = [
  { label: "Home", href: "#home", icon: "solar:home-smile-bold" },
  { label: "Assignments", href: "#assignments", icon: "solar:document-text-bold" },
  { label: "Classmates", href: "#classmates", icon: "solar:user-plus-rounded-bold" },
  { label: "Library", href: "#library", icon: "solar:book-bold" },
  { label: "Calendar", href: "#calendar", icon: "solar:calendar-bold" },
  { label: "Progress", href: "#progress", icon: "solar:graph-up-bold" },
  { label: "Challenges", href: "#challenges", icon: "solar:rocket-2-bold" },
]

const courses = [
  {
    label: "Interface Design",
    href: "#interface",
    icon: "tabler:triangle-filled",
    iconClassName: "text-fuchsia-700 dark:text-fuchsia-400",
  },
  {
    label: "Motion Basics",
    href: "#motion",
    icon: "tabler:aperture",
    iconClassName: "text-blue-600 dark:text-blue-400",
  },
  {
    label: "Design Systems",
    href: "#systems",
    icon: "tabler:hexagons",
    iconClassName: "text-yellow-700 dark:text-yellow-400",
  },
]

const progress = [
  { label: "Completed", value: 40, color: "#10b981" },
  { label: "On hold", value: 67, color: "#1d64e0" },
  { label: "In progress", value: 32, color: "#74aef0" },
  { label: "Not started", value: 28, color: "#c3cbe4" },
  { label: "Overdue", value: 13, color: "#ef4444" },
]

const total = progress.reduce((sum, { value }) => sum + value, 0)

const quizzes = [
  { title: "Designing intuitive user experience", category: "UI/UX", color: "#1d64e0", due: "12 Jan" },
  { title: "Implementing dark mode feature", category: "Workflow", color: "#10b981", due: "14 Jan" },
  { title: "Naming tokens for a team", category: "Systems", color: "#a16207", due: "19 Jan" },
  { title: "Easing and duration in practice", category: "Motion", color: "#c026d3", due: "21 Jan" },
]

const point = (radius: number, angle: number) =>
  `${(100 + radius * Math.cos(angle)).toFixed(2)},${(100 + radius * Math.sin(angle)).toFixed(2)}`

function slicePath(start: number, end: number) {
  const outer = 88
  const inner = 58
  const from = start * Math.PI * 2 - Math.PI
  const to = end * Math.PI * 2 - Math.PI
  const large = end - start > 0.5 ? 1 : 0
  const outerGap = 7 / outer
  const innerGap = 7 / inner
  return `M${point(outer, from + outerGap)} A${outer},${outer} 0 ${large} 1 ${point(outer, to - outerGap)} L${point(inner, to - innerGap)} A${inner},${inner} 0 ${large} 0 ${point(inner, from + innerGap)} Z`
}

function ProgressDonut() {
  const slices = progress.map((slice, index) => {
    const before = progress.slice(0, index).reduce((sum, { value }) => sum + value, 0)
    return { ...slice, start: before / total, end: (before + slice.value) / total }
  })

  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={progress.map(({ label, value }) => `${label}: ${value}`).join(", ")}
      className="mx-auto w-full max-w-72"
    >
      {slices.map(({ label, value, color, start, end }) => {
        const [x, y] = point(73, (start + end) * Math.PI - Math.PI).split(",")
        return (
          <g key={label}>
            <path
              d={slicePath(start, end)}
              fill={color}
              stroke={color}
              strokeWidth="8"
              strokeLinejoin="round"
            />
            <circle cx={x} cy={y} r="11" className="fill-card" />
            <text
              x={x}
              y={y}
              dy="0.35em"
              textAnchor="middle"
              className="fill-card-foreground text-[10px] font-medium"
            >
              {value}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function FramedShellDemo() {
  const [activeHref, setActiveHref] = React.useState("#home")
  const [message, setMessage] = React.useState("Let’s make today count.")
  const page = [...pages, ...courses].find(({ href }) => href === activeHref)

  return (
    <FramedShell
      brand={{ name: "Lernhaus", logo: "solar:square-academic-cap-2-bold" }}
      items={pages}
      shortcuts={courses}
      shortcutsLabel="Courses"
      shortcutAction={{
        label: "Add a course",
        icon: "solar:add-circle-bold",
        onSelect: () => setMessage("The course catalogue is open."),
      }}
      activeHref={activeHref}
      onNavigate={(item, event) => {
        event.preventDefault()
        if (item.href) setActiveHref(item.href)
      }}
      width="contained"
    >
      <h1 className="text-3xl font-medium tracking-tight">
        {activeHref === "#home" ? "Welcome back, Thùy Linh." : page?.label}
      </h1>
      <p role="status" className="mt-1 text-lg text-muted-foreground">
        {message}
      </p>
      <section className="mt-6 flex items-center gap-4 rounded-2xl border border-blue-500/20 bg-blue-500/8 p-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-linear-to-b from-blue-500 to-blue-700 text-white sm:size-20">
          <Icon icon="tabler:speakerphone" aria-hidden className="size-8 sm:size-10" />
        </span>
        <div>
          <h2 className="text-lg font-medium sm:text-xl">Discussion forum is open</h2>
          <p className="text-muted-foreground">Ask questions and share notes with your classmates.</p>
        </div>
      </section>
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Learning progress</h2>
          <div className="mt-4 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
            <div>
              <p className="text-muted-foreground">Total lessons</p>
              <p className="text-4xl font-medium tabular-nums">{total}</p>
              <ul className="mt-5 space-y-3">
                {progress.map(({ label, color }) => (
                  <li key={label} className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="h-2 w-4.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <ProgressDonut />
          </div>
          <button
            type="button"
            onClick={() => setActiveHref("#progress")}
            className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border font-medium transition-colors hover:bg-foreground/4"
          >
            View full breakdown
            <Icon icon="tabler:chevron-right" aria-hidden className="size-5" />
          </button>
        </section>
        <section className="rounded-3xl border p-5 sm:p-6">
          <h2 className="text-xl font-semibold">Ungraded quizzes</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl border">
            <table className="w-full text-left">
              <thead className="border-b bg-foreground/3 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Quiz</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {quizzes.map(({ title, category, color, due }) => (
                  <tr key={title}>
                    <td className="min-w-48 px-4 py-4">{title}</td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm whitespace-nowrap">
                        <span
                          aria-hidden
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        {category}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap tabular-nums">{due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </FramedShell>
  )
}
