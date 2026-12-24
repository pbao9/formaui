"use client"

import * as React from "react"
import { Anchor, CalendarRange, Inbox, LogOut, Sailboat, Settings, Waves } from "lucide-react"

import { WorkspaceSidebar } from "./workspace-sidebar"

const workspaces = [
  { id: "saltholm", name: "Saltholm Marina", detail: "214 berths", logo: <Anchor /> },
  { id: "eastquay", name: "East Quay", detail: "68 berths", logo: <Waves /> },
  { id: "regatta", name: "Regatta Week", detail: "Temporary moorings", logo: <Sailboat /> },
]

const sections = [
  {
    items: [
      { label: "Inbox", href: "#inbox", icon: <Inbox />, badge: 4 },
      { label: "Calendar", href: "#calendar", icon: <CalendarRange /> },
      { label: "Settings", href: "#settings", icon: <Settings /> },
    ],
  },
]

const palette = ["#3b6ef5", "#e8a317", "#e05a47", "#2fa57c"]

const firstProjects = ["Pontoon repair", "Winter storage", "Fuel dock permit"]

export default function WorkspaceSidebarDemo() {
  const [workspaceId, setWorkspaceId] = React.useState("saltholm")
  const [activeHref, setActiveHref] = React.useState("#project-1")
  const [projects, setProjects] = React.useState(firstProjects)
  const [message, setMessage] = React.useState("Choose a page, a project or another workspace.")
  const workspace = workspaces.find(({ id }) => id === workspaceId)

  return (
    <div className="flex h-dvh w-full bg-background">
      <WorkspaceSidebar
        workspaces={workspaces}
        workspaceId={workspaceId}
        onWorkspaceChange={setWorkspaceId}
        sections={sections}
        activeHref={activeHref}
        onNavigate={(item, event) => {
          event.preventDefault()
          if (item.href) setActiveHref(item.href)
          setMessage(`${item.label} is open.`)
        }}
        projects={projects.map((name, index) => ({
          name,
          href: `#project-${index + 1}`,
          color: palette[index % palette.length],
        }))}
        onCreateProject={() => setProjects([...projects, `Project ${projects.length + 1}`])}
        user={{
          name: "Sara Lind",
          email: "sara@saltholm.example",
          avatar: "/avatars/saralind.svg",
        }}
        userActions={[
          {
            label: "Account settings",
            icon: <Settings />,
            onSelect: () => setMessage("Account settings is open."),
          },
          {
            label: "Sign out",
            icon: <LogOut />,
            tone: "danger",
            onSelect: () => setMessage("Signed out."),
          },
        ]}
      />
      <div className="min-w-0 flex-1 p-2 sm:p-5">
        <div className="h-full overflow-y-auto rounded-lg border bg-card p-4 sm:p-8">
          <h1 className="text-lg font-semibold sm:text-2xl tracking-tight">{workspace?.name}</h1>
          <p role="status" className="mt-2 text-muted-foreground">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
