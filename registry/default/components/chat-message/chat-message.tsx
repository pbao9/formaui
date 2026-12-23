"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowDown, Check, CircleAlert, Copy, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

export type ChatSurfaceVariant = "solid" | "glass"

type ScrollerCtx = {
  viewportRef: React.RefObject<HTMLDivElement | null>
  isAtBottom: boolean
  scrollToBottom: (behavior?: ScrollBehavior) => void
}

const ChatScrollerContext = React.createContext<ScrollerCtx | null>(null)

function useChatScroller() {
  const ctx = React.useContext(ChatScrollerContext)
  if (!ctx) {
    throw new Error("ChatScroller parts must be rendered inside ChatScrollerProvider")
  }
  return ctx
}

export type ChatScrollerProviderProps = {
  children: React.ReactNode
  autoScroll?: boolean
  threshold?: number
}

export function ChatScrollerProvider({
  children,
  autoScroll = true,
  threshold = 48,
}: ChatScrollerProviderProps) {
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const [isAtBottom, setIsAtBottom] = React.useState(true)
  const pinnedRef = React.useRef(true)

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = viewportRef.current
    if (!el) return
    pinnedRef.current = true
    setIsAtBottom(true)
    el.scrollTo({ top: el.scrollHeight, behavior })
  }, [])

  React.useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    const sync = () => {
      const dist = el.scrollHeight - el.scrollTop - el.clientHeight
      const atBottom = dist <= threshold
      pinnedRef.current = atBottom
      setIsAtBottom(atBottom)
    }

    el.addEventListener("scroll", sync, { passive: true })
    const observer = new MutationObserver(() => {
      if (autoScroll && pinnedRef.current) {
        el.scrollTop = el.scrollHeight
      }
      sync()
    })
    observer.observe(el, { childList: true, subtree: true, characterData: true })
    sync()

    return () => {
      el.removeEventListener("scroll", sync)
      observer.disconnect()
    }
  }, [autoScroll, threshold])

  const value = React.useMemo(
    () => ({ viewportRef, isAtBottom, scrollToBottom }),
    [isAtBottom, scrollToBottom]
  )

  return <ChatScrollerContext.Provider value={value}>{children}</ChatScrollerContext.Provider>
}

export function ChatScroller({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-scroller"
      className={cn("relative flex min-h-0 flex-1 flex-col overflow-hidden", className)}
      {...props}
    />
  )
}

export function ChatScrollerViewport({ className, ...props }: React.ComponentProps<"div">) {
  const { viewportRef } = useChatScroller()
  return (
    <div
      ref={viewportRef}
      data-slot="chat-scroller-viewport"
      role="log"
      aria-live="polite"
      className={cn("min-h-0 flex-1 overflow-y-auto scroll-smooth px-4 py-5 sm:px-6", className)}
      {...props}
    />
  )
}

export function ChatScrollerContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-scroller-content"
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-5", className)}
      {...props}
    />
  )
}

export type ChatScrollerItemProps = React.ComponentProps<"div"> & {
  messageId: string
  scrollAnchor?: boolean
}

export function ChatScrollerItem({
  messageId,
  scrollAnchor = false,
  className,
  ...props
}: ChatScrollerItemProps) {
  return (
    <div
      data-slot="chat-scroller-item"
      data-message-id={messageId}
      data-scroll-anchor={scrollAnchor ? "true" : undefined}
      className={cn("scroll-mt-5", className)}
      {...props}
    />
  )
}

