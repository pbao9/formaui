"use client"

import { useRef, type CSSProperties } from "react"
import { cn } from "cn"

import { TextMotionShell, useTextLive } from "@/components/forma-ui/text-motion"

export type ShimmerTone =
  | "neutral"
  | "primary"
  | "cobalt"
  | "jade"
  | "coral"
  | "marigold"

export type ShimmerVariant = "sweep" | "wave"

export interface ShimmerTextProps {
  text: string
  variant?: ShimmerVariant
  tone?: ShimmerTone
  duration?: number
  spread?: number
  paused?: boolean
  className?: string
}

const TONE_PALETTE: Record<ShimmerTone, { base: string; highlight: string }> = {
  neutral: {
    base: "color-mix(in oklab, var(--muted-foreground) 72%, transparent)",
    highlight: "var(--foreground)",
  },
  primary: {
    base: "color-mix(in oklab, var(--primary) 42%, var(--muted-foreground))",
    highlight: "var(--primary)",
  },
  cobalt: {
    base: "color-mix(in oklab, var(--cobalt) 38%, var(--muted-foreground))",
    highlight: "var(--cobalt)",
  },
  jade: {
    base: "color-mix(in oklab, var(--jade) 40%, var(--muted-foreground))",
    highlight: "var(--jade)",
  },
  coral: {
    base: "color-mix(in oklab, var(--coral) 40%, var(--muted-foreground))",
    highlight: "var(--coral)",
  },
  marigold: {
    base: "color-mix(in oklab, var(--marigold) 42%, var(--muted-foreground))",
    highlight: "var(--marigold)",
  },
}

export function buildShimmerGradient(tone: ShimmerTone, spread: number): string {
  const { base, highlight } = TONE_PALETTE[tone]
  const half = Math.max(4, Math.min(35, spread))
  return `linear-gradient(105deg, ${base} ${50 - half}%, ${highlight} 50%, ${base} ${50 + half}%)`
}

export function ShimmerText({
  text,
  variant = "sweep",
  tone = "neutral",
  duration = 2.2,
  spread = 16,
  paused = false,
  className,
}: ShimmerTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const { live, reduced } = useTextLive(rootRef, paused)
  const safeDuration = Math.max(0.6, duration)

  if (variant === "wave") {
    const chars = Array.from(text)
    const { highlight } = TONE_PALETTE[tone]
    return (
      <TextMotionShell
        kind="shimmer-text"
        label={text}
        live={live}
        rootRef={rootRef}
        className={cn("inline-flex flex-wrap whitespace-pre", className)}
        style={{ color: highlight }}
      >
        {chars.map((char, idx) => (
          <span
            key={idx}
            style={
              reduced
                ? undefined
                : {
                    animation: `forma-tx-wave ${safeDuration}s ease-in-out infinite`,
                    animationDelay: `${(idx / Math.max(1, chars.length)) * safeDuration * 0.7}s`,
                    animationPlayState: live ? "running" : "paused",
                  }
            }
          >
            {char}
          </span>
        ))}
      </TextMotionShell>
    )
  }

  const sweepStyle: CSSProperties = reduced
    ? { color: TONE_PALETTE[tone].highlight }
    : {
        backgroundImage: buildShimmerGradient(tone, spread),
        backgroundSize: "260% 100%",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        animation: `forma-tx-shimmer ${safeDuration}s linear infinite`,
        animationPlayState: live ? "running" : "paused",
      }

  return (
    <TextMotionShell
      kind="shimmer-text"
      label={text}
      live={live}
      rootRef={rootRef}
      className={cn("inline-block", className)}
    >
      <span style={sweepStyle}>{text}</span>
    </TextMotionShell>
  )
}

export default ShimmerText
