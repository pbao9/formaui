"use client"

import * as React from "react"
import { cn } from "cn"
import { Plus, X } from "lucide-react"

export type GanttRange = "daily" | "monthly" | "quarterly"

export type GanttStatus = { id: string; name: string; color: string }

export type GanttFeature = {
  id: string
  name: string
  startAt: Date
  endAt: Date | null
  status: GanttStatus
}

export type GanttMove = (id: string, startAt: Date, endAt: Date | null) => void

type GanttContextValue = {
  range: GanttRange
  dayWidth: number
  origin: number
  years: { first: number; last: number }
  today: number
  locale: string
  onAddItem?: (date: Date) => void
  scrollRef: React.RefObject<HTMLDivElement | null>
  scrollToDate: (date: Date) => void
}

const rowHeight = 36
const headerHeight = 60
const edgeScroll = 48
const dayWidths: Record<GanttRange, number> = { daily: 40, monthly: 5, quarterly: 2.5 }

const frameClass =
  "relative isolate flex size-full items-stretch overflow-auto overscroll-x-contain rounded-xl border bg-card text-card-foreground select-none [--gantt-sidebar:0px] has-data-[slot=gantt-sidebar]:[--gantt-sidebar:9rem] sm:has-data-[slot=gantt-sidebar]:[--gantt-sidebar:18rem]"

const GanttContext = React.createContext<GanttContextValue | null>(null)

export function useGantt() {
  const context = React.useContext(GanttContext)
  if (!context) throw new Error("Gantt parts must be rendered inside GanttProvider.")
  return context
}

const toDay = (date: Date) =>
  Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5)

const fromDay = (day: number) => {
  const utc = new Date(day * 864e5)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

const addDays = (date: Date, days: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

const subscribeToNothing = () => () => {}

const formatDay = (date: Date, locale: string) =>
  date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })

const lastDay = (feature: GanttFeature, today: number) =>
  Math.max(toDay(feature.startAt), feature.endAt ? toDay(feature.endAt) : today)

export type GanttProviderProps = {
  range?: GanttRange
  zoom?: number
  locale?: string
  onAddItem?: (date: Date) => void
  children: React.ReactNode
  className?: string
}

export function GanttProvider(props: GanttProviderProps) {
  const today = React.useSyncExternalStore(
    subscribeToNothing,
    () => toDay(new Date()),
    () => null
  )
  if (today === null) return <div aria-busy className={cn(frameClass, props.className)} />
  return <GanttFrame today={today} {...props} />
}

function GanttFrame({
  today,
  range = "monthly",
  zoom = 100,
  locale = "en",
  onAddItem,
  children,
  className,
}: GanttProviderProps & { today: number }) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const centerDay = React.useRef(today)
  const [years, setYears] = React.useState(() => {
    const year = fromDay(today).getFullYear()
    return { first: year - 1, last: year + 1 }
  })
  const dayWidth = (dayWidths[range] * zoom) / 100
  const origin = toDay(new Date(years.first, 0, 1))

  const timelineViewport = () => {
    const frame = scrollRef.current
    if (!frame) return 0
    const sidebar = frame.querySelector<HTMLElement>("[data-slot=gantt-sidebar]")
    return frame.clientWidth - (sidebar?.offsetWidth ?? 0)
  }

  React.useLayoutEffect(() => {
    const frame = scrollRef.current
    if (!frame) return
    frame.scrollLeft =
      (centerDay.current - origin + 0.5) * dayWidth - timelineViewport() / 2
  }, [dayWidth, origin, years])

  const handleScroll = () => {
    const frame = scrollRef.current
    if (!frame) return
    centerDay.current =
      origin + (frame.scrollLeft + timelineViewport() / 2) / dayWidth - 0.5
    const { first, last } = years
    if (frame.scrollLeft < edgeScroll) setYears({ first: first - 1, last })
    else if (frame.scrollLeft + frame.clientWidth > frame.scrollWidth - edgeScroll) {
      setYears({ first, last: last + 1 })
    }
  }

  const scrollToDate = (date: Date) => {
    const year = date.getFullYear()
    if (year < years.first || year > years.last) {
      centerDay.current = toDay(date)
      setYears({ first: Math.min(year, years.first), last: Math.max(year, years.last) })
      return
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    scrollRef.current?.scrollTo({
      left: Math.max(edgeScroll, (toDay(date) - origin) * dayWidth - 24),
      behavior: reduceMotion ? "auto" : "smooth",
    })
  }

  return (
    <GanttContext.Provider
      value={{ range, dayWidth, origin, years, today, locale, onAddItem, scrollRef, scrollToDate }}
    >
      <div
        ref={scrollRef}
        data-slot="gantt"
        onScroll={handleScroll}
        className={cn(frameClass, className)}
      >
        {children}
      </div>
    </GanttContext.Provider>
  )
}

