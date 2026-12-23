"use client"

import * as React from "react"
import { cn } from "cn"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"

export type EvalMetric = {
  id: string
  label: string
  score: number
  threshold?: number
}

export type EvalScoreProps = Omit<React.ComponentProps<"figure">, "children"> & {
  title?: string
  subtitle?: string
  score: number
  maxScore?: number
  threshold?: number
  metrics?: EvalMetric[]
  segments?: number
}

export function EvalScore({
  title = "Evaluation Score",
  subtitle,
  score,
  maxScore = 100,
  threshold = 80,
  metrics = [],
  segments = 24,
  className,
  ...props
}: EvalScoreProps) {
  const reducedMotion = useReducedMotion()
  const scoreMotion = useMotionValue(reducedMotion ? score : 0)
  const displayScore = useTransform(scoreMotion, (v) => Math.round(v))

  React.useEffect(() => {
    const controls = animate(scoreMotion, score, {
      duration: reducedMotion ? 0 : 0.65,
      ease: [0.23, 1, 0.32, 1],
    })
    return () => controls.stop()
  }, [score, scoreMotion, reducedMotion])

  const ratio = Math.max(0, Math.min(1, score / Math.max(1, maxScore)))
  const filledSegments = Math.round(ratio * segments)
  const thresholdIndex = Math.round((threshold / Math.max(1, maxScore)) * segments)
  const passed = score >= threshold

  return (
    <figure
      data-slot="eval-score"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold tracking-tight">{title}</div>
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>
        <div className="text-right">
          <div className="flex items-baseline justify-end gap-1 font-mono">
            <motion.span aria-hidden className="text-2xl font-semibold tracking-tight tabular-nums">
              {displayScore}
            </motion.span>
            <span className="sr-only">{score}</span>
            <span className="text-xs text-muted-foreground">/ {maxScore}</span>
          </div>
          <span
            className={cn(
              "mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium",
              passed
                ? "bg-emerald-500/14 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/16 text-amber-800 dark:text-amber-300"
            )}
          >
            {passed ? `Above ${threshold} gate` : `Below ${threshold} gate`}
          </span>
        </div>
      </div>

      <div
        role="meter"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={maxScore}
        aria-valuenow={score}
        className="mt-4 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: segments }).map((_, idx) => {
          const isFilled = idx < filledSegments
          const isGate = idx === thresholdIndex - 1
          return (
            <div key={idx} className="relative flex flex-col items-center">
              <motion.span
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0.25, scaleY: 0.5 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.28,
                  delay: reducedMotion ? 0 : idx * 0.016,
                  ease: [0.23, 1, 0.32, 1],
                }}
                style={{ transformOrigin: "bottom" }}
                className={cn(
                  "h-6 w-full rounded-[3px] transition-colors",
                  isFilled
                    ? passed
                      ? "bg-emerald-500 dark:bg-emerald-400"
                      : "bg-amber-500 dark:bg-amber-400"
                    : "bg-muted"
                )}
              />
              {isGate && (
                <span
                  aria-hidden
                  className="mt-1 h-1.5 w-0.5 rounded-full bg-foreground/60"
                />
              )}
            </div>
          )
        })}
      </div>

      {metrics.length > 0 && (
        <ul className="mt-4 space-y-2.5 border-t pt-4">
          {metrics.map((metric, idx) => {
            const pct = Math.max(0, Math.min(100, (metric.score / Math.max(1, maxScore)) * 100))
            const gate = metric.threshold ?? threshold
            const ok = metric.score >= gate
            return (
              <li key={metric.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{metric.label}</span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {metric.score} / {maxScore}
                  </span>
                </div>
                <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={reducedMotion ? { scaleX: pct / 100 } : { scaleX: 0 }}
                    animate={{ scaleX: pct / 100 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.52,
                      delay: reducedMotion ? 0 : 0.1 + idx * 0.06,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                    style={{ transformOrigin: "left" }}
                    className={cn(
                      "h-full w-full rounded-full",
                      ok ? "bg-primary" : "bg-amber-500"
                    )}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </figure>
  )
}
