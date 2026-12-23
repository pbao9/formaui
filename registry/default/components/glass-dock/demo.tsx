"use client"

import * as React from "react"
import { CalendarDays, Camera, Compass, Mail, Music, NotebookPen } from "lucide-react"

import { GlassDock } from "./glass-dock"

const apps = [
  { id: "browse", label: "Browse", icon: <Compass /> },
  { id: "mail", label: "Mail", icon: <Mail /> },
  { id: "calendar", label: "Calendar", icon: <CalendarDays /> },
  { id: "notes", label: "Notes", icon: <NotebookPen /> },
  { id: "camera", label: "Camera", icon: <Camera /> },
  { id: "music", label: "Music", icon: <Music /> },
]

export default function GlassDockDemo() {
  const [active, setActive] = React.useState("mail")

  return (
    <GlassDock
      aria-label="Apps"
      items={apps.map((app) => ({
        ...app,
        active: app.id === active,
        onSelect: () => setActive(app.id),
      }))}
    />
  )
}
