"use client"

import { GlassTimePicker } from "./glass-time-picker"

export default function GlassTimePickerDemo() {
  return (
    <div className="glass grid w-full max-w-sm grid-cols-2 gap-4 rounded-3xl p-6 text-sm">
      <div className="space-y-1.5">
        <label htmlFor="doors" className="font-medium">
          Doors
        </label>
        <GlassTimePicker id="doors" defaultValue="18:30" />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="show" className="font-medium">
          Show
        </label>
        <GlassTimePicker id="show" defaultValue="19:45" hourCycle={12} minuteStep={15} />
      </div>
    </div>
  )
}
