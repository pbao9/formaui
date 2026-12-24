"use client"

import * as React from "react"

import { LmsSidebar, type LmsSidebarProps } from "./lms-sidebar"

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

export default function LmsSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  const sidebar: LmsSidebarProps = {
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
    <div className="flex h-dvh w-full bg-background">
      <div className="p-3">
        <LmsSidebar {...sidebar} />
      </div>
      <div className="hidden min-w-0 flex-1 p-5 sm:block">
        <div className="flex h-full rounded-lg bg-[url(/scenes/dunes.svg)] bg-cover bg-center">
          <p role="status" className="m-auto rounded-xl bg-card px-5 py-3 font-medium">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
