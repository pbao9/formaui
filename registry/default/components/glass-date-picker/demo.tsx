"use client"

import { GlassDatePicker, GlassDateRangePicker } from "./glass-date-picker"

export default function GlassDatePickerDemo() {
  return (
    <div className="glass grid w-full max-w-sm gap-4 rounded-3xl p-6 text-sm">
      <div className="space-y-1.5">
        <label htmlFor="departure" className="font-medium">
          Departure
        </label>
        <GlassDatePicker
          id="departure"
          defaultValue={new Date(2026, 4, 12)}
          min={new Date(2026, 4, 4)}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="stay" className="font-medium">
          Stay
        </label>
        <GlassDateRangePicker
          id="stay"
          defaultValue={{ from: new Date(2026, 4, 12), to: new Date(2026, 4, 17) }}
          presets={[
            { label: "Weekend", value: { from: new Date(2026, 4, 15), to: new Date(2026, 4, 17) } },
            {
              label: "One week",
              value: { from: new Date(2026, 4, 12), to: new Date(2026, 4, 19) },
            },
          ]}
        />
      </div>
    </div>
  )
}
