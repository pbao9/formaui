"use client"

import * as React from "react"
import {
  CustomerActivityFeed,
  type CustomerActivityItem,
  type CustomerActivitySurfaceVariant,
} from "./customer-activity-feed"

const initialItems: CustomerActivityItem[] = [
  {
    id: "1",
    type: "meeting",
    title: "Executive Security Review",
    body: "Walked through SOC 2 controls and SSO integration with the IT director. Approved for sandbox pilot.",
    author: "Doan Khanh",
    timestamp: "Today, 10:30",
    pinned: true,
  },
  {
    id: "2",
    type: "email",
    title: "Sent revised annual pricing quote",
    body: "Included 15% multi-year discount for 250 seats across sales and warehouse teams.",
    author: "Doan Khanh",
    timestamp: "Yesterday, 16:45",
  },
  {
    id: "3",
    type: "call",
    title: "Procurement follow-up (14m)",
    body: "Legal requested minor redlines on data residency addendum.",
    author: "Le Mai",
    timestamp: "Dec 20, 11:15",
  },
]

export default function CustomerActivityFeedDemo() {
  const [variant, setVariant] = React.useState<CustomerActivitySurfaceVariant>("solid")
  const [items, setItems] = React.useState<CustomerActivityItem[]>(initialItems)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-sky-100 via-violet-100 to-rose-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900"
            : ""
        }
      >
        <CustomerActivityFeed
          items={items}
          variant={variant}
          onAddNote={(text) =>
            setItems((prev) => [
              {
                id: String(Date.now()),
                type: "note",
                title: "Quick Note",
                body: text,
                author: "You",
                timestamp: "Just now",
              },
              ...prev,
            ])
          }
        />
      </div>
    </div>
  )
}
