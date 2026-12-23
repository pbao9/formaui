"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { cn } from "cn"

import {
  TEXT_EASE,
  TextCaret,
  TextMotionShell,
  seededHash,
  useTextLive,
  useTextStep,
  type TextCaretStyle,
} from "@/components/forma-ui/text-motion"

export type TokenRevealStyle = "fade" | "blur" | "slide"

export interface TokenStreamProps {
  text: string
  simulate?: boolean
  streaming?: boolean
  speed?: number
  delay?: number
  loop?: number
  caret?: boolean
  caretStyle?: TextCaretStyle
  reveal?: TokenRevealStyle
  startComplete?: boolean
  paused?: boolean
  onDone?: () => void
  className?: string
}

export function splitStreamTokens(text: string): string[] {
  const out: string[] = []
  for (const match of text.matchAll(/\s*\S+|\s+/g)) {
    const chunk = match[0]
    const lead = chunk.match(/^\s*/)?.[0] ?? ""
    const word = chunk.slice(lead.length)
    if (word.length <= 6) {
      out.push(chunk)
      continue
    }
    let idx = 0
    let first = true
    while (idx < word.length) {
      const size = first ? 4 : idx % 2 ? 3 : 4
      out.push((first ? lead : "") + word.slice(idx, idx + size))
      idx += size
      first = false
    }
  }
  return out
}

export function preservedTokenCount(prev: string, next: string, visible: number): number {
  const prefix = splitStreamTokens(prev).slice(0, visible).join("")
  return next.startsWith(prefix) ? splitStreamTokens(prefix).length : 0
}

const REVEAL_ANIMATION: Record<TokenRevealStyle, string> = {
  fade: `forma-tx-fade 240ms ${TEXT_EASE} both`,
  blur: `forma-tx-blur 300ms ${TEXT_EASE} both`,
  slide: `forma-tx-slide 260ms ${TEXT_EASE} both`,
}

export function TokenStream({
  text,
  simulate = true,
  streaming = false,
  speed = 32,
  delay = 280,
  loop,
  caret = true,
  caretStyle = "bar",
  reveal = "blur",
  startComplete = false,
  paused = false,
  onDone,
  className,
}: TokenStreamProps) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const { live, reduced } = useTextLive(rootRef, paused)
  const tokens = useMemo(() => splitStreamTokens(text), [text])
  const [count, setCount] = useState(simulate && !startComplete ? 0 : tokens.length)
  const [cycle, setCycle] = useState(0)

  const [prevText, setPrevText] = useState(text)
  if (prevText !== text) {
    setPrevText(text)
    setCount(simulate ? preservedTokenCount(prevText, text, count) : tokens.length)
  } else if (!simulate && count !== tokens.length) {
    setCount(tokens.length)
  }

  const done = count >= tokens.length
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })

  useEffect(() => {
    if (simulate && done && tokens.length > 0) doneRef.current?.()
  }, [simulate, done, tokens.length, cycle])

  const baseMs = 1000 / Math.max(1, speed)
  const previousToken = tokens[count - 1] ?? ""
  const cadenceMultiplier = /[.!?:]$/.test(previousToken)
    ? 3.8
    : /[,;]$/.test(previousToken)
      ? 1.9
      : 1
  const wait =
    count === 0
      ? delay
      : baseMs * (0.55 + seededHash(count, cycle) * 0.9) * cadenceMultiplier

  useTextStep(
    live && simulate,
    done ? (loop !== undefined ? loop : null) : wait,
    () => {
      if (done) {
        setCount(0)
        setCycle((c) => c + 1)
      } else {
        setCount((current) =>
          Math.min(tokens.length, current + (seededHash(current, 7) > 0.8 ? 2 : 1))
        )
      }
    },
    `${count}:${cycle}`
  )

  const shown = reduced ? tokens.length : count
  const showCaret = caret && !reduced && (simulate ? !done : streaming)

  return (
    <TextMotionShell
      kind="token-stream"
      label={text}
      live={live}
      rootRef={rootRef}
      className={cn("inline", className)}
    >
      <span className="whitespace-pre-wrap">
        {tokens.slice(0, shown).map((token, idx) => (
          <span
            key={`${cycle}-${idx}`}
            className="inline"
            style={
              reduced || startComplete
                ? undefined
                : { animation: REVEAL_ANIMATION[reveal] }
            }
          >
            {token}
          </span>
        ))}
      </span>
      {showCaret && <TextCaret style={caretStyle} blink={false} />}
    </TextMotionShell>
  )
}

export default TokenStream
