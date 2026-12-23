"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowDown, Check, CircleAlert, Copy, RotateCcw } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

type ScrollerContextValue = {
  viewportRef: React.RefObject<HTMLDivElement | null>
  isAtBottom: boolean
  scrollToBottom: (behavior?: ScrollBehavior) => void
  registerAnchor: (id: string, node: HTMLElement | null) => void
  autoScroll: boolean
}

const ScrollerContext = React.createContext<ScrollerContextValue | null>(null)

function useScrollerContext() {
  const ctx = React.useContext(ScrollerContext)
  if (!ctx) {
    throw new Error("GlassMessageScroller parts must be used within GlassMessageScrollerProvider")
  }
  return ctx
}

export type GlassMessageScrollerProviderProps = {
  children: React.ReactNode
  autoScroll?: boolean
  threshold?: number
}

export function GlassMessageScrollerProvider({
  children,
  autoScroll = true,
  threshold = 48,
}: GlassMessageScrollerProviderProps) {
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const anchorsRef = React.useRef<Map<string, HTMLElement>>(new Map())
  const [isAtBottom, setIsAtBottom] = React.useState(true)
  const pinnedRef = React.useRef(true)

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = viewportRef.current
    if (!el) return
    pinnedRef.current = true
    setIsAtBottom(true)
    el.scrollTo({ top: el.scrollHeight, behavior })
  }, [])

  const registerAnchor = React.useCallback((id: string, node: HTMLElement | null) => {
    if (node) {
      anchorsRef.current.set(id, node)
    } else {
      anchorsRef.current.delete(id)
    }
  }, [])

  React.useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    const updateBottom = () => {
      const distance = el.scrollHeight - el.scrollTop - el.clientHeight
      const atBottom = distance <= threshold
      pinnedRef.current = atBottom
      setIsAtBottom(atBottom)
    }

    el.addEventListener("scroll", updateBottom, { passive: true })
    const observer = new MutationObserver(() => {
      if (autoScroll && pinnedRef.current) {
        el.scrollTop = el.scrollHeight
      }
      updateBottom()
    })
    observer.observe(el, { childList: true, subtree: true, characterData: true })
    updateBottom()

    return () => {
      el.removeEventListener("scroll", updateBottom)
      observer.disconnect()
    }
  }, [autoScroll, threshold])

  const value = React.useMemo(
    () => ({ viewportRef, isAtBottom, scrollToBottom, registerAnchor, autoScroll }),
    [isAtBottom, scrollToBottom, registerAnchor, autoScroll]
  )

  return <ScrollerContext.Provider value={value}>{children}</ScrollerContext.Provider>
}

export function GlassMessageScroller({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-message-scroller"
      className={cn("relative flex min-h-0 flex-1 flex-col overflow-hidden", className)}
      {...props}
    />
  )
}

export function GlassMessageScrollerViewport({ className, ...props }: React.ComponentProps<"div">) {
  const { viewportRef } = useScrollerContext()
  return (
    <div
      ref={viewportRef}
      data-slot="glass-message-scroller-viewport"
      role="log"
      aria-live="polite"
      className={cn("min-h-0 flex-1 overflow-y-auto scroll-smooth px-4 py-5 sm:px-6", className)}
      {...props}
    />
  )
}

export function GlassMessageScrollerContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-message-scroller-content"
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-5", className)}
      {...props}
    />
  )
}

export type GlassMessageScrollerItemProps = React.ComponentProps<"div"> & {
  messageId: string
  scrollAnchor?: boolean
}

export function GlassMessageScrollerItem({
  messageId,
  scrollAnchor = false,
  className,
  ...props
}: GlassMessageScrollerItemProps) {
  const { registerAnchor } = useScrollerContext()
  const ref = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!scrollAnchor) return
    registerAnchor(messageId, ref.current)
    return () => registerAnchor(messageId, null)
  }, [messageId, scrollAnchor, registerAnchor])

  return (
    <div
      ref={ref}
      data-slot="glass-message-scroller-item"
      data-message-id={messageId}
      data-scroll-anchor={scrollAnchor ? "true" : undefined}
      className={cn("scroll-mt-5", className)}
      {...props}
    />
  )
}

