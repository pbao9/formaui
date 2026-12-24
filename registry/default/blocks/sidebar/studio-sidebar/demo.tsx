"use client"

import * as React from "react"

import { StudioSidebar } from "./studio-sidebar"

const workspaces = [
  { id: "orchard", name: "Orchard", logo: "tabler:aperture", logoClassName: "rounded-lg bg-red-600 p-1.5 text-white" },
  { id: "lab", name: "Orchard Lab", logo: "solar:test-tube-bold", logoClassName: "rounded-lg bg-indigo-600 p-1.5 text-white" },
]

const tile = "size-6 rounded-md p-1 text-white bg-linear-to-br"

const sections = [
  {
    items: [
      { label: "Models", href: "#models", icon: "solar:layers-bold", badge: 12 },
      { label: "Knowledge bases", href: "#knowledge", icon: "solar:database-bold", badge: 6 },
      { label: "Deployments", href: "#deployments", icon: "solar:server-bold", badge: 8 },
      {
        label: "Agents",
        href: "#agents",
        icon: "tabler:spy",
        badge: (
          <span className="rounded-full bg-violet-500/15 px-2 py-0.5 font-medium text-violet-800 dark:text-violet-200">
            New
          </span>
        ),
      },
      { label: "Evaluations", href: "#evaluations", icon: "solar:test-tube-bold" },
      { label: "Security and access", href: "#security", icon: "solar:shield-keyhole-bold" },
      { label: "Usage and billing", href: "#usage", icon: "solar:pie-chart-2-bold" },
    ],
  },
  {
    label: "Spaces",
    items: [
      {
        label: "Production",
        href: "#production",
        icon: "solar:widget-bold",
        iconClassName: `${tile} from-orange-400 to-red-600`,
        badge: <span className="font-mono text-green-700 dark:text-green-400">Live</span>,
      },
      { label: "Private cloud", href: "#cloud", icon: "solar:cloud-bold", iconClassName: `${tile} from-sky-400 to-blue-600` },
      { label: "Staging", href: "#staging", icon: "solar:test-tube-bold", iconClassName: `${tile} from-lime-500 to-green-700` },
      { label: "Sandbox", href: "#sandbox", icon: "solar:box-bold", iconClassName: `${tile} from-fuchsia-400 to-violet-600` },
    ],
  },
]

export default function StudioSidebarDemo() {
  const [workspaceId, setWorkspaceId] = React.useState("orchard")
  const [activeHref, setActiveHref] = React.useState("#home")
  const [message, setMessage] = React.useState("Home is open.")

  return (
    <div className="flex h-dvh w-full bg-background">
      <StudioSidebar
        workspaces={workspaces}
        workspaceId={workspaceId}
        onWorkspaceChange={setWorkspaceId}
        activeHref={activeHref}
        onNavigate={(item, event) => {
          event.preventDefault()
          if (item.href) setActiveHref(item.href)
          setMessage(`${item.label} is open.`)
        }}
        actions={[
          { label: "Notifications", icon: "solar:bell-linear", dot: true, onSelect: () => setMessage("Notifications are open.") },
          { label: "Search", icon: "solar:magnifer-linear", onSelect: () => setMessage("Search is open.") },
        ]}
        shortcuts={[
          { label: "Home", href: "#home", icon: "solar:home-smile-linear", activeIcon: "solar:home-smile-bold" },
          { label: "Ask Orchard", href: "#ask", icon: "solar:magic-stick-3-linear" },
        ]}
        sections={sections}
        usage={{ label: "GPU hours in December", value: 25 }}
        support={[
          { label: "Documentation", href: "#docs", icon: "solar:document-text-linear" },
          { label: "Support", href: "#support", icon: "solar:question-circle-linear" },
          { label: "Settings", href: "#settings", icon: "solar:settings-linear" },
        ]}
        user={{
          name: "Priya Raman",
          email: "priya@orchard.example",
          role: "Platform admin",
          avatar: "/avatars/priyar.svg",
        }}
        userActions={[{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }]}
      />
      <div className="hidden min-w-0 flex-1 p-5 sm:block">
        <div className="flex h-full rounded-lg bg-[url(/scenes/peaks.svg)] bg-cover bg-center">
          <p role="status" className="m-auto rounded-xl bg-card px-5 py-3 font-medium">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
