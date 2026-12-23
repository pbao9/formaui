"use client"

import { Hash } from "lucide-react"

import { GlassMentions } from "./glass-mentions"

const people = [
  { value: "mai", label: "Mai Đặng", description: "Harbour team" },
  { value: "tomas", label: "Tomás Rey", description: "Ticketing" },
  { value: "ines", label: "Inès Morel", description: "Timetables" },
  { value: "duc", label: "Đức Phạm", description: "Harbour team" },
]

const topics = [
  { value: "winter-timetable", icon: <Hash aria-hidden /> },
  { value: "pier-repairs", icon: <Hash aria-hidden /> },
  { value: "group-bookings", icon: <Hash aria-hidden /> },
]

export default function GlassMentionsDemo() {
  return (
    <div className="glass w-full max-w-md space-y-1.5 rounded-3xl p-6">
      <label htmlFor="note" className="text-sm font-medium">
        Note to the crew
      </label>
      <GlassMentions
        id="note"
        triggers={{ "@": people, "#": topics }}
        defaultValue="The 07:40 now leaves from pier 3. Could you update the signs, "
        aria-describedby="note-hint"
      />
      <p id="note-hint" className="text-xs text-foreground/75">
        Type @ for a person or # for a topic.
      </p>
    </div>
  )
}
