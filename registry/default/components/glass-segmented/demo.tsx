"use client"

import * as React from "react"
import { CalendarDays, KanbanSquare, List } from "lucide-react"

import { GlassSegmented } from "./glass-segmented"

export default function GlassSegmentedDemo() {
  const [view, setView] = React.useState("board")

  return (
    <div className="flex flex-col items-center gap-6">
      <GlassSegmented
        aria-label="View"
        value={view}
        onValueChange={setView}
        options={[
          { value: "list", label: "List", icon: <List /> },
          { value: "board", label: "Board", icon: <KanbanSquare /> },
          { value: "calendar", label: "Calendar", icon: <CalendarDays /> },
        ]}
      />
      <GlassSegmented
        aria-label="Period"
        size="sm"
        defaultValue="week"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
          { value: "year", label: "Year", disabled: true },
        ]}
      />
    </div>
  )
}