export function GanttSidebar({
  title = "Tasks",
  durationLabel = "Duration",
  children,
  className,
}: {
  title?: string
  durationLabel?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      data-slot="gantt-sidebar"
      className={cn(
        "sticky left-0 z-30 h-max min-h-full w-(--gantt-sidebar) shrink-0 border-r bg-card",
        className
      )}
    >
      <div
        className="sticky top-0 z-10 flex items-end justify-between gap-2.5 border-b bg-card px-3 pb-2 text-xs text-muted-foreground"
        style={{ height: headerHeight }}
      >
        <span className="truncate">{title}</span>
        <span className="hidden shrink-0 sm:block">{durationLabel}</span>
      </div>
      <div className="space-y-4 pb-4">{children}</div>
    </div>
  )
}

export function GanttSidebarGroup({
  name,
  children,
  className,
}: {
  name: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div role="group" aria-label={name} className={className}>
      <p
        className="flex items-center px-3 text-xs text-muted-foreground"
        style={{ height: rowHeight }}
      >
        <span className="truncate">{name}</span>
      </p>
      {children}
    </div>
  )
}

export function GanttSidebarItem({
  feature,
  lanes = 1,
  onSelectItem,
  children,
  className,
}: {
  feature: GanttFeature
  lanes?: number
  onSelectItem?: (id: string) => void
  children?: React.ReactNode
  className?: string
}) {
  const { locale, today, scrollToDate } = useGantt()
  const days = lastDay(feature, today) - toDay(feature.startAt) + 1
  const duration = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "day",
    unitDisplay: "long",
  }).format(days)

  return (
    <button
      type="button"
      onClick={() => {
        scrollToDate(feature.startAt)
        onSelectItem?.(feature.id)
      }}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 px-3 text-left text-xs transition-colors hover:bg-accent focus-visible:-outline-offset-2",
        className
      )}
      style={{ height: rowHeight * lanes }}
    >
      {children ?? (
        <>
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: feature.status.color }}
          />
          <span className="flex-1 truncate font-medium">{feature.name}</span>
          <span className="hidden shrink-0 text-muted-foreground sm:block">{duration}</span>
        </>
      )}
    </button>
  )
}

