"use client"

import * as React from "react"

import { Calendar } from "@/components/forma-ui/calendar"
import {
  DateField,
  formatDay,
  toIsoDay,
  type DatePickerProps,
} from "@/components/forma-ui/date-picker"

export type DateRange = { from: Date; to: Date }

export type DateRangePickerProps = Omit<
  DatePickerProps,
  "value" | "defaultValue" | "onValueChange" | "presets" | "name"
> & {
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (value: DateRange | null) => void
  presets?: { label: string; value: DateRange }[]
  months?: number
  fromName?: string
  toName?: string
}

const ordered = (a: Date, b: Date): DateRange => (a <= b ? { from: a, to: b } : { from: b, to: a })

export function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  presets,
  placeholder,
  months = 2,
  fromName,
  toName,
  locale = "en",
  lunar,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  defaultMonth,
  ...props
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [pending, setPending] = React.useState<Date | null>(null)
  const [hovered, setHovered] = React.useState<Date | null>(null)
  const current = value === undefined ? internalValue : value
  const shown = pending ? ordered(pending, hovered ?? pending) : current

  const change = (next: DateRange | null) => {
    setPending(null)
    setInternalValue(next)
    onValueChange?.(next)
    setOpen(false)
  }

  return (
    <>
      <DateField
        open={open}
        onOpenChange={(next) => {
          setPending(null)
          setOpen(next)
        }}
        text={
          pending
            ? `${formatDay(pending, locale)} – …`
            : current && `${formatDay(current.from, locale)} – ${formatDay(current.to, locale)}`
        }
        placeholder={
          placeholder ?? (locale.startsWith("vi") ? "Chọn khoảng ngày" : "Choose a date range")
        }
        locale={locale}
        presets={presets?.map((preset) => ({
          label: preset.label,
          onSelect: () => change(preset.value),
        }))}
        onClear={() => change(null)}
        {...props}
      >
        <Calendar
          bare
          months={months}
          value={shown?.from ?? null}
          rangeEnd={shown?.to}
          onDayHover={setHovered}
          onValueChange={(date) => {
            if (pending) change(ordered(pending, date))
            else setPending(date)
          }}
          {...{ locale, lunar, min, max, isDateDisabled, weekStartsOn, defaultMonth }}
        />
      </DateField>
      {fromName && (
        <input
          type="hidden"
          name={fromName}
          value={current ? toIsoDay(current.from) : ""}
          disabled={props.disabled}
        />
      )}
      {toName && (
        <input
          type="hidden"
          name={toName}
          value={current ? toIsoDay(current.to) : ""}
          disabled={props.disabled}
        />
      )}
    </>
  )
}
