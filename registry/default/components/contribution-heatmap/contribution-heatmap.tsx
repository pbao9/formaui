"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type ContributionDay = {
  date: string
  count: number
  level?: 0 | 1 | 2 | 3 | 4
}

export type ContributionTheme = "green" | "blue" | "violet" | "amber"

export type ContributionHeatmapProps = Omit<React.ComponentProps<"figure">, "children"> & {
  data: ContributionDay[]
  title?: string
  subtitle?: string
  unit?: string
  theme?: ContributionTheme
  cellSize?: number
  cellGap?: number
  showWeekdayLabels?: boolean
  showMonthLabels?: boolean
  showLegend?: boolean
  showStats?: boolean
  onDayClick?: (day: ContributionDay) => void
}

const THEME_LEVELS: Record<ContributionTheme, readonly [string, string, string, string, string]> = {
  green: [
    "bg-[#ebedf0] dark:bg-[#161b22]",
    "bg-[#9be9a8] dark:bg-[#0e4429]",
    "bg-[#40c463] dark:bg-[#006d32]",
    "bg-[#30a14e] dark:bg-[#26a641]",
    "bg-[#216e39] dark:bg-[#39d353]",
  ],
  blue: [
    "bg-[#ebedf0] dark:bg-[#161b22]",
    "bg-[#bfdbfe] dark:bg-[#172554]",
    "bg-[#60a5fa] dark:bg-[#1d4ed8]",
    "bg-[#2563eb] dark:bg-[#3b82f6]",
    "bg-[#1e40af] dark:bg-[#60a5fa]",
  ],
  violet: [
    "bg-[#ebedf0] dark:bg-[#161b22]",
    "bg-[#ddd6fe] dark:bg-[#2e1065]",
    "bg-[#a78bfa] dark:bg-[#5b21b6]",
    "bg-[#7c3aed] dark:bg-[#7c3aed]",
    "bg-[#5b21b6] dark:bg-[#a78bfa]",
  ],
  amber: [
    "bg-[#ebedf0] dark:bg-[#161b22]",
    "bg-[#fde68a] dark:bg-[#451a03]",
    "bg-[#fbbf24] dark:bg-[#92400e]",
    "bg-[#d97706] dark:bg-[#d97706]",
    "bg-[#92400e] dark:bg-[#fbbf24]",
  ],
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""]

type GridCell = {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
  weekIndex: number
  dayIndex: number
  isPadding: boolean
}

function parseUtcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1))
}