export function GanttTimeline({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const { years, origin, dayWidth } = useGantt()
  const days = toDay(new Date(years.last + 1, 0, 1)) - origin

  return (
    <div
      data-slot="gantt-timeline"
      className={cn("relative min-h-full shrink-0 overflow-clip", className)}
      style={{ width: days * dayWidth }}
    >
      {children}
    </div>
  )
}

type Month = { year: number; month: number; days: number; weekday: number }

function weekendPattern(weekday: number, dayWidth: number): React.CSSProperties {
  const saturday = ((6 - weekday + 7) % 7) * dayWidth
  return {
    backgroundImage: `linear-gradient(to right, color-mix(in oklab, var(--muted) 75%, transparent) ${2 * dayWidth}px, transparent 0), linear-gradient(to right, color-mix(in oklab, var(--border) 55%, transparent) 1px, transparent 0)`,
    backgroundSize: `${7 * dayWidth}px 100%, ${dayWidth}px 100%`,
    backgroundPosition: `${saturday}px 0, 0 0`,
  }
}

export function GanttHeader({ className }: { className?: string }) {
  const { range, years, dayWidth, locale, onAddItem } = useGantt()

  const months: Month[] = Array.from(
    { length: (years.last - years.first + 1) * 12 },
    (_, index) => {
      const year = years.first + Math.floor(index / 12)
      const month = index % 12
      return {
        year,
        month,
        days: new Date(year, month + 1, 0).getDate(),
        weekday: new Date(year, month, 1).getDay(),
      }
    }
  )
  const groupSize = { daily: 1, monthly: 12, quarterly: 3 }[range]
  const groups = Array.from({ length: months.length / groupSize }, (_, index) =>
    months.slice(index * groupSize, (index + 1) * groupSize)
  )

  const groupTitle = ({ year, month }: Month) => {
    if (range === "monthly") return year
    if (range === "quarterly") return `Q${month / 3 + 1} ${year}`
    return new Date(year, month, 1).toLocaleDateString(locale, { month: "long", year: "numeric" })
  }

  return (
    <>
      <div
        className={cn("sticky top-0 z-20 flex border-b bg-card text-xs", className)}
        style={{ height: headerHeight }}
      >
        {groups.map((group) => (
          <div
            key={`${group[0].year}-${group[0].month}`}
            className="shrink-0 [content-visibility:auto]"
            style={{ width: group.reduce((total, { days }) => total + days, 0) * dayWidth }}
          >
            <p className="sticky left-(--gantt-sidebar) w-max px-3 pt-2 leading-5 text-muted-foreground">
              {groupTitle(group[0])}
            </p>
            <div className="flex pt-1.5">
              {range === "daily"
                ? Array.from({ length: group[0].days }, (_, index) => (
                    <span
                      key={index}
                      className="shrink-0 overflow-hidden text-center leading-5 whitespace-nowrap tabular-nums"
                      style={{ width: dayWidth }}
                    >
                      {index + 1}
                      {dayWidth >= 34 && (
                        <span className="ml-1 text-muted-foreground">
                          {new Date(group[0].year, group[0].month, index + 1).toLocaleDateString(
                            locale,
                            { weekday: "narrow" }
                          )}
                        </span>
                      )}
                    </span>
                  ))
                : group.map(({ year, month, days }) => (
                    <span
                      key={month}
                      className="shrink-0 truncate text-center leading-5"
                      style={{ width: days * dayWidth }}
                    >
                      {new Date(year, month, 1).toLocaleDateString(locale, { month: "short" })}
                    </span>
                  ))}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 flex" style={{ top: headerHeight }}>
        {months.map(({ year, month, days, weekday }) => (
          <div
            key={`${year}-${month}`}
            className="shrink-0 shadow-[inset_1px_0_0_var(--border)]"
            style={{
              width: days * dayWidth,
              ...(range === "daily" && weekendPattern(weekday, dayWidth)),
            }}
          />
        ))}
      </div>
      {onAddItem && <GanttAddLayer onAddItem={onAddItem} />}
    </>
  )
}

const pillClass =
  "flex w-max items-center gap-1 rounded-full border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground tabular-nums shadow-sm"

function usePointerDay() {
  const { origin, dayWidth } = useGantt()
  const [pointer, setPointer] = React.useState<{ day: number; y: number } | null>(null)

  const locate = (event: React.PointerEvent | React.MouseEvent) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      day: origin + Math.floor((event.clientX - rect.left) / dayWidth),
      y: event.clientY - rect.top,
    }
  }

  return {
    pointer,
    left: pointer ? (pointer.day - origin + 0.5) * dayWidth : 0,
    locate,
    handlers: {
      onPointerMove: (event: React.PointerEvent) => {
        if (event.pointerType !== "touch") setPointer(locate(event))
      },
      onPointerLeave: () => setPointer(null),
    },
  }
}

function GanttAddLayer({ onAddItem }: { onAddItem: (date: Date) => void }) {
  const { locale } = useGantt()
  const { pointer, left, locate, handlers } = usePointerDay()

  return (
    <div
      className="absolute inset-x-0 bottom-0 cursor-copy"
      style={{ top: headerHeight }}
      onClick={(event) => onAddItem(fromDay(locate(event).day))}
      {...handlers}
    >
      {pointer && (
        <span
          className={cn(pillClass, "pointer-events-none absolute -translate-1/2 border-dashed")}
          style={{ left, top: pointer.y }}
        >
          <Plus className="size-3" aria-hidden />
          {formatDay(fromDay(pointer.day), locale)}
        </span>
      )}
    </div>
  )
}

export function GanttCreateMarkerTrigger({
  onCreateMarker,
  className,
}: {
  onCreateMarker: (date: Date) => void
  className?: string
}) {
  const { locale } = useGantt()
  const { pointer, left, locate, handlers } = usePointerDay()

  return (
    <div className={cn("pointer-events-none absolute inset-0 z-20", className)}>
      <div
        className="pointer-events-auto sticky top-0 cursor-copy"
        style={{ height: headerHeight }}
        onClick={(event) => onCreateMarker(fromDay(locate(event).day))}
        {...handlers}
      >
        {pointer && (
          <span
            className={cn(pillClass, "pointer-events-none absolute bottom-1 -translate-x-1/2")}
            style={{ left }}
          >
            <Plus className="size-3" aria-hidden />
            {formatDay(fromDay(pointer.day), locale)}
          </span>
        )}
      </div>
    </div>
  )
}

export function GanttFeatureList({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("pointer-events-none relative space-y-4 pb-4", className)}>{children}</div>
  )
}

export function GanttFeatureListGroup({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className} style={{ paddingTop: rowHeight }}>
      {children}
    </div>
  )
}

