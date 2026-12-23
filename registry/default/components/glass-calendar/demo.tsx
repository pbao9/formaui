"use client"

import * as React from "react"

import { GlassCalendar } from "./glass-calendar"

const events: Record<number, string> = {
  4: "Studio visit",
  12: "Print deadline",
  19: "Opening night",
  27: "Team dinner",
}

export default function GlassCalendarDemo() {
  const [date, setDate] = React.useState(new Date(2026, 4, 12))
  const eventOn = (day: Date) =>
    day.getFullYear() === 2026 && day.getMonth() === 4 ? events[day.getDate()] : undefined

  return (
    <div className="flex flex-col items-center gap-4">
      <GlassCalendar
        value={date}
        onValueChange={setDate}
        isDateDisabled={(day) => day.getDay() === 0}
        renderDay={(day) =>
          eventOn(day) && <span className="size-1 rounded-full bg-current" title={eventOn(day)} />
        }
      />
      <p aria-live="polite" className="glass glass-soft rounded-full px-4 py-1.5 text-sm">
        {date.toLocaleDateString("en", { day: "numeric", month: "long" })}:{" "}
        {eventOn(date) ?? "nothing planned"}
      </p>
    </div>
  )
}
