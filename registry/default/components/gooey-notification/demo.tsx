"use client"

import * as React from "react"

import {
  GooeyNotificationProvider,
  useGooeyNotifications,
  type GooeyNotificationOptions,
  type GooeyNotificationPosition,
  type GooeyNotificationVariant,
} from "./gooey-notification"

const positions: GooeyNotificationPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]

const variants: { value: GooeyNotificationVariant; label: string }[] = [
  { value: "split", label: "Split" },
  { value: "solid", label: "Solid" },
  { value: "bubble", label: "Bubble" },
  { value: "drop", label: "Drop" },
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
  {
    label: "Message",
    options: {
      tone: "message",
      image: "/avatars/thuylinh.svg",
      title: "Thùy Linh",
      description: "Are we still on for lunch at noon?",
      action: { label: "Reply", onClick: () => {} },
      cancel: { label: "Later" },
    },
  },
  {
    label: "Reminder",
    options: {
      tone: "reminder",
      title: "Design review in 10 minutes",
      description: "Room 4, with Minh Đức and Priya.",
      action: { label: "Join", onClick: () => {} },
      cancel: { label: "Snooze" },
    },
  },
  {
    label: "Reward",
    options: {
      tone: "reward",
      title: "30 days in a row",
      description: "You just earned the Steady Hand badge.",
    },
  },
]

const buttonClass =
  "h-10 rounded-full border bg-card px-4 text-sm font-medium text-card-foreground hover:bg-accent"

function Triggers() {
  const { notify, update, promise } = useGooeyNotifications()

  const exportVideo = () => {
    const title = "Exporting video"
    const id = notify({ title, progress: 0 })
    let progress = 0
    const timer = setInterval(() => {
      progress += 0.1
      if (progress < 1) {
        update(id, { title, progress })
        return
      }
      clearInterval(timer)
      update(id, {
        tone: "success",
        title: "Video exported",
        description: "It’s in your Downloads folder.",
      })
    }, 350)
  }

  const uploadPhotos = () =>
    promise(new Promise<number>((resolve) => setTimeout(() => resolve(12), 2000)), {
      loading: { title: "Uploading photos" },
      success: (count) => ({
        title: "Upload complete",
        description: `${count} photos were added to Summer in Đà Lạt.`,
      }),
      error: { title: "Upload failed" },
    })

  return (
    <div role="group" aria-label="Type" className="flex flex-wrap justify-center gap-2">
      {messages.map(({ label, options }) => (
        <button key={label} type="button" className={buttonClass} onClick={() => notify(options)}>
          {label}
        </button>
      ))}
      <button type="button" className={buttonClass} onClick={exportVideo}>
        Progress
      </button>
      <button type="button" className={buttonClass} onClick={uploadPhotos}>
        Promise
      </button>
    </div>
  )
}

export default function GooeyNotificationDemo() {
  const [position, setPosition] = React.useState<GooeyNotificationPosition>("bottom-center")
  const [variant, setVariant] = React.useState<GooeyNotificationVariant>("split")

  return (
    <GooeyNotificationProvider position={position} variant={variant}>
      <div className="flex max-w-lg flex-col items-center gap-6">
        <Triggers />
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div role="group" aria-label="Variant" className="flex rounded-full border bg-card p-1">
            {variants.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === variant}
                onClick={() => setVariant(value)}
                className="h-9 rounded-full px-4 text-sm font-medium text-card-foreground aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {label}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label="Position"
            className="grid grid-cols-3 gap-1 rounded-2xl border bg-card p-1.5"
          >
            {positions.map((value) => (
              <button
                key={value}
                type="button"
                aria-label={value}
                title={value}
                aria-pressed={value === position}
                onClick={() => setPosition(value)}
                className="group grid h-6 w-11 place-items-center rounded-lg hover:bg-accent"
              >
                <span className="h-1.5 w-6 rounded-full bg-foreground/25 group-aria-pressed:bg-foreground" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </GooeyNotificationProvider>
  )
}
