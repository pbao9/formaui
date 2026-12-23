"use client"

import * as React from "react"

import { Calendar } from "./calendar"

export default function CalendarDemo() {
  const [date, setDate] = React.useState(new Date(2026, 1, 17))

  return <Calendar lunar locale="vi" value={date} onValueChange={setDate} />
}
