"use client"

import { DatePicker } from "./date-picker"

export default function DatePickerDemo() {
  return (
    <div className="grid w-full max-w-sm gap-5 self-start text-sm">
      <div className="space-y-1.5">
        <label htmlFor="wedding" className="font-medium">
          Ngày cưới
        </label>
        <DatePicker
          id="wedding"
          lunar
          locale="vi"
          defaultValue={new Date(2026, 10, 15)}
          presets={[
            { label: "Mùng 1 Tết", value: new Date(2026, 1, 17) },
            { label: "Trung Thu", value: new Date(2026, 8, 25) },
          ]}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="delivery" className="font-medium">
          Delivery
        </label>
        <DatePicker
          id="delivery"
          defaultMonth={new Date(2026, 4, 1)}
          isDateDisabled={(date) => date.getDay() === 0}
        />
      </div>
    </div>
  )
}
