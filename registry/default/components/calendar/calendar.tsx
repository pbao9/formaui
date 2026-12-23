"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeft, ChevronRight } from "lucide-react"

import {
  canChiDay,
  canChiYear,
  toLunar,
  vietnameseHoliday,
} from "@/components/forma-ui/vietnamese-lunar"

export type CalendarProps = {
  value?: Date | null
  defaultValue?: Date | null
  rangeEnd?: Date | null
  onValueChange?: (date: Date) => void
  onDayHover?: (date: Date | null) => void
  defaultMonth?: Date
  months?: number
  lunar?: boolean
  min?: Date
  max?: Date
  isDateDisabled?: (date: Date) => boolean
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  locale?: string
  bare?: boolean
  className?: string
}

const english = {
  previous: "Previous month",
  next: "Next month",
  month: "Month",
  year: "Year",
  today: "Today",
}

const vietnamese: typeof english = {
  previous: "Tháng trước",
  next: "Tháng sau",
  month: "Tháng",
  year: "Năm",
  today: "Hôm nay",
}

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

const addMonths = (date: Date, months: number) => {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate()
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay))
}

const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth()
const monthDate = (index: number) => new Date(Math.floor(index / 12), index % 12, 1)
const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
const dayTime = (date: Date) => addDays(date, 0).getTime()
const subscribeToNothing = () => () => {}

export function lunarText(date: Date, locale = "en") {
  const { day, month, year, leap } = toLunar(date)
  return locale.startsWith("vi")
    ? `${day} tháng ${month}${leap ? " nhuận" : ""} năm ${canChiYear(year)}`
    : `Lunar ${day}/${month}${leap ? " (leap)" : ""}, ${canChiYear(year)}`
}

