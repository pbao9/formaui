"use client"

import * as React from "react"

import { ModuleSidebar } from "./module-sidebar"

const modules = [
  {
    id: "home",
    label: "Home",
    icon: "solar:home-smile-angle-bold-duotone",
    iconClassName: "size-6 text-violet-600 dark:text-violet-400",
    sections: [
      {
        items: [
          { label: "Today", href: "#today", icon: "solar:calendar-linear" },
          { label: "Inbox", href: "#inbox", icon: "solar:inbox-linear", badge: 4 },
        ],
      },
    ],
  },
  {
    id: "calls",
    label: "Calls and coaching",
    icon: "solar:soundwave-circle-bold-duotone",
    iconClassName: "size-6 text-emerald-600 dark:text-emerald-400",
    sections: [
      {
        items: [
          { label: "Overview", href: "#overview", icon: "solar:pie-chart-2-linear" },
          { label: "Coaching", href: "#coaching", icon: "solar:compass-linear" },
          { label: "Feedback", href: "#feedback", icon: "solar:user-rounded-linear" },
          { label: "Tags", href: "#tags", icon: "solar:tag-linear" },
          { label: "Searches", href: "#searches", icon: "solar:magnifer-linear" },
        ],
      },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    icon: "solar:pie-chart-2-bold-duotone",
    iconClassName: "size-6 text-orange-600 dark:text-orange-400",
    sections: [
      {
        items: [
          { label: "Weekly summary", href: "#weekly", icon: "solar:chart-square-linear" },
          { label: "Team activity", href: "#team", icon: "solar:pulse-linear" },
        ],
      },
    ],
  },
  {
    id: "training",
    label: "Training",
    icon: "solar:square-academic-cap-2-bold-duotone",
    iconClassName: "size-6 text-blue-600 dark:text-blue-400",
    sections: [
      {
        items: [
          { label: "Courses", href: "#courses", icon: "solar:notes-linear", badge: 6 },
          { label: "Checklists", href: "#checklists", icon: "solar:checklist-minimalistic-linear" },
        ],
      },
    ],
  },
]

export default function ModuleSidebarDemo() {
  const [activeHref, setActiveHref] = React.useState("#overview")
  const [message, setMessage] = React.useState("Overview is open.")

  return (
    <div className="flex h-dvh w-full bg-background">
      <ModuleSidebar
        brand={{
          name: "Cadence",
          logo: "solar:soundwave-circle-bold-duotone",
          logoClassName: "bg-linear-to-br from-black to-emerald-800 text-white",
        }}
        modules={modules}
        activeHref={activeHref}
        onNavigate={(item, event) => {
          event.preventDefault()
          if (item.href) setActiveHref(item.href)
          setMessage(`${item.label} is open.`)
        }}
        actions={[
          { label: "Settings", icon: "solar:settings-linear", onSelect: () => setMessage("Settings is open.") },
          { label: "Help", icon: "solar:question-circle-linear", onSelect: () => setMessage("Help is open.") },
          { label: "Notifications", icon: "solar:bell-linear", dot: true, onSelect: () => setMessage("Notifications are open.") },
        ]}
        progress={{
          title: "Observe and coach",
          icon: "tabler:target",
          iconClassName: "text-green-700 dark:text-green-400",
          barClassName: "bg-green-700 dark:bg-green-500",
          value: (38 / 90) * 100,
          note: "Phase 2, day 38 of 90",
          action: { label: "View plan", onSelect: () => setMessage("The coaching plan is open.") },
        }}
        user={{ name: "Jonas Weber", email: "jonas@cadence.example", avatar: "/avatars/jonasw.svg" }}
        userActions={[{ label: "Sign out", tone: "danger", onSelect: () => setMessage("Signed out.") }]}
      />
      <div className="hidden min-w-0 flex-1 p-5 sm:block">
        <div className="flex h-full rounded-lg bg-[url(/scenes/harbor.svg)] bg-cover bg-center">
          <p role="status" className="m-auto rounded-xl bg-card px-5 py-3 font-medium">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
