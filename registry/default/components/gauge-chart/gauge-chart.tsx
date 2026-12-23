"use client"

import * as React from "react"
import { cn } from "cn"
import { motion, useReducedMotion } from "motion/react"

export type GaugeSurfaceVariant = "solid" | "glass"

export type GaugeZone = {
  from: number
  to: number
  color: string
  label?: string
}

export type GaugeChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  value: number
  min?: number
  max?: number
  label?: string
  sublabel?: string
  title?: string
  subtitle?: string
  unit?: string
  size?: number
  strokeWidth?: number
  showTicks?: boolean
  tickCount?: number
  zones?: GaugeZone[]
  variant?: GaugeSurfaceVariant
  formatValue?: (value: number) => string
}

const DEFAULT_ZONES: GaugeZone[] = [
  { from: 0, to: 60, color: "#10b981", label: "Good" },
  { from: 60, to: 85, color: "#f59e0b", label: "Warning" },
  { from: 85, to: 100, color: "#ef4444", label: "Critical" },
]

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  }
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, radius, startAngle)
  const end = polarToCartesian(cx, cy, radius, endAngle)
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1"
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`
}

export function GaugeChart({
  value,
  min = 0,
  max = 100,
  label,
  sublabel,
  title,
  subtitle,
  unit = "%",
  size = 240,
  strokeWidth = 16,
  showTicks = true,
  tickCount = 5,
  zones,
  variant = "solid",
  formatValue = (v) => (Number.isInteger(v) ? v.toString() : v.toFixed(1)),
  className,
  ...props
}: GaugeChartProps) {
  const reducedMotion = useReducedMotion()
  const isGlass = variant === "glass"
  const safeSpan = Math.max(1e-6, max - min)
  const clampedValue = Math.max(min, Math.min(max, value))
  const ratio = (clampedValue - min) / safeSpan

  const resolvedZones = React.useMemo<GaugeZone[]>(() => {
    if (zones && zones.length > 0) return zones
    return DEFAULT_ZONES.map((z) => ({
      ...z,
      from: min + (z.from / 100) * safeSpan,
      to: min + (z.to / 100) * safeSpan,
    }))
  }, [zones, min, safeSpan])

  const activeZone = React.useMemo(() => {
    const matched = resolvedZones.find((z, idx) =>
      idx === resolvedZones.length - 1
        ? clampedValue >= z.from && clampedValue <= z.to
        : clampedValue >= z.from && clampedValue < z.to
    )
    return matched ?? resolvedZones[resolvedZones.length - 1]
  }, [resolvedZones, clampedValue])

  const vbW = size
  const vbH = Math.round(size * 0.62)
  const cx = vbW / 2
  const cy = Math.round(size * 0.52)
  const radius = Math.max(40, size / 2 - strokeWidth - 14)
  const zoneBandRadius = radius + strokeWidth / 2 + 5
  const arcLength = Math.PI * radius
  const dashOffset = arcLength * (1 - ratio)
  const fullArcPath = describeArc(cx, cy, radius, 180, 360)
  const activeColor = activeZone?.color ?? "#2563eb"

  const ticks = React.useMemo(() => {
    const count = Math.max(2, tickCount)
    return Array.from({ length: count }, (_, idx) => {
      const t = idx / (count - 1)
      const angle = 180 + t * 180
      const inner = polarToCartesian(cx, cy, radius - strokeWidth / 2 - 4, angle)
      const outer = polarToCartesian(cx, cy, radius - strokeWidth / 2 - 10, angle)
      const textPos = polarToCartesian(cx, cy, radius - strokeWidth / 2 - 20, angle)
      const tickValue = min + t * safeSpan
      return { idx, inner, outer, textPos, tickValue }
    })
  }, [tickCount, cx, cy, radius, strokeWidth, min, safeSpan])

  const needleAngle = 180 + ratio * 180
  const tipPos = polarToCartesian(cx, cy, radius, needleAngle)

  return (
    <figure
      data-slot="gauge-chart"
      className={cn(
        "rounded-2xl p-5 text-card-foreground transition-colors",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      {(title || subtitle) && (
        <figcaption className="mb-3 flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
            {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
          </div>
          {activeZone?.label && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                isGlass ? "border border-foreground/10 bg-background/50" : "bg-muted"
              )}
            >
              <span
                aria-hidden
                className="size-1.5 rounded-full"
                style={{ backgroundColor: activeColor }}
              />
              {activeZone.label}
            </span>
          )}
        </figcaption>
      )}

      <div className="flex flex-col items-center">
        <div
          role="meter"
          aria-valuenow={clampedValue}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-label={title ?? label ?? "Gauge meter"}
          className="relative"
          style={{ width: vbW, height: vbH }}
        >
          <svg
            width={vbW}
            height={vbH}
            viewBox={`0 0 ${vbW} ${vbH}`}
            className="block overflow-visible"
          >
            {resolvedZones.map((zone, idx) => {
              const startT = Math.max(0, Math.min(1, (zone.from - min) / safeSpan))
              const endT = Math.max(0, Math.min(1, (zone.to - min) / safeSpan))
              if (endT <= startT) return null
              const startAngle = 180 + startT * 180
              const endAngle = 180 + endT * 180
              return (
                <path
                  key={`${zone.color}-${idx}`}
                  d={describeArc(cx, cy, zoneBandRadius, startAngle + 0.8, endAngle - 0.8)}
                  fill="none"
                  stroke={zone.color}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeOpacity={0.55}
                />
              )
            })}

            <path
              d={fullArcPath}
              fill="none"
              stroke="currentColor"
              strokeOpacity={isGlass ? 0.14 : 0.1}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />

            <motion.path
              d={fullArcPath}
              fill="none"
              stroke={activeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              initial={
                reducedMotion ? { strokeDashoffset: dashOffset } : { strokeDashoffset: arcLength }
              }
              animate={{ strokeDashoffset: dashOffset, stroke: activeColor }}
              transition={{
                duration: reducedMotion ? 0 : 0.65,
                ease: [0.23, 1, 0.32, 1],
              }}
            />

            <motion.circle
              r={strokeWidth * 0.32}
              fill="var(--background)"
              stroke={activeColor}
              strokeWidth={2.5}
              initial={false}
              animate={{ cx: tipPos.x, cy: tipPos.y, stroke: activeColor }}
              transition={{
                duration: reducedMotion ? 0 : 0.65,
                ease: [0.23, 1, 0.32, 1],
              }}
            />

            {showTicks &&
              ticks.map((tick) => (
                <g key={tick.idx}>
                  <line
                    x1={tick.inner.x}
                    y1={tick.inner.y}
                    x2={tick.outer.x}
                    y2={tick.outer.y}
                    stroke="currentColor"
                    strokeOpacity={0.28}
                    strokeWidth={1.25}
                    strokeLinecap="round"
                  />
                  {(tick.idx === 0 ||
                    tick.idx === ticks.length - 1 ||
                    tick.idx === Math.floor(ticks.length / 2)) && (
                    <text
                      x={tick.textPos.x}
                      y={tick.textPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-muted-foreground font-mono text-[9px] tabular-nums"
                    >
                      {formatValue(tick.tickValue)}
                    </text>
                  )}
                </g>
              ))}
          </svg>

          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-x-0 bottom-1 flex flex-col items-center justify-end text-center"
          >
            <div className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
              {formatValue(clampedValue)}
              {unit && <span className="ml-0.5 text-base font-medium text-muted-foreground">{unit}</span>}
            </div>
            {label && <div className="mt-0.5 text-xs font-medium text-foreground">{label}</div>}
            {sublabel && <div className="text-[11px] text-muted-foreground">{sublabel}</div>}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[11px] text-muted-foreground">
          {resolvedZones.map((zone, idx) => (
            <span key={`${zone.label ?? idx}-${idx}`} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ backgroundColor: zone.color }}
              />
              <span>{zone.label ?? `${formatValue(zone.from)}–${formatValue(zone.to)}`}</span>
            </span>
          ))}
        </div>
      </div>
    </figure>
  )
}