export function Calendar({
  value,
  defaultValue = null,
  rangeEnd,
  onValueChange,
  onDayHover,
  defaultMonth,
  months = 1,
  lunar = false,
  min,
  max,
  isDateDisabled,
  weekStartsOn = 1,
  locale = "en",
  bare = false,
  className,
}: CalendarProps) {
  const text = locale.startsWith("vi") ? vietnamese : english
  const todayTime = React.useSyncExternalStore(
    subscribeToNothing,
    () => dayTime(new Date()),
    () => null
  )
  const today = new Date(todayTime ?? 0)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [focusedDay, setFocusedDay] = React.useState<Date | null>(null)
  const [requestedMonth, setRequestedMonth] = React.useState<number | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const shouldFocus = React.useRef(false)

  const selected = value === undefined ? internalValue : value
  const firstMonth = requestedMonth ?? monthIndex(defaultMonth ?? selected ?? today)
  const isShown = (date: Date) => {
    const index = monthIndex(date)
    return index >= firstMonth && index < firstMonth + months
  }
  const active =
    [focusedDay, selected, today].find((date) => date && isShown(date)) ?? monthDate(firstMonth)
  const activeKey = dayKey(active)

  React.useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    rootRef.current?.querySelector<HTMLElement>(`[data-day="${activeKey}"]`)?.focus()
  }, [activeKey])

  const isDisabled = (date: Date) =>
    Boolean(
      (min && date.getTime() < dayTime(min)) ||
      (max && date.getTime() > dayTime(max)) ||
      isDateDisabled?.(date)
    )

  const show = (date: Date) => {
    setFocusedDay(date)
    const index = monthIndex(date)
    if (index < firstMonth) setRequestedMonth(index)
    else if (index >= firstMonth + months) setRequestedMonth(index - months + 1)
  }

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
    show(next())
  }

  const startTime = selected ? dayTime(selected) : null
  const endTime = rangeEnd ? dayTime(rangeEnd) : startTime
  const detailDate = selected ?? (todayTime === null ? null : today)

  const renderDay = (date: Date, outside: boolean) => {
    const time = date.getTime()
    const isEdge = time === startTime || time === endTime
    const lunarDate = lunar ? toLunar(date) : null
    const holiday = lunarDate ? vietnameseHoliday(date, lunarDate) : undefined
    const isMoonDay = lunarDate?.day === 1 || lunarDate?.day === 15
    const disabled = isDisabled(date)
    return (
      <button
        type="button"
        data-day={dayKey(date)}
        tabIndex={dayKey(date) === activeKey ? 0 : -1}
        aria-label={[
          date.toLocaleDateString(locale, { dateStyle: "full" }),
          lunarDate && lunarText(date, locale),
          holiday,
        ]
          .filter(Boolean)
          .join(", ")}
        aria-current={time === todayTime ? "date" : undefined}
        aria-disabled={disabled || undefined}
        title={holiday}
        onMouseEnter={() => onDayHover?.(date)}
        onFocus={() => onDayHover?.(date)}
        onClick={() => {
          if (disabled) return
          show(date)
          setInternalValue(date)
          onValueChange?.(date)
        }}
        className={cn(
          "flex w-11 cursor-pointer flex-col items-center justify-center rounded-lg tabular-nums transition-colors",
          lunar ? "h-12 gap-0.5" : "h-10",
          isEdge
            ? "bg-primary font-semibold text-primary-foreground"
            : "hover:bg-foreground/8",
          !isEdge && holiday && "text-red-700 dark:text-red-300",
          !isEdge && time === todayTime && "font-semibold text-primary",
          outside && !isEdge && "opacity-45",
          disabled && "cursor-not-allowed line-through opacity-35"
        )}
      >
        <span className="leading-none">{date.getDate()}</span>
        {lunarDate && (
          <span
            className={cn(
              "text-[0.6875rem] leading-none font-normal",
              !isEdge && !holiday && !isMoonDay && "text-muted-foreground",
              isMoonDay && "font-semibold"
            )}
          >
            {lunarDate.day === 1
              ? `1/${lunarDate.month}${lunarDate.leap ? "N" : ""}`
              : lunarDate.day}
          </span>
        )}
      </button>
    )
  }

  const renderMonth = (offset: number) => {
    const first = monthDate(firstMonth + offset)
    const year = first.getFullYear()
    const gridStart = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7))
    const weeks = Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => addDays(gridStart, week * 7 + day))
    )
    const firstYear = Math.min(year, min?.getFullYear() ?? today.getFullYear() - 100)
    const lastYear = Math.max(year, max?.getFullYear() ?? today.getFullYear() + 20)
    const selectClass =
      "cursor-pointer appearance-none rounded-md bg-transparent px-1.5 py-1 text-center text-sm font-semibold transition-colors hover:bg-accent [&>option]:bg-popover [&>option]:text-popover-foreground"

    return (
      <div key={offset}>
        <div className="flex h-9 items-center justify-center px-10">
          <select
            aria-label={text.month}
            value={first.getMonth()}
            onChange={(event) =>
              setRequestedMonth(year * 12 + Number(event.target.value) - offset)
            }
            className={selectClass}
          >
            {Array.from({ length: 12 }, (_, month) => (
              <option key={month} value={month}>
                {new Date(2000, month, 1).toLocaleDateString(locale, { month: "long" })}
              </option>
            ))}
          </select>
          <select
            aria-label={text.year}
            value={year}
            onChange={(event) =>
              setRequestedMonth(Number(event.target.value) * 12 + first.getMonth() - offset)
            }
            className={cn(selectClass, "tabular-nums")}
          >
            {Array.from({ length: lastYear - firstYear + 1 }, (_, index) => (
              <option key={index} value={firstYear + index}>
                {firstYear + index}
              </option>
            ))}
          </select>
        </div>
        <table
          role="grid"
          aria-label={first.toLocaleDateString(locale, { month: "long", year: "numeric" })}
          onKeyDown={handleKeyDown}
          onMouseLeave={() => onDayHover?.(null)}
          className="border-separate border-spacing-x-0 border-spacing-y-0.5 text-sm"
        >
          <thead>
            <tr>
              {weeks[0].map((date) => (
                <th
                  key={date.getDay()}
                  scope="col"
                  abbr={date.toLocaleDateString(locale, { weekday: "long" })}
                  className="h-8 text-xs font-normal text-muted-foreground"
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
                  const outside = date.getMonth() !== first.getMonth()
                  const inRange =
                    startTime !== null &&
                    endTime !== null &&
                    time >= startTime &&
                    time <= endTime
                  if (outside && months > 1) return <td key={dayKey(date)} className="w-11 p-0" />
                  return (
                    <td
                      key={dayKey(date)}
                      role="gridcell"
                      aria-selected={inRange}
                      className={cn(
                        "p-0",
                        inRange && startTime !== endTime && "bg-primary/14",
                        time === startTime && "rounded-l-lg",
                        time === endTime && "rounded-r-lg"
                      )}
                    >
                      {renderDay(date, outside)}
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

  const arrowClass =
    "absolute top-0 z-10 grid size-9 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-accent"

  return (
    <div
      ref={rootRef}
      data-slot="calendar"
      className={cn(
        "w-fit text-foreground",
        !bare && "rounded-xl border bg-card p-3 text-card-foreground",
        className
      )}
    >
      <div className="relative flex flex-col gap-x-6 gap-y-3 sm:flex-row">
        <button
          type="button"
          aria-label={text.previous}
          onClick={() => setRequestedMonth(firstMonth - 1)}
          className={cn(arrowClass, "left-0")}
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label={text.next}
          onClick={() => setRequestedMonth(firstMonth + 1)}
          className={cn(arrowClass, "right-0")}
        >
          <ChevronRight className="size-4" />
        </button>
        {Array.from({ length: months }, (_, offset) => renderMonth(offset))}
      </div>
      {lunar && detailDate && (
        <div className="mt-2 flex items-center justify-between gap-3 border-t pt-2.5 pl-1.5 text-xs">
          <p aria-live="polite" className="leading-5">
            <span className="font-semibold">{lunarText(detailDate, locale)}</span>
            <br />
            <span className="text-muted-foreground">
              {locale.startsWith("vi") ? "Ngày" : "Day"} {canChiDay(detailDate)}
              {vietnameseHoliday(detailDate) && ` · ${vietnameseHoliday(detailDate)}`}
            </span>
          </p>
          <button
            type="button"
            onClick={() => show(today)}
            className="h-8 shrink-0 cursor-pointer rounded-lg px-2.5 font-medium transition-colors hover:bg-accent"
          >
            {text.today}
          </button>
        </div>
      )}
    </div>
  )
}
