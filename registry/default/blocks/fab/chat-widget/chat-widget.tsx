"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowUp, MessageCircle, X } from "lucide-react"
import { Popover } from "radix-ui"

export type ChatWidgetMessage = {
  id: string
  from: "visitor" | "agent"
  text: string
}

export type ChatWidgetProps = {
  messages: ChatWidgetMessage[]
  onSend: (text: string) => void
  title: string
  subtitle?: string
  avatar?: React.ReactNode
  typing?: boolean
  suggestions?: string[]
  unread?: number
  launcherLabel?: string
  placeholder?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

export function ChatWidget({
  messages,
  onSend,
  title,
  subtitle,
  avatar,
  typing = false,
  suggestions = [],
  unread = 0,
  launcherLabel = "Chat with us",
  placeholder = "Write a message",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
}: ChatWidgetProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const [draft, setDraft] = React.useState("")
  const field = React.useRef<HTMLTextAreaElement>(null)
  const open = controlledOpen ?? internalOpen

  const scrollToEnd = React.useCallback(
    (log: HTMLDivElement | null) => {
      if (log && (messages.length || typing)) log.scrollTop = log.scrollHeight
    },
    [messages.length, typing]
  )

  const send = (text: string) => {
    if (!text.trim()) return
    onSend(text.trim())
    setDraft("")
    field.current?.focus()
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setInternalOpen(next)
        onOpenChange?.(next)
      }}
    >
      <Popover.Trigger
        data-slot="chat-widget"
        aria-label={
          open ? "Close chat" : unread ? `${launcherLabel}, ${unread} unread` : launcherLabel
        }
        className={cn(
          "fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 motion-reduce:transform-none [&_svg]:size-6",
          className
        )}
      >
        {open ? <X /> : <MessageCircle />}
        {!open && unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 grid h-5.5 min-w-5.5 place-items-center rounded-full bg-red-700 px-1 text-xs font-semibold text-white tabular-nums"
          >
            {unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={14}
          collisionPadding={12}
          aria-label={title}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            field.current?.focus()
          }}
          onInteractOutside={(event) => event.preventDefault()}
          className="glass glass-strong z-50 flex h-[min(34rem,var(--radix-popover-content-available-height))] w-[min(23.5rem,calc(100vw-1.5rem))] origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden rounded-3xl text-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-90 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 motion-reduce:animate-none"
        >
          <div className="flex items-center gap-3 border-b border-foreground/10 p-4">
            {avatar}
            <div className="min-w-0">
              <h2 className="truncate font-semibold">{title}</h2>
              {subtitle && <p className="truncate text-sm text-foreground/80">{subtitle}</p>}
            </div>
          </div>
          <div
            ref={scrollToEnd}
            role="log"
            aria-label="Conversation"
            tabIndex={0}
            className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          >
            {messages.map((message) => (
              <p
                key={message.id}
                className={cn(
                  "w-fit max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-6 wrap-break-word whitespace-pre-wrap",
                  message.from === "visitor"
                    ? "ml-auto rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-bl-md bg-card text-card-foreground"
                )}
              >
                <span className="sr-only">
                  {message.from === "visitor" ? "You: " : `${title}: `}
                </span>
                {message.text}
              </p>
            ))}
            {typing && (
              <p className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-card px-4 py-3.5">
                <span className="sr-only">{title} is typing</span>
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    aria-hidden
                    style={{ animationDelay: `${delay}ms` }}
                    className="size-1.5 animate-bounce rounded-full bg-foreground/60 motion-reduce:animate-none"
                  />
                ))}
              </p>
            )}
          </div>
          {suggestions.length > 0 && (
            <ul className="flex flex-wrap gap-2 px-4 pb-3">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => send(suggestion)}
                    className="glass-hover min-h-9 cursor-pointer rounded-full border border-foreground/20 px-3 text-left text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              send(draft)
            }}
            className="flex items-end gap-2 border-t border-foreground/10 p-3"
          >
            <textarea
              ref={field}
              rows={1}
              value={draft}
              aria-label={placeholder}
              placeholder={placeholder}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  send(draft)
                }
              }}
              className="field-sizing-content max-h-28 min-h-11 min-w-0 flex-1 resize-none rounded-2xl border border-input bg-card px-3.5 py-2.5 text-base leading-6 outline-none placeholder:text-muted-foreground focus-visible:border-ring sm:text-sm"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim()}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 disabled:pointer-events-none disabled:opacity-50"
            >
              <ArrowUp className="size-5" />
            </button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
