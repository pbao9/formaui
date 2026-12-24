"use client"

import * as React from "react"

import { LmsDashboard, type LmsDashboardProps } from "./lms-dashboard"

const brand = {
  name: "Fernhill",
  detail: "Autumn term",
  logo: "solar:square-academic-cap-2-bold",
  logoClassName: "bg-primary text-primary-foreground",
}

const sections = [
  {
    items: [
      { label: "Overview", href: "#overview", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
      { label: "Timetable", href: "#timetable", icon: "solar:calendar-linear" },
      { label: "Assignments", href: "#assignments", icon: "solar:document-text-linear", badge: 3 },
      { label: "Grades", href: "#grades", icon: "solar:star-linear" },
      { label: "Discussions", href: "#discussions", icon: "solar:chat-round-line-linear", dot: true },
      { label: "Library", href: "#library", icon: "solar:notes-linear" },
    ],
  },
]

const courses = [
  { title: "Marine Biology", href: "#biology", progress: 72 },
  { title: "Statistics", href: "#statistics", progress: 45 },
  { title: "Academic Writing", href: "#writing", progress: 100 },
]

const week = [
  { day: "Monday", studied: true },
  { day: "Tuesday", studied: true },
  { day: "Wednesday", studied: true },
  { day: "Thursday", studied: false },
  { day: "Friday", studied: true },
  { day: "Saturday", studied: false },
  { day: "Sunday", studied: false },
]

const user = { name: "Thùy Linh", email: "linh@fernhill.example", avatar: "/avatars/thuylinh.svg" }

const kpis = [
  { id: "lessons", label: "Lessons finished", value: 46, previous: 38 },
  { id: "hours", label: "Hours this week", value: 9.5, previous: 7, trend: [4, 5, 5, 6, 7, 6, 8, 9.5] },
  { id: "grade", label: "Average grade", value: 0.91, previous: 0.88, format: { style: "percent", maximumFractionDigits: 1 } as const },
]

const curriculum = [
  {
    id: "m1",
    title: "Life in the tidal zone",
    lessons: [
      { id: "l1", title: "Reading a tide table", kind: "video" as const, duration: "12m", completed: true },
      { id: "l2", title: "Barnacles, limpets and mussels", kind: "reading" as const, duration: "9m", completed: true },
      { id: "l3", title: "How seaweed survives drying out", kind: "video" as const, duration: "14m" },
    ],
  },
  {
    id: "m2",
    title: "Open water",
    lessons: [
      { id: "l4", title: "Plankton quiz", kind: "quiz" as const, duration: "10m" },
      { id: "l5", title: "Field report", kind: "assignment" as const, duration: "45m", locked: true },
    ],
  },
]

const deadlines = [
  { id: "1", title: "Tide pool observation", course: "Marine Biology", due: "Tomorrow" },
  { id: "2", title: "Problem set 6", course: "Statistics", due: "Monday" },
  { id: "3", title: "Reading journal", course: "Marine Biology", due: "8 January" },
]

const gradeCategories = [
  { id: "1", name: "Quizzes", weight: 30, score: 184, maxScore: 200 },
  { id: "2", name: "Lab reports", weight: 40, score: 88, maxScore: 100 },
  { id: "3", name: "Midterm", weight: 30, score: 93, maxScore: 100 },
]

export default function LmsDashboardDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Your next lesson takes 14 minutes.")
  const [completed, setCompleted] = React.useState(18)
  const [lessonId, setLessonId] = React.useState("l3")

  const sidebar: LmsDashboardProps["sidebar"] = {
    brand,
    sections,
    courses,
    week,
    user,
    userActions: [{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }],
    activeHref,
    onNavigate: (item, event) => {
      event.preventDefault()
      if (item.href) setActiveHref(item.href)
      setMessage(`${item.label} is open.`)
    },
  }

  return (
    <LmsDashboard
      storageKey="lms-sidebar"
      sidebar={sidebar}
      title="Welcome back, Thùy Linh"
      description={message}
      kpis={kpis}
      comparison="vs last term"
      course={{
        title: "Marine Biology",
        instructor: "Dr. Priya Raman",
        category: "Science",
        level: "Intermediate",
        completedLessons: completed,
        totalLessons: 25,
        remainingMinutes: (25 - completed) * 14,
        nextLessonTitle: "How seaweed survives drying out",
        onResume: () => setCompleted(Math.min(25, completed + 1)),
      }}
      curriculum={{
        courseTitle: "Marine Biology",
        modules: curriculum,
        activeLessonId: lessonId,
        onSelectLesson: ({ id }) => setLessonId(id),
      }}
      deadlines={deadlines}
      grades={{
        studentName: "Thùy Linh",
        courseName: "Marine Biology",
        term: "Autumn term",
        categories: gradeCategories,
      }}
    />
  )
}
