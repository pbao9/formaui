"use client"

import * as React from "react"

import { ProjectSidebar } from "./project-sidebar"

const projectSections = [
  {
    items: [
      { label: "Home", href: "#home", icon: "solar:home-smile-bold" },
      { label: "Drafts", href: "#drafts", icon: "solar:document-bold", badge: 3 },
      { label: "Your work", href: "#your-work", icon: "solar:user-rounded-bold", badge: 12 },
      { label: "Stickies", href: "#stickies", icon: "solar:pen-2-bold", badge: 3 },
    ],
  },
  {
    label: "Projects",
    collapsible: true,
    items: [
      {
        label: "Mosaic Core",
        icon: "tabler:flask-2-filled",
        badge: 3,
        items: [
          { label: "Overview", href: "#core", icon: "solar:pie-chart-2-bold", iconClassName: "text-orange-600 dark:text-orange-400" },
          { label: "Work items", href: "#items", icon: "solar:check-circle-bold", iconClassName: "text-emerald-600 dark:text-emerald-400", badge: 15 },
          { label: "Cycles", href: "#cycles", icon: "tabler:circle-dashed", iconClassName: "text-rose-600 dark:text-rose-400" },
          { label: "Modules", href: "#modules", icon: "tabler:topology-star-3", iconClassName: "text-blue-600 dark:text-blue-400" },
          { label: "Views", href: "#views", icon: "solar:eye-bold", iconClassName: "text-teal-600 dark:text-teal-400" },
          { label: "Pages", href: "#pages", icon: "solar:document-text-bold", iconClassName: "text-pink-600 dark:text-pink-400" },
          { label: "Intake", href: "#intake", icon: "solar:fire-bold", iconClassName: "text-sky-600 dark:text-sky-400" },
        ],
      },
    ],
  },
]

const modules = [
  { id: "projects", label: "Projects", icon: "solar:folder-with-files-bold-duotone", iconClassName: "size-6", sections: projectSections },
  {
    id: "assistant",
    label: "Assistant",
    icon: "solar:stars-minimalistic-bold",
    sections: [
      {
        items: [
          { label: "New chat", href: "#new-chat", icon: "solar:chat-round-line-linear" },
          { label: "Saved prompts", href: "#prompts", icon: "solar:notes-linear", badge: 9 },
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
          { label: "All pages", href: "#wiki-pages", icon: "solar:document-text-linear" },
          { label: "Archive", href: "#wiki-archive", icon: "solar:archive-linear" },
        ],
      },
    ],
  },
  {
    id: "mail",
    label: "Mail",
    icon: "solar:letter-bold",
    sections: [{ items: [{ label: "Inbox", href: "#mail-inbox", icon: "solar:inbox-linear", badge: 2 }] }],
  },
]

export default function ProjectSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#items")
  const [message, setMessage] = React.useState("Work items is open.")

  return (
    <div className="flex h-dvh w-full bg-background">
      <ProjectSidebar
        brand={{
          name: "Mosaic",
          logo: "tabler:hexagons",
          logoClassName: "bg-linear-to-b from-sky-500 to-blue-700 text-white",
        }}
        modules={modules}
        activeHref={activeHref}
        onNavigate={(item, event) => {
          event.preventDefault()
          if (item.href) setActiveHref(item.href)
          setMessage(`${item.label} is open.`)
        }}
        actions={[
          { label: "Help", icon: "solar:question-circle-linear", onSelect: () => setMessage("Help is open.") },
          { label: "Notifications", icon: "solar:bell-linear", dot: true, onSelect: () => setMessage("Notifications are open.") },
        ]}
        createAction={{ label: "New work item", onSelect: () => setMessage("New work item created.") }}
        filterAction={{ label: "Filter", icon: "solar:filter-linear", onSelect: () => setMessage("Filters are open.") }}
        suggestions={{
          label: "Try",
          items: [
            { label: "Connect GitHub", href: "#github", icon: "tabler:brand-github-filled" },
            { label: "Connect Slack", href: "#slack", icon: "tabler:brand-slack" },
          ],
        }}
        trial={{
          title: "Ends in 7 days",
          icon: "tabler:bolt-filled",
          iconClassName: "text-red-600 dark:text-red-400",
          badge: "Free",
          value: 50,
          note: "7 of 14 trial days left",
          action: { label: "Upgrade", onSelect: () => setMessage("Plans are open.") },
        }}
      />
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
