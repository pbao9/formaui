"use client"

import { TimePicker } from "./time-picker"

export default function TimePickerDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-4 self-start text-sm">
      <div className="space-y-1.5">
        <label htmlFor="opens" className="font-medium">
          Giờ mở cửa
        </label>
        <TimePicker id="opens" defaultValue="08:30" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="meeting" className="font-medium">
          Meeting
        </label>
        <TimePicker
          id="meeting"
          defaultValue="14:15"
          hourCycle={12}
          minuteStep={15}
          min="09:00"
          max="17:30"
        />
      </div>
    </div>
  )
}