export function GlassMessageScrollerButton({
  className,
  label = "Jump to latest",
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & { label?: string }) {
  const { isAtBottom, scrollToBottom } = useScrollerContext()

  return (
    <AnimatePresence>
      {!isAtBottom && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.94 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center"
        >
          <button
            type="button"
            onClick={() => scrollToBottom("smooth")}
            className={cn(
              "glass glass-strong glass-hover pointer-events-auto inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              className
            )}
            {...props}
          >
            <ArrowDown className="size-3.5" aria-hidden />
            <span>{label}</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export type GlassMessageProps = React.ComponentProps<"article"> & {
  align?: "start" | "end"
}

export function GlassMessage({ align = "start", className, ...props }: GlassMessageProps) {
  return (
    <article
      data-slot="glass-message"
      data-align={align}
      className={cn(
        "group/message flex w-full flex-col gap-2",
        align === "end" ? "items-end" : "items-start",
        className
      )}
      {...props}
    />
  )
}

export function GlassMessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-message-header"
      className={cn("flex items-center gap-2 px-1 text-xs font-medium text-foreground/70", className)}
      {...props}
    />
  )
}

export function GlassMessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-message-content"
      className={cn("flex w-full max-w-[88%] flex-col gap-2.5 sm:max-w-[82%]", className)}
      {...props}
    />
  )
}

export type GlassBubbleProps = React.ComponentProps<"div"> & {
  align?: "start" | "end"
  variant?: "glass" | "prominent" | "subtle"
}

export function GlassBubble({
  align = "start",
  variant = "glass",
  className,
  ...props
}: GlassBubbleProps) {
  return (
    <div
      data-slot="glass-bubble"
      data-align={align}
      data-variant={variant}
      className={cn(
        "w-fit max-w-full px-4 py-2.5 text-sm leading-6 break-words whitespace-pre-wrap text-foreground sm:text-[0.9375rem] sm:leading-7",
        align === "end"
          ? "ml-auto rounded-3xl rounded-br-lg"
          : "rounded-3xl rounded-bl-lg",
        variant === "glass" && "glass",
        variant === "prominent" && "glass glass-strong bg-primary/14 dark:bg-primary/22",
        variant === "subtle" && "glass glass-soft",
        className
      )}
      {...props}
    />
  )
}

export type GlassMessageActionsProps = React.ComponentProps<"div"> & {
  copyText?: string
  onRegenerate?: () => void
}

export function GlassMessageActions({
  copyText,
  onRegenerate,
  className,
  children,
  ...props
}: GlassMessageActionsProps) {
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "failed">("idle")

  React.useEffect(() => {
    if (copyState === "idle") return
    const timer = window.setTimeout(() => setCopyState("idle"), 1800)
    return () => window.clearTimeout(timer)
  }, [copyState])

  const copyLabel = {
    idle: "Copy message",
    copied: "Copied",
    failed: "Copy failed",
  }[copyState]

  const btnClass =
    "glass-hover grid size-8 cursor-pointer place-items-center rounded-full text-foreground/70 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-3.5"

  return (
    <div
      data-slot="glass-message-actions"
      className={cn("glass glass-soft inline-flex items-center gap-0.5 rounded-full p-0.5", className)}
      {...props}
    >
      {copyText !== undefined && (
        <button
          type="button"
          aria-label={copyLabel}
          title={copyLabel}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(copyText)
              setCopyState("copied")
            } catch {
              setCopyState("failed")
            }
          }}
          className={btnClass}
        >
          {copyState === "copied" ? <Check /> : copyState === "failed" ? <CircleAlert /> : <Copy />}
        </button>
      )}
      {onRegenerate && (
        <button
          type="button"
          aria-label="Regenerate response"
          title="Regenerate response"
          onClick={onRegenerate}
          className={btnClass}
        >
          <RotateCcw />
        </button>
      )}
      {children}
    </div>
  )
}
