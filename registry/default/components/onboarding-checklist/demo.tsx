"use client"

import * as React from "react"

import { OnboardingChecklist } from "./onboarding-checklist"

const initial = [
  { id: "profile", title: "Complete your profile", done: true },
  { id: "invite", title: "Invite your team", description: "Work is better with others.", done: false },
  { id: "import", title: "Import customers", description: "From a CSV or Excel file.", done: false },
]

export default function OnboardingChecklistDemo() {
  const [items, setItems] = React.useState(initial)

  return (
    <OnboardingChecklist
      className="max-w-sm"
      title="Get started"
      items={items}
      onToggle={(id, done) =>
        setItems(items.map((item) => (item.id === id ? { ...item, done } : item)))
      }
    />
  )
}
