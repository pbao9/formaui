"use client"

import { DateRangePicker } from "./date-range-picker"

export default function DateRangePickerDemo() {
  return (
    <div className="grid w-full max-w-sm gap-5 self-start text-sm">
      <div className="space-y-1.5">
        <label htmlFor="leave" className="font-medium">
          Nghỉ Tết
        </label>
        <DateRangePicker
          id="leave"
          lunar
          locale="vi"
          defaultValue={{ from: new Date(2026, 1, 14), to: new Date(2026, 1, 22) }}
          presets={[
            {
              label: "Tết Bính Ngọ",
              value: { from: new Date(2026, 1, 14), to: new Date(2026, 1, 22) },
            },
            {
              label: "30/4 – 1/5",
              value: { from: new Date(2026, 3, 30), to: new Date(2026, 4, 3) },
            },
          ]}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="report" className="font-medium">
          Report period
        </label>
        <DateRangePicker id="report" defaultMonth={new Date(2026, 3, 1)} />
      </div>
    </div>
  )
}
