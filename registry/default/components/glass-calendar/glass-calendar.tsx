"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"

export type GlassCalendarProps = {
  value?: Date | null
  defaultValue?: Date | null
  rangeEnd?: Date | null
  onValueChange?: (date: Date) => void
  defaultMonth?: Date
  min?: Date
  max?: Date
  isDateDisabled?: (date: Date) => boolean
  renderDay?: (date: Date) => React.ReactNode
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
  bare?: boolean
  className?: string
}

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

const addMonths = (date: Date, months: number) => {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate()
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay))
}

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
const dayTime = (date: Date) => addDays(date, 0).getTime()
const subscribeToNothing = () => () => {}

export function GlassCalendar({
  value,
  defaultValue = null,
  rangeEnd,
  onValueChange,
  defaultMonth,
  min,
  max,
  isDateDisabled,
  renderDay,
  weekStartsOn = 1,
  locale = "en",
  bare = false,
  className,
}: GlassCalendarProps) {
  const todayTime = React.useSyncExternalStore(
    subscribeToNothing,
    () => dayTime(new Date()),
    () => null
  )
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [focusedDay, setFocusedDay] = React.useState<Date | null>(null)
  const gridRef = React.useRef<HTMLTableElement>(null)
  const shouldFocus = React.useRef(false)
  const selected = value === undefined ? internalValue : value
  const active = focusedDay ?? defaultMonth ?? selected ?? new Date(todayTime ?? 0)
  const activeKey = dayKey(active)

  React.useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${activeKey}"]`)?.focus()
  }, [activeKey])

  const firstOfMonth = new Date(active.getFullYear(), active.getMonth(), 1)
  const gridStart = addDays(firstOfMonth, -((firstOfMonth.getDay() - weekStartsOn + 7) % 7))
  const weeks = Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(gridStart, week * 7 + day))
  )
  const monthLabel = firstOfMonth.toLocaleDateString(locale, { month: "long", year: "numeric" })
  const startTime = selected && dayTime(selected)
  const endTime = rangeEnd ? dayTime(rangeEnd) : startTime

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const weekday = (active.getDay() - weekStartsOn + 7) % 7
    const next = {
      ArrowLeft: () => addDays(active, -1),
      ArrowRight: () => addDays(active, 1),
      ArrowUp: () => addDays(active, -7),
      ArrowDown: () => addDays(active, 7),
      Home: () => addDays(active, -weekday),
      End: () => addDays(active, 6 - weekday),
      PageUp: () => addMonths(active, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(active, event.shiftKey ? 12 : 1),
    }[event.key]
    if (!next) return
    event.preventDefault()
    shouldFocus.current = true
    setFocusedDay(next())
  }

  return (
    <div
      data-slot="glass-calendar"
      className={cn("w-fit text-foreground", !bare && "glass rounded-3xl p-4", className)}
    >
      <div className="flex items-center justify-between pb-2">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setFocusedDay(addMonths(active, -1))}
          className="glass-hover grid size-9 place-items-center rounded-full"
        >
          <ChevronLeft className="size-4" />
        </button>
        <p aria-live="polite" className="text-sm font-semibold">
          {monthLabel}
        </p>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setFocusedDay(addMonths(active, 1))}
          className="glass-hover grid size-9 place-items-center rounded-full"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <table
        ref={gridRef}
        role="grid"
        aria-label={monthLabel}
        onKeyDown={handleKeyDown}
        className="border-separate border-spacing-x-0 border-spacing-y-0.5 text-sm"
      >
        <thead>
          <tr>
            {weeks[0].map((date) => (
              <th
                key={date.getDay()}
                scope="col"
                abbr={date.toLocaleDateString(locale, { weekday: "long" })}
                className="h-8 w-10 text-xs font-normal text-foreground/75"
              >
                {date.toLocaleDateString(locale, { weekday: "narrow" })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={dayKey(week[0])}>
              {week.map((date) => {
                const time = date.getTime()
                const isStart = time === startTime
                const isEnd = time === endTime
                const inRange =
                  startTime != null && endTime != null && time >= startTime && time <= endTime
                return (
                  <td
                    key={dayKey(date)}
                    role="gridcell"
                    aria-selected={inRange}
                    className={cn(
                      "p-0",
                      inRange && startTime !== endTime && "bg-primary/18",
                      isStart && "rounded-l-full",
                      isEnd && "rounded-r-full"
                    )}
                  >
                    <button
                      type="button"
                      data-day={dayKey(date)}
                      tabIndex={dayKey(date) === activeKey ? 0 : -1}
                      aria-label={date.toLocaleDateString(locale, { dateStyle: "full" })}
                      aria-current={time === todayTime ? "date" : undefined}
                      disabled={
                        (min && time < dayTime(min)) ||
                        (max && time > dayTime(max)) ||
                        isDateDisabled?.(date)
                      }
                      onClick={() => {
                        setFocusedDay(date)
                        setInternalValue(date)
                        onValueChange?.(date)
                      }}
                      className={cn(
                        "relative grid size-10 place-items-center rounded-full tabular-nums disabled:line-through disabled:opacity-35",
                        isStart || isEnd
                          ? "bg-primary font-semibold text-primary-foreground"
                          : "glass-hover",
                        date.getMonth() !== active.getMonth() && "opacity-45",
                        time === todayTime && "ring-1 ring-current ring-inset"
                      )}
                    >
                      {date.getDate()}
                      {renderDay && (
                        <span className="absolute bottom-1 flex gap-0.5">{renderDay(date)}</span>
                      )}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
