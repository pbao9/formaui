"use client"

import * as React from "react"
import { cn } from "cn"
import { Clock } from "lucide-react"
import { Popover, RadioGroup } from "radix-ui"

export type TimePickerProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  minuteStep?: number
  hourCycle?: 12 | 24
  min?: string
  max?: string
  placeholder?: string
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const timePattern = /^(\d{1,2})(?:\s*[:h.]\s*(\d{0,2})|(\d{2}))?\s*(am|pm|sa|ch)?$/

const pad = (value: number) => String(value).padStart(2, "0")
const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))

export function parseTime(text: string) {
  const match = text.trim().toLowerCase().match(timePattern)
  if (!match) return null
  const period = match[4]
  const minute = Number(match[2] ?? match[3] ?? 0)
  let hour = Number(match[1])
  if (period && (hour < 1 || hour > 12)) return null
  if (period) hour = (hour % 12) + (period === "pm" || period === "ch" ? 12 : 0)
  return hour < 24 && minute < 60 ? `${pad(hour)}:${pad(minute)}` : null
}

export function formatTime(time: string, hourCycle: 12 | 24 = 24) {
  if (!time || hourCycle === 24) return time
  const hour = Number(time.slice(0, 2))
  return `${pad(hour % 12 || 12)}:${time.slice(3, 5)} ${hour < 12 ? "AM" : "PM"}`
}

type TimeColumnProps = {
  label: string
  options: { value: string; label: string; disabled?: boolean }[]
  value: string
  onChange: (value: string) => void
}

function TimeColumn({ label, options, value, onChange }: TimeColumnProps) {
  const column = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const chosen = column.current?.querySelector<HTMLElement>("[data-state=checked]")
    if (column.current && chosen) {
      column.current.scrollTop =
        chosen.offsetTop - column.current.clientHeight / 2 + chosen.offsetHeight / 2
    }
  }, [value])

  return (
    <RadioGroup.Root
      ref={column}
      aria-label={label}
      value={value}
      onValueChange={onChange}
      className="relative h-56 w-16 overflow-y-auto overscroll-contain p-1 [scrollbar-width:none]"
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className="block h-9 w-full cursor-pointer rounded-lg text-sm tabular-nums transition-colors focus-visible:-outline-offset-2 not-data-[state=checked]:hover:bg-accent disabled:pointer-events-none disabled:opacity-35 data-[state=checked]:bg-primary data-[state=checked]:font-semibold data-[state=checked]:text-primary-foreground"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

export function TimePicker({
  value,
  defaultValue = "",
  onValueChange,
  minuteStep = 5,
  hourCycle = 24,
  min = "00:00",
  max = "23:59",
  placeholder,
  disabled,
  name,
  className,
  ...props
}: TimePickerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState<string | null>(null)
  const current = value ?? internalValue
  const hour = current.slice(0, 2)
  const minute = current.slice(3, 5)
  const afternoon = Number(hour) >= 12

  const change = (next: string) => {
    const allowed = next && (next < min ? min : next > max ? max : next)
    setDraft(null)
    if (allowed === current) return
    setInternalValue(allowed)
    onValueChange?.(allowed)
  }

  const commitDraft = () => {
    if (draft === null) return
    change(draft.trim() ? (parseTime(draft) ?? current) : "")
  }

  const step = (direction: number) => {
    const start = toMinutes((draft && parseTime(draft)) || current || min)
    change(toTime((start + direction * minuteStep + 1440) % 1440))
  }

  const hours = Array.from({ length: hourCycle }, (_, index) => {
    const option = pad(hourCycle === 12 && afternoon ? index + 12 : index)
    return {
      value: option,
      label: hourCycle === 12 ? pad(index || 12) : option,
      disabled: `${option}:59` < min || `${option}:00` > max,
    }
  })
  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, index) => {
    const option = pad(index * minuteStep)
    const time = `${hour || min.slice(0, 2)}:${option}`
    return { value: option, label: option, disabled: time < min || time > max }
  })

  return (
    <Popover.Root>
      <Popover.Anchor
        data-slot="time-picker"
        className={cn(
          "flex h-11 w-full min-w-0 items-center gap-1 rounded-lg border border-input bg-card pr-1.5 pl-3 text-card-foreground transition-colors focus-within:border-ring hover:border-foreground/35 has-[input:disabled]:opacity-50 has-[input[aria-invalid=true]]:border-red-600",
          className
        )}
      >
        <input
          type="text"
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder ?? (hourCycle === 12 ? "hh:mm AM" : "hh:mm")}
          value={draft ?? formatTime(current, hourCycle)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter" && draft !== null) {
              event.preventDefault()
              commitDraft()
            } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault()
              step(event.key === "ArrowUp" ? 1 : -1)
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-base tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm"
          {...props}
        />
        <Popover.Trigger
          aria-label="Choose from a list"
          disabled={disabled}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed"
        >
          <Clock className="size-4" />
        </Popover.Trigger>
      </Popover.Anchor>
      {name && <input type="hidden" name={name} value={current} disabled={disabled} />}
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={6}
          collisionPadding={12}
          aria-label="Time"
          className="z-50 flex origin-(--radix-popover-content-transform-origin) divide-x overflow-hidden rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <TimeColumn
            label="Hour"
            options={hours}
            value={hour}
            onChange={(next) => change(`${next}:${minute || "00"}`)}
          />
          <TimeColumn
            label="Minute"
            options={minutes}
            value={minute}
            onChange={(next) => change(`${hour || min.slice(0, 2)}:${next}`)}
          />
          {hourCycle === 12 && (
            <TimeColumn
              label="Period"
              options={[
                { value: "AM", label: "AM", disabled: min >= "12:00" },
                { value: "PM", label: "PM", disabled: max < "12:00" },
              ]}
              value={current && (afternoon ? "PM" : "AM")}
              onChange={(next) =>
                change(`${pad((Number(hour) % 12) + (next === "PM" ? 12 : 0))}:${minute || "00"}`)
              }
            />
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
