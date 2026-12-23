"use client"

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react"
import { cn } from "cn"

export const TEXT_EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

export type TextCaretStyle = "bar" | "block" | "underscore"

export function seededHash(index: number, seed = 0): number {
  let h = (Math.imul(index + 1, 374761393) + Math.imul(seed + 1, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {}
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
  mq.addEventListener("change", onChange)
  return () => mq.removeEventListener("change", onChange)
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function subscribeVisibility(onChange: () => void) {
  if (typeof document === "undefined") return () => {}
  document.addEventListener("visibilitychange", onChange)
  return () => document.removeEventListener("visibilitychange", onChange)
}

function getVisibilitySnapshot() {
  if (typeof document === "undefined") return true
  return document.visibilityState !== "hidden"
}

export function useTextLive(
  ref: RefObject<HTMLElement | null>,
  paused = false
): { live: boolean; reduced: boolean } {
  const [inView, setInView] = useState(true)
  const visible = useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    () => true
  )
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  )

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: "120px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref])

  return { live: !paused && inView && visible && !reduced, reduced }
}

export function useTextStep(
  active: boolean,
  delayMs: number | null,
  onStep: () => void,
  token: string | number
) {
  const cbRef = useRef(onStep)
  useEffect(() => {
    cbRef.current = onStep
  })

  useEffect(() => {
    if (!active || delayMs === null || !Number.isFinite(delayMs)) return
    const id = window.setTimeout(() => cbRef.current(), Math.max(0, delayMs))
    return () => window.clearTimeout(id)
  }, [active, delayMs, token])
}

const CORE_CSS = `
@keyframes forma-tx-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes forma-tx-blur {
  from { opacity: 0; filter: blur(6px); }
  to { opacity: 1; filter: blur(0); }
}
@keyframes forma-tx-slide {
  from { opacity: 0; transform: translateY(0.28em); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes forma-tx-blink {
  0%, 46% { opacity: 1; }
  54%, 100% { opacity: 0; }
}
@keyframes forma-tx-shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes forma-tx-wave {
  0%, 100% { opacity: 0.42; }
  45% { opacity: 1; }
}
@keyframes forma-tx-gradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
`

export function TextMotionStyles({ extra }: { extra?: string }) {
  return <style suppressHydrationWarning>{extra ? `${CORE_CSS}\n${extra}` : CORE_CSS}</style>
}

export function TextCaret({
  style = "bar",
  blink = false,
  className,
}: {
  style?: TextCaretStyle
  blink?: boolean
  className?: string
}) {
  const inlineStyle: CSSProperties | undefined = blink
    ? { animation: "forma-tx-blink 960ms steps(1, end) infinite" }
    : undefined

  return (
    <span
      aria-hidden="true"
      data-slot="text-caret"
      style={inlineStyle}
      className={cn(
        "inline-block align-baseline",
        style === "bar" &&
          "ml-[0.08em] h-[0.95em] w-[0.11em] translate-y-[0.1em] rounded-full bg-current",
        style === "block" &&
          "ml-[0.08em] h-[0.95em] w-[0.52em] translate-y-[0.1em] rounded-[0.1em] bg-current opacity-80",
        style === "underscore" &&
          "ml-[0.06em] h-[0.12em] w-[0.58em] translate-y-[0.06em] rounded-full bg-current",
        className
      )}
    />
  )
}

export function TextMotionShell({
  kind,
  label,
  live,
  rootRef,
  extraCss,
  className,
  style,
  children,
}: {
  kind: string
  label: string
  live: boolean
  rootRef: RefObject<HTMLSpanElement | null>
  extraCss?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <span
      ref={rootRef}
      data-slot={`forma-${kind}`}
      data-live={live ? "true" : "false"}
      className={cn("relative", className)}
      style={style}
    >
      <TextMotionStyles extra={extraCss} />
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="contents">
        {children}
      </span>
    </span>
  )
}
