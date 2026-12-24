"use client"

import * as React from "react"
import { cn } from "cn"
import { X } from "lucide-react"

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

const memory = new Map<string, string>()

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? ""
  } catch {
    return memory.get(key) ?? ""
  }
}

function write(key: string, value: string) {
  memory.set(key, value)
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {}
  listeners.forEach((listener) => listener())
}

const key = (id: string) => `announcement:${id}`

export function restoreAnnouncement(id: string) {
  write(key(id), "")
}

const tones = {
  default: "bg-muted text-foreground",
  primary: "bg-primary text-primary-foreground",
  warning: "bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100",
}

export type AnnouncementBarProps = Omit<React.ComponentProps<"div">, "id"> & {
  id: string
  tone?: keyof typeof tones
  action?: React.ReactNode
}

export function AnnouncementBar({
  id,
  tone = "primary",
  action,
  className,
  children,
  ...props
}: AnnouncementBarProps) {
  const dismissed = React.useSyncExternalStore(
    subscribe,
    () => read(key(id)),
    () => ""
  )
  if (dismissed) return null

  return (
    <div
      data-slot="announcement-bar"
      role="region"
      aria-label="Announcement"
      className={cn("flex w-full items-center gap-3 px-4 py-2 text-sm", tones[tone], className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        <span>{children}</span>
        {action}
      </div>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => write(key(id), "dismissed")}
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-current"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
