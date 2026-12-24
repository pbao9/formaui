"use client"

import * as React from "react"
import { cn } from "cn"

const maxDigits = 15

export type CurrencyInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type"
> & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  locale?: string
  suffix?: string
}

export function CurrencyInput({
  value,
  defaultValue = null,
  onValueChange,
  locale = "vi-VN",
  suffix = "₫",
  name,
  className,
  ...props
}: CurrencyInputProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const amount = value === undefined ? internal : value
  const format = (next: number | null) =>
    next === null ? "" : new Intl.NumberFormat(locale).format(next)

  const change = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const caret = input.selectionStart ?? input.value.length
    const digitsBeforeCaret = input.value.slice(0, caret).replace(/\D/g, "").length
    const digits = input.value.replace(/\D/g, "").slice(0, maxDigits)
    const next = digits ? Number(digits) : null
    const text = format(next)

    let position = 0
    for (let seen = 0; position < text.length && seen < digitsBeforeCaret; position++) {
      if (/\d/.test(text[position])) seen++
    }
    input.value = text
    input.setSelectionRange(position, position)
    setInternal(next)
    onValueChange?.(next)
  }

  return (
    <span
      data-slot="currency-input"
      className={cn(
        "flex h-11 w-full items-center gap-2 rounded-lg border border-input bg-card px-3 hover:border-foreground/35 focus-within:border-ring has-aria-invalid:border-red-600",
        className
      )}
    >
      <input
        inputMode="numeric"
        value={format(amount)}
        onChange={change}
        className="min-w-0 flex-1 bg-transparent text-right text-base tabular-nums outline-none sm:text-sm"
        {...props}
      />
      {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
      {name && <input type="hidden" name={name} value={amount ?? ""} />}
    </span>
  )
}
