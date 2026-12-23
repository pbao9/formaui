"use client"

import * as React from "react"
import { cn } from "cn"
import { CalendarDays, X } from "lucide-react"
import { Popover } from "radix-ui"

import { GlassCalendar, type GlassCalendarProps } from "@/components/forma-ui/glass-calendar"

export type GlassDateRange = { from: Date; to: Date | null }

type SharedProps = Pick<
  GlassCalendarProps,
  "min" | "max" | "isDateDisabled" | "weekStartsOn" | "locale" | "className"
> & {
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

export type GlassDatePickerProps = SharedProps & {
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
  presets?: { label: string; value: Date }[]
}

export type GlassDateRangePickerProps = SharedProps & {
  value?: GlassDateRange | null
  defaultValue?: GlassDateRange | null
  onValueChange?: (value: GlassDateRange | null) => void
  presets?: { label: string; value: GlassDateRange }[]
}

type PickerFrameProps = Omit<
  SharedProps,
  "min" | "max" | "isDateDisabled" | "weekStartsOn" | "locale"
> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  text: string | null
  presets?: { label: string; onSelect: () => void }[]
  onClear: () => void
  children: React.ReactNode
}

function PickerFrame({
  open,
  onOpenChange,
  text,
  placeholder,
  clearable = true,
  presets = [],
  onClear,
  disabled,
  className,
  children,
  ...props
}: PickerFrameProps) {
  const canClear = clearable && text !== null && !disabled

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <div className={cn("relative w-full", className)}>
        <Popover.Trigger
          data-slot="glass-date-picker"
          role="combobox"
          disabled={disabled}
          className={cn(
            "glass glass-soft flex h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-left text-sm text-foreground disabled:opacity-50",
            canClear && "pr-11"
          )}
          {...props}
        >
          <CalendarDays className="size-4 shrink-0" aria-hidden />
          <span className={cn("truncate", !text && "text-foreground/75")}>
            {text ?? placeholder}
          </span>
        </Popover.Trigger>
        {canClear && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={onClear}
            className="glass-hover absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-lg"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          collisionPadding={12}
          aria-label={placeholder}
          onOpenAutoFocus={(event) => {
            const day = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(
              '[data-day][tabindex="0"]:not(:disabled)'
            )
            if (!day) return
            event.preventDefault()
            day.focus()
          }}
          className="glass glass-strong z-50 flex max-h-(--radix-popover-content-available-height) origin-(--radix-popover-content-transform-origin) flex-col overflow-y-auto rounded-3xl p-3 text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          {children}
          {presets.length > 0 && (
            <div className="mt-2 flex max-w-70 flex-wrap gap-1 border-t border-foreground/15 pt-2">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={preset.onSelect}
                  className="glass-hover h-8 rounded-full px-3 text-xs font-medium"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

const formatDate = (date: Date, locale: string) =>
  date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })

export function GlassDatePicker({
  value,
  defaultValue = null,
  onValueChange,
  placeholder = "Choose a date",
  presets,
  locale = "en",
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  ...props
}: GlassDatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = value === undefined ? internalValue : value

  const change = (next: Date | null) => {
    setInternalValue(next)
    onValueChange?.(next)
    setOpen(false)
  }

  return (
    <PickerFrame
      open={open}
      onOpenChange={setOpen}
      text={current && formatDate(current, locale)}
      placeholder={placeholder}
      presets={presets?.map(({ label, value: date }) => ({ label, onSelect: () => change(date) }))}
      onClear={() => change(null)}
      {...props}
    >
      <GlassCalendar
        bare
        value={current}
        onValueChange={change}
        {...{ locale, min, max, isDateDisabled, weekStartsOn }}
      />
    </PickerFrame>
  )
}

export function GlassDateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  placeholder = "Choose dates",
  presets,
  locale = "en",
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  ...props
}: GlassDateRangePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [pendingStart, setPendingStart] = React.useState<Date | null>(null)
  const current = value === undefined ? internalValue : value
  const shown = pendingStart ? { from: pendingStart, to: null } : current

  const change = (next: GlassDateRange | null) => {
    setPendingStart(null)
    setInternalValue(next)
    onValueChange?.(next)
    setOpen(false)
  }

  return (
    <PickerFrame
      open={open}
      onOpenChange={(next) => {
        setPendingStart(null)
        setOpen(next)
      }}
      text={
        shown &&
        `${formatDate(shown.from, locale)} – ${shown.to ? formatDate(shown.to, locale) : "…"}`
      }
      placeholder={placeholder}
      presets={presets?.map(({ label, value: range }) => ({
        label,
        onSelect: () => change(range),
      }))}
      onClear={() => change(null)}
      {...props}
    >
      <GlassCalendar
        bare
        value={shown?.from ?? null}
        rangeEnd={shown?.to}
        onValueChange={(date) => {
          if (!pendingStart) setPendingStart(date)
          else if (date < pendingStart) change({ from: date, to: pendingStart })
          else change({ from: pendingStart, to: date })
        }}
        {...{ locale, min, max, isDateDisabled, weekStartsOn }}
      />
    </PickerFrame>
  )
}
