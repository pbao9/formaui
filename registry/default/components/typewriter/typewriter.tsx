"use client"

import { useMemo, useRef, useState } from "react"
import { cn } from "cn"

import {
  TextCaret,
  TextMotionShell,
  seededHash,
  useTextLive,
  useTextStep,
  type TextCaretStyle,
} from "@/components/forma-ui/text-motion"

export type TypewriterStep =
  | string
  | { back: number }
  | { pause: number }
  | { clear: true }

export interface TypewriterFrame {
  text: string
  wait: number
}

export interface TypewriterProps {
  script?: TypewriterStep[]
  phrases?: string[]
  typeSpeed?: number
  deleteSpeed?: number
  hold?: number
  loop?: boolean
  caret?: boolean
  caretStyle?: TextCaretStyle
  label?: string
  startComplete?: boolean
  paused?: boolean
  className?: string
}

export function buildPhraseScript(phrases: string[], hold = 1600): TypewriterStep[] {
  return phrases.flatMap((phrase, idx) => [
    phrase,
    { pause: hold },
    { back: phrase.length },
    ...(idx < phrases.length - 1 ? [{ pause: 260 }] : []),
  ])
}

export function compileTypewriterFrames(
  script: TypewriterStep[],
  typeSpeed = 55,
  deleteSpeed = 28
): TypewriterFrame[] {
  const frames: TypewriterFrame[] = []
  let text = ""
  let pending = 0
  let stepIndex = 0

  for (const step of script) {
    if (typeof step === "string") {
      for (const ch of Array.from(step)) {
        text += ch
        const beat = ch === " " ? 1.55 : /[.,!?]/.test(ch) ? 2.3 : 1
        frames.push({
          text,
          wait: pending + typeSpeed * (0.6 + seededHash(stepIndex++, 3) * 0.8) * beat,
        })
        pending = 0
      }
    } else if ("back" in step) {
      const chars = Array.from(text)
      const count = Math.min(step.back, chars.length)
      for (let i = 0; i < count; i++) {
        chars.pop()
        text = chars.join("")
        frames.push({
          text,
          wait: pending + (i === 0 ? deleteSpeed * 5.5 : deleteSpeed),
        })
        pending = 0
      }
    } else if ("pause" in step) {
      pending += step.pause
    } else if ("clear" in step) {
      text = ""
      frames.push({ text, wait: pending + deleteSpeed })
      pending = 0
    }
  }

  if (pending > 0 && frames.length > 0) {
    frames.push({ text, wait: pending })
  }
  return frames
}

export function resolveFinalScriptText(script: TypewriterStep[]): string {
  const frames = compileTypewriterFrames(script, 1, 1)
  return frames.at(-1)?.text ?? ""
}

export function Typewriter({
  script,
  phrases,
  typeSpeed = 55,
  deleteSpeed = 28,
  hold = 1600,
  loop,
  caret = true,
  caretStyle = "bar",
  label,
  startComplete = false,
  paused = false,
  className,
}: TypewriterProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const { live, reduced } = useTextLive(rootRef, paused)

  const steps = useMemo(
    () => script ?? buildPhraseScript(phrases ?? [], hold),
    [script, phrases, hold]
  )
  const frames = useMemo(
    () => compileTypewriterFrames(steps, typeSpeed, deleteSpeed),
    [steps, typeSpeed, deleteSpeed]
  )
  const shouldLoop = loop ?? (!script && Boolean(phrases?.length))
  const [frameIndex, setFrameIndex] = useState(startComplete ? -2 : -1)

  const resting = frameIndex === -2
  const done = frameIndex >= frames.length - 1

  const nextWait = resting
    ? hold
    : done
      ? shouldLoop
        ? 900
        : null
      : (frames[frameIndex + 1]?.wait ?? null)

  useTextStep(
    live,
    nextWait,
    () =>
      setFrameIndex((current) =>
        current < -1 || current >= frames.length - 1 ? -1 : current + 1
      ),
    `${frameIndex}:${frames.length}`
  )

  const staticText =
    phrases && !script ? (phrases[0] ?? "") : resolveFinalScriptText(steps)
  const visibleText =
    reduced || resting ? staticText : frameIndex < 0 ? "" : (frames[frameIndex]?.text ?? "")
  const spoken = label ?? (phrases && !script ? phrases.join(", ") : staticText)

  const shouldBlink =
    done ||
    frameIndex < 0 ||
    reduced ||
    (frames[frameIndex + 1]?.wait ?? 0) > 480

  return (
    <TextMotionShell
      kind="typewriter"
      label={spoken}
      live={live}
      rootRef={rootRef}
      className={cn("inline", className)}
    >
      <span className="whitespace-pre-wrap">{visibleText}</span>
      {caret && <TextCaret style={caretStyle} blink={shouldBlink} />}
    </TextMotionShell>
  )
}

export default Typewriter
