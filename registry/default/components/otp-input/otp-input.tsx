"use client"

import * as React from "react"
import { cn } from "cn"

export type OtpInputVariant = "solid" | "glass"
export type OtpInputMode = "numeric" | "alphanumeric"

export type OtpInputProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  length?: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
  mode?: OtpInputMode
  separatorAfter?: number
  mask?: boolean
  error?: boolean | string
  disabled?: boolean
  autoFocus?: boolean
  label?: string
  name?: string
  variant?: OtpInputVariant
}

function sanitizeOtp(raw: string, mode: OtpInputMode) {
  return mode === "numeric" ? raw.replace(/[^0-9]/g, "") : raw.replace(/[^a-zA-Z0-9]/g, "")
}

export function OtpInput({
  length = 6,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  mode = "numeric",
  separatorAfter,
  mask = false,
  error = false,
  disabled = false,
  autoFocus = false,
  label,
  name,
  variant = "solid",
  className,
  ...props
}: OtpInputProps) {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState(() =>
    sanitizeOtp(defaultValue, mode).slice(0, length)
  )
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([])
  const groupId = React.useId()
  const errorId = React.useId()

  const currentValue = isControlled ? sanitizeOtp(value, mode).slice(0, length) : internalValue
  const slots = Array.from({ length }, (_, index) => currentValue[index] ?? "")
  const hasError = Boolean(error)
  const errorMessage = typeof error === "string" ? error : undefined
  const isGlass = variant === "glass"

  const commitValue = (next: string) => {
    const cleaned = sanitizeOtp(next, mode).slice(0, length)
    if (!isControlled) {
      setInternalValue(cleaned)
    }
    onChange?.(cleaned)
    if (cleaned.length === length) {
      onComplete?.(cleaned)
    }
  }

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index))
    inputRefs.current[clamped]?.focus()
    inputRefs.current[clamped]?.select()
  }

  const handleChange = (index: number, raw: string) => {
    const cleaned = sanitizeOtp(raw, mode)
    if (!cleaned) {
      const nextSlots = [...slots]
      nextSlots[index] = ""
      commitValue(nextSlots.join(""))
      return
    }

    const nextSlots = [...slots]
    for (let offset = 0; offset < cleaned.length && index + offset < length; offset++) {
      nextSlots[index + offset] = cleaned[offset]
    }
    const nextValue = nextSlots.join("")
    commitValue(nextValue)

    const nextFocus = Math.min(length - 1, index + cleaned.length)
    focusSlot(nextFocus)
  }

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault()
      const nextSlots = [...slots]
      if (nextSlots[index]) {
        nextSlots[index] = ""
        commitValue(nextSlots.join(""))
      } else if (index > 0) {
        nextSlots[index - 1] = ""
        commitValue(nextSlots.join(""))
        focusSlot(index - 1)
      }
    } else if (event.key === "Delete") {
      event.preventDefault()
      const nextSlots = [...slots]
      nextSlots[index] = ""
      commitValue(nextSlots.join(""))
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      if (index > 0) focusSlot(index - 1)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      if (index < length - 1) focusSlot(index + 1)
    } else if (event.key === "Home") {
      event.preventDefault()
      focusSlot(0)
    } else if (event.key === "End") {
      event.preventDefault()
      focusSlot(length - 1)
    }
  }

  const handlePaste = (index: number, event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const pasted = sanitizeOtp(event.clipboardData.getData("text"), mode)
    if (!pasted) return

    const startIndex = pasted.length >= length ? 0 : index
    const nextSlots = [...slots]
    for (let offset = 0; offset < pasted.length && startIndex + offset < length; offset++) {
      nextSlots[startIndex + offset] = pasted[offset]
    }
    const nextValue = nextSlots.join("")
    commitValue(nextValue)

    const nextFocus = Math.min(length - 1, startIndex + pasted.length)
    focusSlot(nextFocus)
  }

  return (
    <div
      data-slot="otp-input"
      data-variant={variant}
      className={cn("inline-flex flex-col gap-2", className)}
      {...props}
    >
      {label && (
        <label htmlFor={`${groupId}-0`} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      {name && <input type="hidden" name={name} value={currentValue} />}
      <div
        role="group"
        aria-label={label ?? "One-time verification code"}
        aria-describedby={errorMessage ? errorId : undefined}
        className="flex items-center gap-2"
      >
        {slots.map((char, index) => (
          <React.Fragment key={index}>
            <input
              ref={(node) => {
                inputRefs.current[index] = node
              }}
              id={`${groupId}-${index}`}
              type={mask ? "password" : "text"}
              inputMode={mode === "numeric" ? "numeric" : "text"}
              autoComplete={index === 0 ? "one-time-code" : "off"}
              autoFocus={autoFocus && index === 0}
              disabled={disabled}
              value={char}
              maxLength={length}
              aria-label={`Character ${index + 1} of ${length}`}
              aria-invalid={hasError || undefined}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={(event) => handlePaste(index, event)}
              onFocus={(event) => event.currentTarget.select()}
              className={cn(
                "h-12 w-10 rounded-xl text-center font-mono text-lg font-semibold text-foreground outline-none transition-colors focus:border-ring disabled:cursor-not-allowed disabled:opacity-50 sm:w-11",
                isGlass
                  ? "glass glass-soft"
                  : "border border-input bg-card shadow-xs hover:border-foreground/35",
                hasError && "border-destructive text-destructive"
              )}
            />
            {separatorAfter !== undefined && index === separatorAfter - 1 && index < length - 1 && (
              <span aria-hidden className="px-0.5 text-muted-foreground select-none">
                -
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
      {errorMessage && (
        <p id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
