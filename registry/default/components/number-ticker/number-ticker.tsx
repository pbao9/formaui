"use client"

import { useMemo, useRef } from "react"
import { cn } from "cn"

import {
  TEXT_EASE,
  TextMotionShell,
  useTextLive,
} from "@/components/forma-ui/text-motion"

export interface NumberTickerProps {
  value: number
  locale?: string
  currency?: string
  compact?: boolean
  decimals?: number
  prefix?: string
  suffix?: string
  duration?: number
  paused?: boolean
  className?: string
}

export interface TickerSlot {
  key: string
  char: string
  digit: number | null
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

export function formatTickerValue(
  value: number,
  options: {
    locale?: string
    currency?: string
    compact?: boolean
    decimals?: number
    prefix?: string
    suffix?: string
  }
): string {
  const safe = Number.isFinite(value) ? value : 0
  const { locale = "en-US", currency, compact, decimals, prefix = "", suffix = "" } = options
  const formatter = new Intl.NumberFormat(locale, {
    style: currency ? "currency" : "decimal",
    currency,
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals ?? (compact ? 1 : currency ? 2 : 0),
  })
  return `${prefix}${formatter.format(safe)}${suffix}`
}

export function buildTickerSlots(formatted: string): TickerSlot[] {
  const chars = Array.from(formatted)
  let digitIndex = 0
  let symbolIndex = 0
  const reversed = [...chars].reverse()
  const slots = reversed.map((char) => {
    if (char >= "0" && char <= "9") {
      return {
        key: `d-${digitIndex++}`,
        char,
        digit: Number(char),
      }
    }
    return {
      key: `s-${symbolIndex++}-${char}`,
      char,
      digit: null,
    }
  })
  return slots.reverse()
}

export function NumberTicker({
  value,
  locale = "en-US",
  currency,
  compact = false,
  decimals,
  prefix = "",
  suffix = "",
  duration = 560,
  paused = false,
  className,
}: NumberTickerProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const { live, reduced } = useTextLive(rootRef, paused)

  const formatted = useMemo(
    () => formatTickerValue(value, { locale, currency, compact, decimals, prefix, suffix }),
    [value, locale, currency, compact, decimals, prefix, suffix]
  )

  const slots = useMemo(() => buildTickerSlots(formatted), [formatted])
  const safeDuration = Math.max(120, duration)

  return (
    <TextMotionShell
      kind="number-ticker"
      label={formatted}
      live={live}
      rootRef={rootRef}
      className={cn("inline-flex items-center leading-[1.15em] tabular-nums", className)}
    >
      {slots.map((slot, idx) => {
        if (slot.digit === null) {
          return (
            <span key={slot.key} className="inline-block h-[1.15em] leading-[1.15em] whitespace-pre">
              {slot.char}
            </span>
          )
        }
        return (
          <span
            key={slot.key}
            className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15em]"
          >
            <span
              className="flex flex-col will-change-transform"
              style={{
                transform: `translate3d(0, -${slot.digit * 1.15}em, 0)`,
                transition:
                  reduced || paused
                    ? "none"
                    : `transform ${safeDuration + (slots.length - idx) * 28}ms ${TEXT_EASE}`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1.15em] shrink-0 leading-[1.15em] text-center">
                  {d}
                </span>
              ))}
            </span>
          </span>
        )
      })}
    </TextMotionShell>
  )
}

export default NumberTicker
