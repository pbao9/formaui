"use client"

import { useRef, type CSSProperties, type ReactNode } from "react"
import { cn } from "cn"

import { TextMotionShell, useTextLive } from "@/components/forma-ui/text-motion"

export type GradientTextPreset = "forma" | "aurora" | "ember" | "ocean" | "prism"

export const GRADIENT_TEXT_PRESETS: Record<GradientTextPreset, readonly string[]> = {
  forma: ["var(--cobalt)", "var(--coral)", "var(--marigold)", "var(--jade)", "var(--cobalt)"],
  aurora: ["#10b981", "#06b6d4", "#6366f1", "#a855f7", "#10b981"],
  ember: ["#f97316", "#ef4444", "#ec4899", "#f59e0b", "#f97316"],
  ocean: ["#0284c7", "#38bdf8", "#818cf8", "#2dd4bf", "#0284c7"],
  prism: ["#3b82f6", "#ec4899", "#eab308", "#22c55e", "#3b82f6"],
}

export interface GradientTextProps {
  children: ReactNode
  preset?: GradientTextPreset
  colors?: readonly string[]
  speed?: number
  angle?: number
  pill?: boolean
  paused?: boolean
  label?: string
  className?: string
}

export function buildFlowGradient(colors: readonly string[], angle: number): string {
  const stops = colors.length >= 2 ? colors : GRADIENT_TEXT_PRESETS.forma
  return `linear-gradient(${angle}deg, ${stops.join(", ")})`
}

export function GradientText({
  children,
  preset = "forma",
  colors,
  speed = 6,
  angle = 110,
  pill = false,
  paused = false,
  label,
  className,
}: GradientTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const { live, reduced } = useTextLive(rootRef, paused)
  const palette = colors && colors.length >= 2 ? colors : GRADIENT_TEXT_PRESETS[preset]
  const image = buildFlowGradient(palette, angle)
  const safeSpeed = Math.max(1.2, speed)
  const spoken = label ?? (typeof children === "string" ? children : "")

  const gradientMotion: CSSProperties = {
    backgroundImage: image,
    backgroundSize: "240% 240%",
    animation: reduced ? undefined : `forma-tx-gradient ${safeSpeed}s ease-in-out infinite`,
    animationPlayState: live ? "running" : "paused",
  }

  const textStyle: CSSProperties = {
    ...gradientMotion,
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
  }

  if (pill) {
    return (
      <TextMotionShell
        kind="gradient-text"
        label={spoken}
        live={live}
        rootRef={rootRef}
        className={cn(
          "relative inline-flex items-center rounded-full p-[1.5px]",
          className
        )}
        style={gradientMotion}
      >
        <span className="inline-flex items-center rounded-full bg-card px-3.5 py-1">
          <span style={textStyle}>{children}</span>
        </span>
      </TextMotionShell>
    )
  }

  return (
    <TextMotionShell
      kind="gradient-text"
      label={spoken}
      live={live}
      rootRef={rootRef}
      className={cn("inline-block", className)}
    >
      <span style={textStyle}>{children}</span>
    </TextMotionShell>
  )
}

export default GradientText