export function ChatScrollerButton({
  variant = "solid",
  label = "Jump to latest",
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  variant?: ChatSurfaceVariant
  label?: string
}) {
  const { isAtBottom, scrollToBottom } = useChatScroller()

  return (
    <AnimatePresence>
      {!isAtBottom && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.96 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center"
        >
          <button
            type="button"
            onClick={() => scrollToBottom("smooth")}
            className={cn(
              "pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              variant === "glass"
                ? "glass glass-strong glass-hover text-foreground"
                : "border bg-card text-foreground shadow-sm hover:bg-muted",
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

export type ChatMessageProps = React.ComponentProps<"article"> & {
  align?: "start" | "end"
}

export function ChatMessage({ align = "start", className, ...props }: ChatMessageProps) {
  return (
    <article
      data-slot="chat-message"
      data-align={align}
      className={cn(
        "flex w-full flex-col gap-2",
        align === "end" ? "items-end" : "items-start",
        className
      )}
      {...props}
    />
  )
}

export function ChatMessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-message-header"
      className={cn("flex items-center gap-2 px-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}

export type ChatMessageBubbleProps = React.ComponentProps<"div"> & {
  align?: "start" | "end"
  variant?: ChatSurfaceVariant
}

export function ChatMessageBubble({
  align = "start",
  variant = "solid",
  className,
  ...props
}: ChatMessageBubbleProps) {
  const isGlass = variant === "glass"
  return (
    <div
      data-slot="chat-message-bubble"
      data-align={align}
      data-variant={variant}
      className={cn(
        "w-fit max-w-[88%] px-4 py-2.5 text-sm leading-6 break-words whitespace-pre-wrap sm:max-w-[82%] sm:text-[0.9375rem] sm:leading-7",
        align === "end" ? "ml-auto rounded-3xl rounded-br-lg" : "rounded-3xl rounded-bl-lg",
        isGlass
          ? align === "end"
            ? "glass glass-strong bg-primary/14 text-foreground dark:bg-primary/22"
            : "glass text-foreground"
          : align === "end"
            ? "bg-secondary text-secondary-foreground"
            : "border bg-card text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

export type ChatMessageActionsProps = React.ComponentProps<"div"> & {
  variant?: ChatSurfaceVariant
  copyText?: string
  feedback?: "up" | "down" | null
  onFeedback?: (value: "up" | "down") => void
  onRegenerate?: () => void
}

export function ChatMessageActions({
  variant = "solid",
  copyText,
  feedback,
  onFeedback,
  onRegenerate,
  className,
  children,
  ...props
}: ChatMessageActionsProps) {
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "failed">("idle")
  const isGlass = variant === "glass"

  React.useEffect(() => {
    if (copyState === "idle") return
    const t = window.setTimeout(() => setCopyState("idle"), 1600)
    return () => window.clearTimeout(t)
  }, [copyState])

  const btnCls = cn(
    "grid size-8 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-3.5",
    isGlass ? "glass-hover" : "hover:bg-muted"
  )

  return (
    <div
      data-slot="chat-message-actions"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full p-0.5",
        isGlass ? "glass glass-soft" : "border bg-card",
        className
      )}
      {...props}
    >
      {copyText !== undefined && (
        <button
          type="button"
          aria-label={copyState === "copied" ? "Copied" : "Copy message"}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(copyText)
              setCopyState("copied")
            } catch {
              setCopyState("failed")
            }
          }}
          className={btnCls}
        >
          {copyState === "copied" ? <Check /> : copyState === "failed" ? <CircleAlert /> : <Copy />}
        </button>
      )}
      {onFeedback && (
        <>
          <button
            type="button"
            aria-label="Helpful"
            aria-pressed={feedback === "up"}
            onClick={() => onFeedback("up")}
            className={cn(btnCls, feedback === "up" && "bg-foreground/10 text-foreground")}
          >
            <ThumbsUp />
          </button>
          <button
            type="button"
            aria-label="Not helpful"
            aria-pressed={feedback === "down"}
            onClick={() => onFeedback("down")}
            className={cn(btnCls, feedback === "down" && "bg-foreground/10 text-foreground")}
          >
            <ThumbsDown />
          </button>
        </>
      )}
      {onRegenerate && (
        <button type="button" aria-label="Regenerate" onClick={onRegenerate} className={btnCls}>
          <RotateCcw />
        </button>
      )}
      {children}
    </div>
  )
}
