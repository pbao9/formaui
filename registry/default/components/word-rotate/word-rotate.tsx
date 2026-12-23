"use client"

import { useRef, useState, type CSSProperties } from "react"
import { cn } from "cn"

import {
  TEXT_EASE,
  TextMotionShell,
  useTextLive,
  useTextStep,
} from "@/components/forma-ui/text-motion"

export type WordRotateTransition = "slide" | "morph" | "flip"
export type WordRotateAlign = "start" | "center" | "end"

export interface WordRotateProps {
  words: string[]
  interval?: number
  align?: WordRotateAlign
  transition?: WordRotateTransition
  wordClassName?: string
  label?: string
  paused?: boolean
  className?: string
}

export function formatWordList(words: string[], locale = "en"): string {
  try {
    return new Intl.ListFormat(locale, { type: "disjunction" }).format(words)
  } catch {
    return words.join(", ")
  }
}

export function getWordSlotState(
  index: number,
  current: number,
  previous: number | null
): "in" | "out" | "wait" {
  if (index === current) return "in"
  if (index === previous) return "out"
  return "wait"
}

function getSlotStyle(
  slot: "in" | "out" | "wait",
  transition: WordRotateTransition
): CSSProperties {
  if (transition === "morph") {
    const active = slot === "in"
    return {
      opacity: active ? 1 : 0,
      filter: active ? "blur(0px)" : "blur(0.26em)",
      transform: active ? "none" : "scale(0.95)",
      transition:
        slot === "wait"
          ? "none"
          : `opacity 540ms ${TEXT_EASE}, filter 540ms ${TEXT_EASE}, transform 540ms ${TEXT_EASE}`,
    }
  }

  if (transition === "flip") {
    return {
      opacity: slot === "in" ? 1 : 0,
      transform:
        slot === "in"
          ? "rotateX(0deg)"
          : slot === "out"
            ? "rotateX(75deg) translateY(-0.25em)"
            : "rotateX(-75deg) translateY(0.25em)",
      transformOrigin: "50% 50%",
      transition:
        slot === "wait"
          ? "none"
          : slot === "out"
            ? `transform 320ms ${TEXT_EASE}, opacity 200ms ${TEXT_EASE}`
            : `transform 480ms ${TEXT_EASE} 130ms, opacity 340ms ${TEXT_EASE} 140ms`,
    }
  }

  return {
    opacity: slot === "in" ? 1 : 0,
    transform:
      slot === "in"
        ? "translateY(0)"
        : slot === "out"
          ? "translateY(-0.55em)"
          : "translateY(0.55em)",
    transition:
      slot === "wait"
        ? "none"
        : slot === "out"
          ? `transform 340ms ${TEXT_EASE}, opacity 200ms ${TEXT_EASE}`
          : `transform 500ms ${TEXT_EASE} 150ms, opacity 340ms ${TEXT_EASE} 160ms`,
  }
}

export function WordRotate({
  words,
  interval = 2200,
  align = "start",
  transition = "slide",
  wordClassName,
  label,
  paused = false,
  className,
}: WordRotateProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const { live, reduced } = useTextLive(rootRef, paused)
  const [{ current, previous }, setState] = useState<{
    current: number
    previous: number | null
  }>({ current: 0, previous: null })

  const count = words.length
  useTextStep(
    live && count > 1,
    interval,
    () =>
      setState((prev) => ({
        current: (prev.current + 1) % count,
        previous: prev.current,
      })),
    `${current}:${count}`
  )

  const activeIndex = reduced ? 0 : Math.min(current, Math.max(0, count - 1))

  return (
    <TextMotionShell
      kind="word-rotate"
      label={label ?? formatWordList(words)}
      live={live}
      rootRef={rootRef}
      className={cn("inline-block", className)}
    >
      <span
        className={cn(
          "inline-grid overflow-hidden py-[0.3em] -my-[0.3em] align-bottom",
          transition === "morph" && "px-[0.2em] -mx-[0.2em]",
          transition === "flip" && "[perspective:600px]"
        )}
      >
        {words.map((word, idx) => {
          const slot = reduced
            ? idx === 0
              ? "in"
              : "wait"
            : getWordSlotState(idx, activeIndex, previous)

          return (
            <span
              key={`${idx}-${word}`}
              className={cn(
                "[grid-area:1/1] whitespace-nowrap",
                align === "center" && "text-center",
                align === "end" && "text-right",
                wordClassName
              )}
              style={getSlotStyle(slot, transition)}
            >
              {word}
            </span>
          )
        })}
      </span>
    </TextMotionShell>
  )
}

export default WordRotate
