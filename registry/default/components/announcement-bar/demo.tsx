"use client"

import { AnnouncementBar, restoreAnnouncement } from "./announcement-bar"

export default function AnnouncementBarDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <AnnouncementBar
        id="demo-release"
        action={
          <a href="#release" className="font-medium underline underline-offset-4">
            See what changed
          </a>
        }
      >
        Version 2.0 is out.
      </AnnouncementBar>
      <AnnouncementBar id="demo-maintenance" tone="warning">
        Maintenance on Sunday from 01:00 to 03:00.
      </AnnouncementBar>
      <button
        type="button"
        onClick={() => {
          restoreAnnouncement("demo-release")
          restoreAnnouncement("demo-maintenance")
        }}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"
      >
        Bring them back
      </button>
    </div>
  )
}
