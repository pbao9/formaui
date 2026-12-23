"use client"

import * as React from "react"

import {
  GooeyNotificationProvider,
  useGooeyNotifications,
  type GooeyNotificationOptions,
  type GooeyNotificationPosition,
} from "./gooey-notification"

const positions: GooeyNotificationPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]

const messages: { label: string; options: GooeyNotificationOptions }[] = [
  {
    label: "Success",
    options: {
      tone: "success",
      title: "Changes saved",
      description: "Everyone on the project can see the new version.",
    },
  },
  {
    label: "Error",
    options: {
      tone: "error",
      title: "Payment declined",
      description: "Your bank refused the charge. Try another card.",
    },
  },
  {
    label: "Warning",
    options: {
      tone: "warning",
      title: "Storage almost full",
      description: "You have 1.2 GB left. New uploads may fail.",
    },
  },
  { label: "Info", options: { tone: "info", title: "Link copied" } },
  {
    label: "Action",
    options: {
      tone: "action",
      title: "Update available",
      description: "Restart to get the latest version.",
      action: { label: "Restart", onClick: () => {} },
    },
  },
]

const buttonClass =
  "h-10 rounded-full border bg-card px-4 text-sm font-medium text-card-foreground hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"

function Triggers() {
  const { notify, promise } = useGooeyNotifications()

  return (
    <div role="group" aria-label="Notifications to try" className="flex flex-wrap justify-center gap-2">
      {messages.map(({ label, options }) => (
        <button key={label} type="button" className={buttonClass} onClick={() => notify(options)}>
          {label}
        </button>
      ))}
      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          promise(new Promise<number>((resolve) => setTimeout(() => resolve(12), 2000)), {
            loading: { title: "Uploading photos" },
            success: (count) => ({
              title: "Upload complete",
              description: `${count} photos were added to Summer in Đà Lạt.`,
            }),
            error: { title: "Upload failed" },
          })
        }
      >
        Promise
      </button>
    </div>
  )
}

export default function GooeyNotificationDemo() {
  const [position, setPosition] = React.useState<GooeyNotificationPosition>("bottom-center")

  return (
    <GooeyNotificationProvider position={position}>
      <div className="flex max-w-xl flex-col items-center gap-6">
        <Triggers />
        <div role="group" aria-label="Position" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {positions.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === position}
              onClick={() => setPosition(value)}
              className={buttonClass}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
    </GooeyNotificationProvider>
  )
}
