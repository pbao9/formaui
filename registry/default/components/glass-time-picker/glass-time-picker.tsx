"use client"

import * as React from "react"
import { cn } from "cn"
import { Clock } from "lucide-react"
import { Popover, RadioGroup } from "radix-ui"

export type GlassTimePickerProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  minuteStep?: number
  hourCycle?: 12 | 24
  placeholder?: string
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

const pad = (value: number) => String(value).padStart(2, "0")

function TimeColumn({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}) {
  const column = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const chosen = column.current?.querySelector<HTMLElement>("[data-state=checked]")
    if (column.current && chosen) {
      column.current.scrollTop = chosen.offsetTop - column.current.clientHeight / 2 + 18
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
          className="glass-hover block h-9 w-full rounded-lg text-sm tabular-nums data-[state=checked]:bg-primary data-[state=checked]:font-semibold data-[state=checked]:text-primary-foreground"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

export function GlassTimePicker({
  value,
  defaultValue = "",
  onValueChange,
  minuteStep = 5,
  hourCycle = 24,
  placeholder = "Choose a time",
  disabled,
  name,
  className,
  ...props
}: GlassTimePickerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = value ?? internalValue
  const [hour = "", minute = ""] = current.split(":")
  const afternoon = Number(hour) >= 12

  const change = (nextHour: string, nextMinute: string) => {
    const next = `${nextHour || "00"}:${nextMinute || "00"}`
    setInternalValue(next)
    onValueChange?.(next)
  }

  const hourLabel = (index: number) => pad(hourCycle === 12 ? index % 12 || 12 : index)
  const hours = Array.from({ length: hourCycle }, (_, index) => {
    const actual = hourCycle === 12 && afternoon ? index + 12 : index
    return { value: pad(actual), label: hourLabel(actual) }
  })
  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, index) => {
    const label = pad(index * minuteStep)
    return { value: label, label }
  })
  const text =
    current &&
    `${hourLabel(Number(hour))}:${minute}${hourCycle === 12 ? (afternoon ? " PM" : " AM") : ""}`

  return (
    <Popover.Root>
      <Popover.Trigger
        data-slot="glass-time-picker"
        role="combobox"
        disabled={disabled}
        className={cn(
          "glass glass-soft flex h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-sm text-foreground disabled:opacity-50",
          className
        )}
        {...props}
      >
        <Clock className="size-4 shrink-0" aria-hidden />
        <span className={cn("tabular-nums", !text && "text-foreground/75")}>
          {text || placeholder}
        </span>
      </Popover.Trigger>
      {name && <input type="hidden" name={name} value={current} disabled={disabled} />}
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          collisionPadding={12}
          aria-label={placeholder}
          className="glass glass-strong z-50 flex origin-(--radix-popover-content-transform-origin) divide-x divide-foreground/15 overflow-hidden rounded-2xl p-1 text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <TimeColumn
            label="Hour"
            options={hours}
            value={hour}
            onChange={(next) => change(next, minute)}
          />
          <TimeColumn
            label="Minute"
            options={minutes}
            value={minute}
            onChange={(next) => change(hour, next)}
          />
          {hourCycle === 12 && (
            <TimeColumn
              label="Period"
              options={[
                { value: "AM", label: "AM" },
                { value: "PM", label: "PM" },
              ]}
              value={current && (afternoon ? "PM" : "AM")}
              onChange={(next) =>
                change(pad((Number(hour) % 12) + (next === "PM" ? 12 : 0)), minute)
              }
            />
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