function formatUtcIso(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, "0")
  const d = String(date.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function formatDisplayDate(iso: string): string {
  const d = parseUtcDate(iso)
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

function computeLevel(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0
  if (maxCount <= 0) return 1
  const ratio = count / maxCount
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

export function ContributionHeatmap({
  data,
  title,
  subtitle,
  unit = "contributions",
  theme = "green",
  cellSize = 12,
  cellGap = 3,
  showWeekdayLabels = true,
  showMonthLabels = true,
  showLegend = true,
  showStats = true,
  onDayClick,
  className,
  ...props
}: ContributionHeatmapProps) {
  const reducedMotion = useReducedMotion()
  const [activeCell, setActiveCell] = React.useState<{ week: number; day: number } | null>(null)
  const [filterLevel, setFilterLevel] = React.useState<number | null>(null)
  const [pinnedLevel, setPinnedLevel] = React.useState<number | null>(null)

  const highlightedLevel = filterLevel ?? pinnedLevel

  const { weeks, monthLabels, totalCount, longestStreak, maxCount } = React.useMemo(() => {
    if (data.length === 0) {
      return {
        weeks: [] as GridCell[][],
        monthLabels: [] as { weekIndex: number; label: string }[],
        totalCount: 0,
        longestStreak: 0,
        maxCount: 0,
      }
    }

    const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date))
    const byDate = new Map<string, ContributionDay>()
    let maxVal = 0
    let sum = 0

    for (const item of sorted) {
      const safeCount = Math.max(0, item.count)
      byDate.set(item.date, { ...item, count: safeCount })
      if (safeCount > maxVal) maxVal = safeCount
      sum += safeCount
    }

    const startDate = parseUtcDate(sorted[0].date)
    const endDate = parseUtcDate(sorted[sorted.length - 1].date)

    const gridStart = new Date(startDate)
    gridStart.setUTCDate(gridStart.getUTCDate() - gridStart.getUTCDay())

    const gridEnd = new Date(endDate)
    gridEnd.setUTCDate(gridEnd.getUTCDate() + (6 - gridEnd.getUTCDay()))

    const builtWeeks: GridCell[][] = []
    const labels: { weekIndex: number; label: string }[] = []
    let cursor = new Date(gridStart)
    let weekIdx = 0
    let lastMonth = -1
    let currentStreak = 0
    let bestStreak = 0

    while (cursor <= gridEnd) {
      const col: GridCell[] = []
      for (let d = 0; d < 7; d++) {
        const iso = formatUtcIso(cursor)
        const isPadding = cursor < startDate || cursor > endDate
        const entry = byDate.get(iso)
        const count = entry?.count ?? 0
        const level = entry?.level ?? computeLevel(count, maxVal)

        if (!isPadding) {
          if (count > 0) {
            currentStreak += 1
            if (currentStreak > bestStreak) bestStreak = currentStreak
          } else {
            currentStreak = 0
          }
        }

        if (d === 0 && !isPadding) {
          const month = cursor.getUTCMonth()
          if (month !== lastMonth) {
            const prevLabel = labels[labels.length - 1]
            if (!prevLabel || weekIdx - prevLabel.weekIndex >= 3) {
              labels.push({ weekIndex: weekIdx, label: MONTH_NAMES[month] })
            }
            lastMonth = month
          }
        }

        col.push({
          date: iso,
          count,
          level,
          weekIndex: weekIdx,
          dayIndex: d,
          isPadding,
        })
        cursor = new Date(cursor.getTime() + 86_400_000)
      }
      builtWeeks.push(col)
      weekIdx += 1
    }

    return {
      weeks: builtWeeks,
      monthLabels: labels,
      totalCount: sum,
      longestStreak: bestStreak,
      maxCount: maxVal,
    }
  }, [data])

  const palette = THEME_LEVELS[theme]
  const colStep = cellSize + cellGap
  const weekdayColW = showWeekdayLabels ? 28 : 0
  const gridWidth = weeks.length * colStep - (weeks.length > 0 ? cellGap : 0)

  const selectedCell =
    activeCell && weeks[activeCell.week]?.[activeCell.day]
      ? weeks[activeCell.week][activeCell.day]
      : null

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (weeks.length === 0) return
    const cur = activeCell ?? { week: weeks.length - 1, day: 0 }
    if (event.key === "ArrowRight") {
      event.preventDefault()
      setActiveCell({ week: Math.min(weeks.length - 1, cur.week + 1), day: cur.day })
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      setActiveCell({ week: Math.max(0, cur.week - 1), day: cur.day })
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveCell({ week: cur.week, day: (cur.day + 1) % 7 })
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveCell({ week: cur.week, day: (cur.day + 6) % 7 })
    } else if (event.key === "Home") {
      event.preventDefault()
      setActiveCell({ week: 0, day: cur.day })
    } else if (event.key === "End") {
      event.preventDefault()
      setActiveCell({ week: weeks.length - 1, day: cur.day })
    } else if (event.key === "Enter" || event.key === " ") {
      if (selectedCell && !selectedCell.isPadding && onDayClick) {
        event.preventDefault()
        onDayClick({
          date: selectedCell.date,
          count: selectedCell.count,
          level: selectedCell.level,
        })
      }
    } else if (event.key === "Escape") {
      setActiveCell(null)
      setPinnedLevel(null)
    }
  }

  const tooltipLeft = selectedCell
    ? weekdayColW + selectedCell.weekIndex * colStep + cellSize / 2
    : 0
  const tooltipTop = selectedCell
    ? (showMonthLabels ? 18 : 0) + selectedCell.dayIndex * colStep
    : 0

  return (
    <figure
      data-slot="contribution-heatmap"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="text-sm font-semibold tracking-tight">
            {title ?? `${totalCount.toLocaleString()} ${unit}`}
          </div>
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>

        {showStats && (
          <div aria-live="polite" className="flex items-center gap-3 font-mono text-xs text-muted-foreground tabular-nums">
            <span>{totalCount.toLocaleString()} total</span>
            <span aria-hidden className="text-border">·</span>
            <span>{longestStreak}d streak</span>
            <span aria-hidden className="text-border">·</span>
            <span>{maxCount} peak</span>
          </div>
        )}
      </div>

      <div
        role="grid"
        tabIndex={0}
        aria-label={`${title ?? "Contribution heatmap"}. Use arrow keys to inspect days.`}
        onKeyDown={handleKeyDown}
        onBlur={() => setActiveCell(null)}
        className="relative overflow-x-auto pb-1 pt-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-xl"
      >
        <div
          className="relative inline-block"
          style={{ width: weekdayColW + gridWidth }}
        >
          <AnimatePresence>
            {selectedCell && !selectedCell.isPadding && (
              <motion.div
                key="cell-tooltip"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 2, scale: 0.97 }}
                transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                style={{
                  left: Math.max(88, Math.min(weekdayColW + gridWidth - 88, tooltipLeft)),
                  top: tooltipTop - 8,
                }}
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border bg-popover/95 px-2.5 py-1 text-[11px] text-popover-foreground shadow-sm backdrop-blur-sm"
              >
                <span className="font-semibold tabular-nums">
                  {selectedCell.count === 0
                    ? `No ${unit}`
                    : `${selectedCell.count.toLocaleString()} ${unit}`}
                </span>{" "}
                <span className="text-muted-foreground">on {formatDisplayDate(selectedCell.date)}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {showMonthLabels && (
            <div
              aria-hidden
              className="relative mb-1.5 h-3.5 text-[10px] font-medium text-muted-foreground"
              style={{ marginLeft: weekdayColW, width: gridWidth }}
            >
              {monthLabels.map((m) => (
                <span
                  key={`${m.weekIndex}-${m.label}`}
                  className="absolute top-0 leading-none"
                  style={{ left: m.weekIndex * colStep }}
                >
                  {m.label}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-start">
            {showWeekdayLabels && (
              <div
                aria-hidden
                className="mr-1.5 flex shrink-0 flex-col text-[10px] font-medium text-muted-foreground"
                style={{ width: weekdayColW - 6, gap: cellGap }}
              >
                {WEEKDAY_LABELS.map((label, idx) => (
                  <span
                    key={idx}
                    className="flex items-center leading-none"
                    style={{ height: cellSize }}
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}

            <div className="flex" style={{ gap: cellGap }}>
              {weeks.map((week, wIdx) => (
                <motion.div
                  key={wIdx}
                  role="row"
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.28,
                    delay: reducedMotion ? 0 : Math.min(wIdx * 0.009, 0.42),
                    ease: [0.23, 1, 0.32, 1],
                  }}
                  className="flex flex-col"
                  style={{ gap: cellGap }}
                >
                  {week.map((cell, dIdx) => {
                    if (cell.isPadding) {
                      return (
                        <span
                          key={cell.date}
                          aria-hidden
                          style={{ width: cellSize, height: cellSize }}
                        />
                      )
                    }
                    const isSelected =
                      activeCell !== null &&
                      activeCell.week === wIdx &&
                      activeCell.day === dIdx
                    const isDimmed =
                      highlightedLevel !== null && cell.level !== highlightedLevel

                    return (
                      <motion.button
                        key={cell.date}
                        type="button"
                        role="gridcell"
                        tabIndex={-1}
                        aria-label={`${cell.count} ${unit} on ${formatDisplayDate(cell.date)}`}
                        aria-selected={isSelected}
                        onMouseEnter={() => setActiveCell({ week: wIdx, day: dIdx })}
                        onMouseLeave={() => setActiveCell(null)}
                        onClick={() => {
                          setActiveCell({ week: wIdx, day: dIdx })
                          onDayClick?.({
                            date: cell.date,
                            count: cell.count,
                            level: cell.level,
                          })
                        }}
                        whileHover={reducedMotion ? undefined : { scale: 1.22 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                        transition={{ duration: 0.12, ease: [0.23, 1, 0.32, 1] }}
                        style={{ width: cellSize, height: cellSize }}
                        className={cn(
                          "block cursor-pointer rounded-[2.5px] ring-1 ring-inset ring-foreground/[0.06] transition-opacity duration-150",
                          palette[cell.level],
                          isDimmed && "opacity-20",
                          isSelected && "z-10 ring-1.5 ring-foreground/80"
                        )}
                      />
                    )
                  })}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showLegend && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>
            {pinnedLevel !== null
              ? `Filtering level ${pinnedLevel} · click again to reset`
              : "Hover or click a level to filter"}
          </span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <div className="flex items-center gap-1" role="group" aria-label="Intensity levels">
              {palette.map((levelClass, lvl) => {
                const active = highlightedLevel === lvl
                return (
                  <motion.button
                    key={lvl}
                    type="button"
                    aria-label={`Filter level ${lvl}`}
                    aria-pressed={pinnedLevel === lvl}
                    whileHover={reducedMotion ? undefined : { scale: 1.2 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                    transition={{ duration: 0.12 }}
                    onMouseEnter={() => setFilterLevel(lvl)}
                    onMouseLeave={() => setFilterLevel(null)}
                    onClick={() => setPinnedLevel((prev) => (prev === lvl ? null : lvl))}
                    className={cn(
                      "size-3 cursor-pointer rounded-[2.5px] ring-1 ring-inset ring-foreground/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      levelClass,
                      active && "ring-1.5 ring-foreground/80"
                    )}
                  />
                )
              })}
            </div>
            <span>More</span>
          </div>
        </div>
      )}
    </figure>
  )
}
