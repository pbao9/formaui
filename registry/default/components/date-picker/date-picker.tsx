"use client"

import * as React from "react"
import { cn } from "cn"
import { CalendarDays, X } from "lucide-react"
import { Popover } from "radix-ui"

import { Calendar, type CalendarProps } from "@/components/forma-ui/calendar"
import { toLunar } from "@/components/forma-ui/vietnamese-lunar"

export type DateFieldProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  text: React.ReactNode
  placeholder: string
  locale?: string
  presets?: { label: string; onSelect: () => void }[]
  onClear: () => void
  clearable?: boolean
  disabled?: boolean
  id?: string
  className?: string
  children: React.ReactNode
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export function toIsoDay(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${year}-${month}-${String(date.getDate()).padStart(2, "0")}`
}

export const formatDay = (date: Date, locale: string) =>
  date.toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric" })

export function DateField({
  open,
  onOpenChange,
  text,
  placeholder,
  locale = "en",
  presets = [],
  onClear,
  clearable = true,
  disabled,
  className,
  children,
  ...props
}: DateFieldProps) {
  const canClear = clearable && Boolean(text) && !disabled

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <div className={cn("relative w-full", className)}>
        <Popover.Trigger
          data-slot="date-field"
          role="combobox"
          disabled={disabled}
          className={cn(
            "flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-card px-3 text-left text-base text-card-foreground transition-colors outline-none hover:border-foreground/35 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 data-[state=open]:border-ring sm:text-sm",
            canClear && "pr-11"
          )}
          {...props}
        >
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", !text && "text-muted-foreground")}>
            {text || placeholder}
          </span>
        </Popover.Trigger>
        {canClear && (
          <button
            type="button"
            aria-label={locale.startsWith("vi") ? "Xóa ngày" : "Clear date"}
            onClick={onClear}
            className="absolute top-1.5 right-1.5 grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          aria-label={placeholder}
          onOpenAutoFocus={(event) => {
            const day = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(
              '[data-day][tabindex="0"]'
            )
            if (!day) return
            event.preventDefault()
            day.focus()
          }}
          className="z-50 max-h-(--radix-popover-content-available-height) origin-(--radix-popover-content-transform-origin) overflow-y-auto rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          {presets.length > 0 && (
            <div className="mb-2 flex w-0 min-w-full flex-wrap gap-1.5 border-b pb-3">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={preset.onSelect}
                  className="h-8 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors hover:bg-accent"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export type DatePickerProps = Pick<
  CalendarProps,
  "min" | "max" | "isDateDisabled" | "weekStartsOn" | "locale" | "lunar" | "defaultMonth"
> &
  Pick<
    DateFieldProps,
    | "clearable"
    | "disabled"
    | "id"
    | "className"
    | "aria-label"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-invalid"
  > & {
    value?: Date | null
    defaultValue?: Date | null
    onValueChange?: (value: Date | null) => void
    presets?: { label: string; value: Date }[]
    placeholder?: string
    name?: string
  }

export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  presets,
  placeholder,
  name,
  locale = "en",
  lunar,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  defaultMonth,
  ...props
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = value === undefined ? internalValue : value
  const isVietnamese = locale.startsWith("vi")

  const change = (next: Date | null) => {
    setInternalValue(next)
    onValueChange?.(next)
    setOpen(false)
  }

  const lunarSuffix = () => {
    if (!current || !lunar) return null
    const { day, month, leap } = toLunar(current)
    const leapMark = leap ? (isVietnamese ? " nhuận" : " leap") : ""
    return (
      <span className="ml-2 text-muted-foreground">
        {day}/{month}
        {leapMark} {isVietnamese ? "âm lịch" : "lunar"}
      </span>
    )
  }

  return (
    <>
      <DateField
        open={open}
        onOpenChange={setOpen}
        text={
          current && (
            <>
              {formatDay(current, locale)}
              {lunarSuffix()}
            </>
          )
        }
        placeholder={placeholder ?? (isVietnamese ? "Chọn ngày" : "Choose a date")}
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
          value={current}
          onValueChange={change}
          {...{ locale, lunar, min, max, isDateDisabled, weekStartsOn, defaultMonth }}
        />
      </DateField>
      {name && (
        <input
          type="hidden"
          name={name}
          value={current ? toIsoDay(current) : ""}
          disabled={props.disabled}
        />
      )}
    </>
  )
}