type DragMode = "move" | "start" | "end"

function shiftFeature(feature: GanttFeature, mode: DragMode, days: number, today: number) {
  const { startAt, endAt } = feature
  const length = lastDay(feature, today) - toDay(startAt)
  if (mode === "move") {
    return { startAt: addDays(startAt, days), endAt: endAt && addDays(endAt, days) }
  }
  if (mode === "start") return { startAt: addDays(startAt, Math.min(days, length)), endAt }
  const visibleEnd = endAt ?? fromDay(lastDay(feature, today))
  return { startAt, endAt: addDays(visibleEnd, Math.max(days, -length)) }
}

export type GanttFeatureItemProps = GanttFeature & {
  onMove?: GanttMove
  children?: React.ReactNode
  className?: string
}

export function GanttFeatureItem({
  onMove,
  children,
  className,
  ...feature
}: GanttFeatureItemProps) {
  const { origin, dayWidth, today, locale, scrollRef } = useGantt()
  const hintId = React.useId()
  const pointer = React.useRef<{ mode: DragMode; x: number; scroll: number } | null>(null)
  const [drag, setDrag] = React.useState<{ mode: DragMode; days: number } | null>(null)

  const dates = drag ? shiftFeature(feature, drag.mode, drag.days, today) : feature
  const shown = { ...feature, ...dates }
  const start = toDay(shown.startAt)
  const width = (lastDay(shown, today) - start + 1) * dayWidth
  const dateText = `${formatDay(shown.startAt, locale)} – ${
    shown.endAt ? formatDay(shown.endAt, locale) : "…"
  }`

  const commit = (mode: DragMode, days: number) => {
    if (!days) return
    const next = shiftFeature(feature, mode, days, today)
    onMove?.(feature.id, next.startAt, next.endAt)
  }

  const cancel = () => {
    pointer.current = null
    setDrag(null)
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !scrollRef.current) return
    const edge = (event.target as HTMLElement).closest<HTMLElement>("[data-edge]")
    pointer.current = {
      mode: (edge?.dataset.edge as DragMode | undefined) ?? "move",
      x: event.clientX,
      scroll: scrollRef.current.scrollLeft,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: React.PointerEvent) => {
    const frame = scrollRef.current
    if (!pointer.current || !frame) return
    const { mode, x, scroll } = pointer.current
    const rect = frame.getBoundingClientRect()
    if (drag && event.clientX > rect.right - edgeScroll) frame.scrollLeft += 12
    if (drag && event.clientX < rect.right - frame.clientWidth + edgeScroll) frame.scrollLeft -= 12
    const days = Math.round((event.clientX - x + frame.scrollLeft - scroll) / dayWidth)
    if (days || drag) setDrag({ mode, days })
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && pointer.current) return cancel()
    if (event.target !== event.currentTarget) return
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    commit(event.shiftKey ? "end" : "move", event.key === "ArrowRight" ? 1 : -1)
  }

  return (
    <div className={cn("relative", className)} style={{ height: rowHeight }}>
      <div
        role="group"
        tabIndex={0}
        title={`${feature.name}, ${dateText}`}
        aria-label={feature.name}
        aria-describedby={onMove && hintId}
        onKeyDown={onMove && handleKeyDown}
        onPointerDown={onMove && handlePointerDown}
        onPointerMove={onMove && handlePointerMove}
        onPointerUp={() => {
          if (drag) commit(drag.mode, drag.days)
          cancel()
        }}
        onPointerCancel={cancel}
        className={cn(
          "group pointer-events-auto absolute inset-y-1 flex items-center rounded-md border border-[color-mix(in_oklab,var(--status)_50%,var(--card))] bg-[color-mix(in_oklab,var(--status)_20%,var(--card))] text-xs",
          onMove && "cursor-grab touch-none",
          drag && "z-10 cursor-grabbing shadow-md"
        )}
        style={
          {
            left: (start - origin) * dayWidth,
            width,
            "--status": feature.status.color,
          } as React.CSSProperties
        }
      >
        <div className="sticky left-(--gantt-sidebar) flex max-w-full min-w-0 items-center gap-2 truncate px-2.5">
          {children ?? <span className="truncate">{feature.name}</span>}
        </div>
        <span aria-live="polite" className="sr-only">
          {dateText}
        </span>
        {onMove && (
          <span id={hintId} className="sr-only">
            Left and right arrow keys move by a day. Hold Shift to change the end date.
          </span>
        )}
        {onMove &&
          width >= 24 &&
          (["start", "end"] as const).map((edge) => (
            <span
              key={edge}
              data-edge={edge}
              className={cn(
                "absolute inset-y-0 w-2 cursor-ew-resize after:absolute after:inset-y-1.5 after:left-[3px] after:w-0.5 after:rounded-full after:bg-foreground/55 after:opacity-0 after:transition-opacity group-hover:after:opacity-100",
                edge === "start" ? "left-0" : "right-0"
              )}
            />
          ))}
        {drag && (
          <span
            aria-hidden
            className={cn(
              pillClass,
              "pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2"
            )}
          >
            {dateText}
          </span>
        )}
      </div>
    </div>
  )
}

