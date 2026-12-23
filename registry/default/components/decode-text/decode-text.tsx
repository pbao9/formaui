"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "cn"

import {
  TextMotionShell,
  seededHash,
  useTextLive,
} from "@/components/forma-ui/text-motion"

export type DecodeCharset =
  | "alnum"
  | "hex"
  | "binary"
  | "symbols"
  | "katakana"
  | (string & {})

export type DecodeDirection = "ltr" | "center" | "random"
export type DecodeTrigger = "mount" | "hover"

export interface DecodeTextProps {
  text: string
  duration?: number
  delay?: number
  charset?: DecodeCharset
  direction?: DecodeDirection
  trigger?: DecodeTrigger
  loop?: number
  mono?: boolean
  startComplete?: boolean
  paused?: boolean
  onDone?: () => void
  className?: string
}

const CHARSETS: Record<string, string> = {
  alnum: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  hex: "0123456789abcdef",
  binary: "01",
  symbols: "<>/\\[]{}=+*#%&$@!?~^",
  katakana: "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン",
}

export function resolveDecodeFrame(
  text: string,
  progress: number,
  charset: string,
  tick: number,
  direction: DecodeDirection = "ltr",
  seed = 0
): { frame: string; locked: boolean[] } {
  const chars = Array.from(text)
  const len = Math.max(1, chars.length)
  const mid = (len - 1) / 2

  const locked = chars.map((ch, idx) => {
    if (/\s/.test(ch) || progress >= 1) return true
    if (direction === "center") {
      const dist = Math.abs(idx - mid) / Math.max(1, mid)
      return progress >= dist * 0.72 + seededHash(idx, seed) * 0.28
    }
    if (direction === "random") {
      return progress >= seededHash(idx, seed + 13) * 0.92
    }
    return progress >= (idx / len) * 0.72 + seededHash(idx, seed) * 0.28
  })

  const pool = Array.from(charset)
  const frame = chars
    .map((ch, idx) =>
      locked[idx]
        ? ch
        : (pool[Math.floor(seededHash(idx * 31 + tick, seed + 1) * pool.length)] ?? ch)
    )
    .join("")

  return { frame, locked }
}

export function DecodeText({
  text,
  duration = 1100,
  delay = 0,
  charset = "alnum",
  direction = "ltr",
  trigger = "mount",
  loop,
  mono = false,
  startComplete = false,
  paused = false,
  onDone,
  className,
}: DecodeTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const { live, reduced } = useTextLive(rootRef, paused)
  const pool = CHARSETS[charset] ?? (charset || CHARSETS.alnum)
  const initialDone = startComplete || trigger === "hover"

  const [state, setState] = useState({
    progress: initialDone ? 1 : -1,
    tick: 0,
    run: 0,
  })
  const [prevText, setPrevText] = useState(text)

  if (prevText !== text) {
    setPrevText(text)
    if (trigger === "mount") {
      setState((s) => ({ progress: -1, tick: 0, run: s.run + 1 }))
    }
  }

  const doneRef = useRef(onDone)
  const progressRef = useRef(state.progress)
  useEffect(() => {
    doneRef.current = onDone
    progressRef.current = state.progress
  })

  const isFinished = state.progress >= 1

  useEffect(() => {
    if (!live) return
    if (isFinished) {
      if (loop === undefined || trigger === "hover") return
      const timer = window.setTimeout(
        () => setState((s) => ({ progress: -1, tick: 0, run: s.run + 1 })),
        loop
      )
      return () => window.clearTimeout(timer)
    }

    let raf = 0
    let lastPaint = 0
    const resumeFrom = progressRef.current
    const startAt =
      performance.now() -
      Math.max(0, resumeFrom) * duration +
      (resumeFrom < 0 ? delay : 0)

    const step = (now: number) => {
      if (now - lastPaint >= 42) {
        lastPaint = now
        const nextProgress = Math.min(1, Math.max(0, (now - startAt) / Math.max(100, duration)))
        progressRef.current = nextProgress
        setState((s) => ({ ...s, progress: nextProgress, tick: s.tick + 1 }))
        if (nextProgress >= 1) {
          doneRef.current?.()
          return
        }
      }
      raf = window.requestAnimationFrame(step)
    }

    raf = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(raf)
  }, [live, state.run, isFinished, duration, delay, loop, trigger])

  const settled = reduced || isFinished
  const { frame, locked } = settled
    ? { frame: text, locked: [] as boolean[] }
    : resolveDecodeFrame(text, Math.max(0, state.progress), pool, state.tick, direction, state.run)
  const chars = Array.from(frame)

  const handlePointerEnter = () => {
    if (trigger !== "hover" || reduced || paused) return
    setState((s) => ({ progress: -1, tick: 0, run: s.run + 1 }))
  }

  return (
    <TextMotionShell
      kind="decode-text"
      label={text}
      live={live}
      rootRef={rootRef}
      className={cn(
        "inline-grid",
        mono && "font-mono",
        trigger === "hover" && "cursor-pointer",
        className
      )}
    >
      <span
        onPointerEnter={handlePointerEnter}
        className={cn("[grid-area:1/1] whitespace-pre", !settled && "invisible")}
      >
        {text}
      </span>
      {!settled && (
        <span className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre tabular-nums">
          {chars.map((char, idx) => (
            <span key={idx} className={locked[idx] ? undefined : "opacity-45"}>
              {char}
            </span>
          ))}
        </span>
      )}
    </TextMotionShell>
  )
}

export default DecodeText
