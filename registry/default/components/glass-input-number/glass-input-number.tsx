"use client"

import * as React from "react"
import { cn } from "cn"
import { Minus, Plus } from "lucide-react"

export type GlassInputNumberProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "prefix" | "type"
> & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  prefix?: React.ReactNode
  suffix?: React.ReactNode
}

const decimalsOf = (value: number) => String(value).split(".")[1]?.length ?? 0

export function GlassInputNumber({
  value,
  defaultValue = null,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  precision,
  prefix,
  suffix,
  disabled,
  className,
  onBlur,
  onKeyDown,
  ...props
}: GlassInputNumberProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState<string | null>(null)
  const current = value === undefined ? internalValue : value
  const format = (next: number | null) =>
    next === null ? "" : precision === undefined ? String(next) : next.toFixed(precision)

  const commit = (next: number | null) => {
    const digits = precision ?? Math.max(decimalsOf(step), decimalsOf(next ?? 0))
    const result =
      next === null
        ? null
        : Number(Math.min(max, Math.max(min, next)).toFixed(Math.min(digits, 20)))
    setDraft(null)
    if (result === current) return
    setInternalValue(result)
    onValueChange?.(result)
  }

  const parseDraft = () => {
    if (draft === null) return current
    if (!draft.trim()) return null
    const parsed = Number(draft.replace(",", "."))
    return Number.isFinite(parsed) ? parsed : current
  }

  const move = (offset: number) => commit((parseDraft() ?? 0) + offset)

  const buttonClass =
    "glass-hover grid h-full w-11 shrink-0 place-items-center disabled:pointer-events-none disabled:opacity-40"

  return (
    <div
      data-slot="glass-input-number"
      className={cn(
        "glass glass-soft flex h-11 w-full items-center overflow-hidden rounded-xl text-foreground has-[input:focus-visible]:outline-1 has-[input:focus-visible]:-outline-offset-1 has-[input:focus-visible]:outline-ring",
        disabled && "opacity-50",
        className
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Decrease"
        disabled={disabled || (current !== null && current <= min)}
        onClick={() => move(-step)}
        className={buttonClass}
      >
        <Minus className="size-4" />
      </button>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1 text-sm">
        {prefix}
        <input
          {...props}
          type="text"
          inputMode="decimal"
          role="spinbutton"
          autoComplete="off"
          disabled={disabled}
          aria-valuenow={current ?? undefined}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          value={draft ?? format(current)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => {
            commit(parseDraft())
            onBlur?.(event)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key]
            if (direction) {
              event.preventDefault()
              move(direction * step * (event.shiftKey ? 10 : 1))
            }
            if (event.key === "Enter") commit(parseDraft())
          }}
          className="field-sizing-content min-w-8 bg-transparent text-center text-base font-medium tabular-nums outline-none sm:text-sm"
        />
        {suffix}
      </div>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Increase"
        disabled={disabled || (current !== null && current >= max)}
        onClick={() => move(step)}
        className={buttonClass}
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}
