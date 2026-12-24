"use client"

import * as React from "react"
import { Icon } from "@iconify/react"

import { SpaceSidebar } from "./space-sidebar"

const workspaces = [
  { id: "canvas", name: "Canvas Space", logo: "solar:layers-bold", logoClassName: "rounded-lg bg-foreground p-1.5 text-background" },
  { id: "studio", name: "Studio Nord", logo: "solar:palette-bold", logoClassName: "rounded-lg bg-rose-600 p-1.5 text-white" },
]

const tile = "size-7 rounded-lg border bg-card p-1"

const activity = [
  { title: "You updated the design system guide", project: "Bright Skin", files: 2, icon: "solar:folder-bold", color: "text-slate-500" },
  { title: "Added a new icon set for the mobile app", project: "Project Juno", files: 5, icon: "solar:pen-2-bold", color: "text-amber-600" },
  { title: "Fixed layout issues on the dashboard", project: "Atlas 2.0", files: 3, icon: "solar:settings-bold", color: "text-zinc-500" },
  { title: "Refined the palette for light mode", project: "Bright Skin", files: 4, icon: "solar:palette-bold", color: "text-rose-500" },
  { title: "Updated the analytics dashboard", project: "Project Juno", files: 6, icon: "solar:chart-2-bold", color: "text-blue-600" },
  { title: "Released the design tokens package", project: "Atlas 2.0", files: 3, icon: "solar:box-bold", color: "text-orange-700" },
  { title: "Updated the header illustrations", project: "Bright Skin", files: 2, icon: "solar:gallery-bold", color: "text-emerald-600" },
]

export default function SpaceSidebarDemo() {
  const [workspaceId, setWorkspaceId] = React.useState("canvas")
  const [activeHref, setActiveHref] = React.useState("#my-work")
  const [message, setMessage] = React.useState("Delivery, priorities and recent changes.")
  const [projects, setProjects] = React.useState<string[]>([])

  const modules = [
    {
      id: "work",
      label: "Work",
      icon: "solar:notes-bold",
      sections: [
        {
          label: "Menu",
          items: [
            { label: "Home", href: "#home", icon: "solar:home-smile-linear" },
            { label: "Drafts", href: "#drafts", icon: "solar:archive-linear" },
            { label: "Notes", href: "#notes", icon: "solar:document-text-linear" },
            { label: "My work", href: "#my-work", icon: "solar:case-minimalistic-linear" },
            { label: "Templates", href: "#templates", icon: "solar:widget-linear" },
          ],
        },
        {
          label: "Projects",
          action: {
            label: "Add a project",
            icon: "tabler:plus",
            onSelect: () => setProjects([...projects, `Project ${projects.length + 1}`]),
          },
          items: [
            { label: "Bright Skin", href: "#bright", icon: "tabler:aperture", iconClassName: `${tile} text-blue-600 dark:text-blue-400` },
            {
              label: "Atlas 2.0",
              icon: "tabler:triangle-filled",
              iconClassName: `${tile} text-fuchsia-700 dark:text-fuchsia-400`,
              items: [
                { label: "Overview", href: "#atlas" },
                { label: "Work items", href: "#atlas-items" },
                { label: "Cycles", href: "#atlas-cycles" },
              ],
            },
            ...projects.map((label) => ({
              label,
              href: `#${label.toLowerCase().replace(" ", "-")}`,
              icon: "tabler:hexagons",
              iconClassName: `${tile} text-yellow-700 dark:text-yellow-400`,
            })),
          ],
        },
      ],
    },
    {
      id: "wiki",
      label: "Wiki",
      icon: "solar:book-2-bold",
      sections: [
        {
          items: [
            { label: "Handbook", href: "#handbook", icon: "solar:notes-linear" },
            { label: "Meeting notes", href: "#meetings", icon: "solar:document-text-linear" },
          ],
        },
      ],
    },
    {
      id: "ai",
      label: "AI",
      icon: "solar:stars-minimalistic-bold",
      sections: [
        {
          items: [
            { label: "Ask a question", href: "#ask", icon: "solar:chat-round-line-linear" },
            { label: "Automations", href: "#automations", icon: "solar:magic-stick-3-linear" },
          ],
        },
      ],
    },
  ]

  return (
    <div className="flex h-dvh w-full bg-background">
      <SpaceSidebar
        workspaces={workspaces}
        workspaceId={workspaceId}
        onWorkspaceChange={setWorkspaceId}
        modules={modules}
        activeHref={activeHref}
        onNavigate={(item, event) => {
          event.preventDefault()
          if (item.href) setActiveHref(item.href)
          setMessage(`${item.label} is open.`)
        }}
        actions={[
          { label: "Help", icon: "solar:question-circle-bold", onSelect: () => setMessage("Help is open.") },
          { label: "Settings", icon: "solar:settings-bold", onSelect: () => setMessage("Settings is open.") },
        ]}
        createAction={{
          label: "Create new work",
          icon: "solar:folder-linear",
          onSelect: () => setMessage("New work created."),
        }}
        upgrade={{
          badge: "Pro",
          title: "Upgrade your workspace",
          description: "More features for your team.",
          action: { label: "Learn more", onSelect: () => setMessage("Plans are open.") },
        }}
      />
      <div className="hidden min-w-0 flex-1 p-5 md:block">
        <div className="h-full overflow-y-auto rounded-lg border bg-card p-6">
          <h1 className="text-2xl font-medium tracking-tight">Your workspace at a glance</h1>
          <p role="status" className="mt-1 text-muted-foreground">
            {message}
          </p>
          <ul className="mt-5 divide-y border-t">
            {activity.map(({ title, project, files, icon, color }) => (
              <li key={title} className="flex items-center gap-4 py-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/4">
                  <Icon icon={icon} aria-hidden className={`size-5 ${color}`} />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{title}</p>
                  <p className="truncate text-muted-foreground">
                    {project}, {files} files changed
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
