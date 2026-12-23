"use client"

import * as React from "react"
import { cn } from "cn"
import { TrendingDown, TrendingUp } from "lucide-react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export type GlassStatisticProps = Omit<React.ComponentProps<"div">, "children" | "prefix"> & {
  label: string
  value: number
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  format?: Intl.NumberFormatOptions
  locale?: string
  change?: number
  changeLabel?: string
  invertChange?: boolean
}

export function GlassStatistic({
  label,
  value,
  prefix,
  suffix,
  format,
  locale = "en",
  change,
  changeLabel,
  invertChange = false,
  className,
  ...props
}: GlassStatisticProps) {
  const reducedMotion = useReducedMotion()
  const shown = useMotionValue(value)
  const formatter = new Intl.NumberFormat(locale, format)
  const text = useTransform(shown, (current) => formatter.format(current))
  const TrendIcon = change && change < 0 ? TrendingDown : TrendingUp
  const good = (change ?? 0) >= 0 !== invertChange

  React.useEffect(() => {
    const controls = animate(shown, value, {
      duration: reducedMotion ? 0 : 0.7,
      ease: [0.2, 0.8, 0.2, 1],
    })
    return () => controls.stop()
  }, [shown, value, reducedMotion])

  return (
    <div
      data-slot="glass-statistic"
      className={cn("glass min-w-0 rounded-3xl p-5 text-foreground", className)}
      {...props}
    >
      <p className="text-sm text-foreground/80">{label}</p>
      <p className="mt-1 flex items-baseline gap-1 text-3xl font-semibold tracking-tight tabular-nums">
        {prefix}
        <motion.span aria-hidden>{text}</motion.span>
        <span className="sr-only">{formatter.format(value)}</span>
        {suffix && <span className="text-lg font-medium">{suffix}</span>}
      </p>
      {change !== undefined && (
        <p className="mt-2 flex items-center gap-1.5 text-sm">
          <span
            className={cn(
              "inline-flex items-center gap-1 font-medium tabular-nums",
              good ? "text-emerald-800 dark:text-emerald-300" : "text-red-800 dark:text-red-300"
            )}
          >
            <TrendIcon className="size-4" aria-hidden />
            {change > 0 && "+"}
            {change}%
          </span>
          {changeLabel}
        </p>
      )}
    </div>
  )
}
