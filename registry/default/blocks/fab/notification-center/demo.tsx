"use client"

import * as React from "react"
import { CreditCard, Sailboat, Wind, Wrench } from "lucide-react"

import { NotificationCenter, type NotificationEntry } from "./notification-center"

const initial: NotificationEntry[] = [
  {
    id: "wind",
    title: "Gale warning from 18:00",
    description: "Six visitors leave tonight. Offer them an extra night.",
    time: "4 minutes ago",
    icon: <Wind />,
  },
  {
    id: "aurora",
    title: "Aurora has arrived at N12",
    description: "Jonas Weber checked in from the pontoon.",
    time: "38 minutes ago",
    icon: <Sailboat />,
  },
  {
    id: "deposit",
    title: "Deposit received from Priya Raman",
    time: "Today at 08:20",
    icon: <CreditCard />,
    read: true,
  },
  {
    id: "pump",
    title: "Fuel dock pump 2 is back in service",
    time: "Yesterday",
    icon: <Wrench />,
    read: true,
  },
]

export default function NotificationCenterDemo() {
  const [notifications, setNotifications] = React.useState(initial)
  const [opened, setOpened] = React.useState<NotificationEntry | null>(null)

  return (
    <div className="min-h-dvh w-full self-stretch bg-[url(/scenes/harbor.svg)] bg-cover bg-center">
      <header className="flex h-16 items-center justify-between border-b bg-background px-5">
        <p className="font-semibold">Saltholm Marina</p>
        <NotificationCenter
          notifications={notifications}
          onOpenNotification={(entry) => {
            setOpened(entry)
            setNotifications((current) =>
              current.map((item) => (item.id === entry.id ? { ...item, read: true } : item))
            )
          }}
          onMarkAllRead={() =>
            setNotifications((current) => current.map((item) => ({ ...item, read: true })))
          }
          onDismiss={(id) =>
            setNotifications((current) => current.filter((item) => item.id !== id))
          }
        />
      </header>
      <div className="p-5">
        <div role="status" className="max-w-sm rounded-2xl bg-card p-5">
          <p className="font-medium">{opened?.title ?? "Open the bell to read what’s new"}</p>
          {opened?.description && (
            <p className="mt-1 text-sm text-muted-foreground">{opened.description}</p>
          )}
        </div>
      </div>
    </div>
  )
}