export function getGanttLanes(features: GanttFeature[], today = toDay(new Date())) {
  const laneEnds: number[] = []
  const placed = [...features]
    .sort((a, b) => toDay(a.startAt) - toDay(b.startAt))
    .map((feature) => {
      const free = laneEnds.findIndex((end) => end < toDay(feature.startAt))
      const lane = free === -1 ? laneEnds.length : free
      laneEnds[lane] = lastDay(feature, today)
      return { feature, lane }
    })
  return { placed, count: Math.max(1, laneEnds.length) }
}

export function GanttFeatureRow({
  features,
  onMove,
  children,
  className,
}: {
  features: GanttFeature[]
  onMove?: GanttMove
  children?: (feature: GanttFeature) => React.ReactNode
  className?: string
}) {
  const { today } = useGantt()
  const { placed, count } = getGanttLanes(features, today)

  return (
    <div className={cn("relative", className)} style={{ height: count * rowHeight }}>
      {placed.map(({ feature, lane }) => (
        <div
          key={feature.id}
          className="absolute inset-x-0"
          style={{ top: lane * rowHeight }}
        >
          <GanttFeatureItem {...feature} onMove={onMove}>
            {children?.(feature)}
          </GanttFeatureItem>
        </div>
      ))}
    </div>
  )
}

export function GanttMarker({
  id,
  date,
  label,
  onRemove,
  className,
}: {
  id: string
  date: Date
  label: string
  onRemove?: (id: string) => void
  className?: string
}) {
  const { origin, dayWidth, locale } = useGantt()

  return (
    <div
      className={cn(
        "pointer-events-none absolute bottom-0 z-10 w-0 text-foreground [--marker:var(--muted-foreground)]",
        className
      )}
      style={{ top: headerHeight, left: (toDay(date) - origin + 0.5) * dayWidth }}
    >
      <div className="absolute inset-y-0 w-px -translate-x-1/2 bg-(--marker)" />
      <div className="sticky" style={{ top: headerHeight }}>
        <div className="group pointer-events-auto flex w-max -translate-x-1/2 items-center gap-1 rounded-b-md border border-t-0 border-(--marker) bg-card px-2 py-1 text-xs">
          {label}
          <span className="hidden opacity-75 group-focus-within:inline group-hover:inline">
            {formatDay(date, locale)}
          </span>
          {onRemove && (
            <button
              type="button"
              aria-label={`Remove ${label}`}
              onClick={() => onRemove(id)}
              className="-mr-1 grid size-4 cursor-pointer place-items-center rounded-sm hover:bg-accent"
            >
              <X className="size-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function GanttToday({ label = "Today", className }: { label?: string; className?: string }) {
  const { today } = useGantt()
  return (
    <GanttMarker
      id="today"
      date={fromDay(today)}
      label={label}
      className={cn("text-primary [--marker:var(--primary)]", className)}
    />
  )
}
