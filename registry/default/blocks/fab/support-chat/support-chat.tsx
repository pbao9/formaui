"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowUp, MessageCircle, X } from "lucide-react"
import { Popover } from "radix-ui"

export type SupportMessage = {
  id: string
  from: "visitor" | "agent"
  text: string
}

export type SupportChatProps = {
  messages: SupportMessage[]
  onSend: (text: string) => void
  title: string
  subtitle?: string
  avatar?: React.ReactNode
  suggestions?: string[]
  typing?: boolean
  unread?: number
  placeholder?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function SupportChat({
  messages,
  onSend,
  title,
  subtitle,
  avatar,
  suggestions = [],
  typing = false,
  unread = 0,
  placeholder = "Write a message",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
}: SupportChatProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const [draft, setDraft] = React.useState("")
  const input = React.useRef<HTMLInputElement>(null)
  const titleId = React.useId()
  const open = controlledOpen ?? internalOpen
  const showSuggestions = !messages.some((message) => message.from === "visitor")

  const send = (text: string) => {
    if (!text.trim()) return
    onSend(text.trim())
    setDraft("")
    input.current?.focus()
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
        data-slot="support-chat"
        aria-label={
          open ? "Close chat" : unread ? `Open chat, ${unread} unread messages` : "Open chat"
        }
        className={cn(
          "fixed right-[calc(1.25rem+env(safe-area-inset-right))] bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-black/20 transition-[scale,background-color] hover:bg-primary/90 active:scale-95 [&_svg]:size-6",
          focusClass,
          className
        )}
      >
        {open ? <X /> : <MessageCircle />}
        {!open && unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-700 px-1 text-xs font-semibold text-white tabular-nums"
          >
            {unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-labelledby={titleId}
          side="top"
          align="end"
          sideOffset={12}
          collisionPadding={12}
          onInteractOutside={(event) => event.preventDefault()}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            input.current?.focus()
          }}
          className="glass glass-strong z-50 flex h-[min(34rem,var(--radix-popover-content-available-height))] w-[min(23.5rem,calc(100vw-1.5rem))] origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden rounded-3xl text-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <div className="flex items-center gap-3 border-b border-foreground/10 p-4">
            {avatar}
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="truncate font-semibold">
                {title}
              </h2>
              {subtitle && <p className="truncate text-sm text-foreground/80">{subtitle}</p>}
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
            <div
              role="log"
              aria-label="Messages"
              className="mb-auto flex flex-col gap-2 p-4 text-sm leading-6"
            >
              {messages.map((message) => (
                <p
                  key={message.id}
                  className={cn(
                    "w-fit max-w-[84%] rounded-2xl px-3.5 py-2 break-words whitespace-pre-wrap",
                    message.from === "visitor"
                      ? "self-end rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-bl-md bg-background text-foreground"
                  )}
                >
                  <span className="sr-only">
                    {message.from === "visitor" ? "You: " : `${title}: `}
                  </span>
                  {message.text}
                </p>
              ))}
              {typing && (
                <p className="flex h-10 w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-background px-4">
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
              {showSuggestions && suggestions.length > 0 && (
                <ul className="mt-2 flex flex-col items-end gap-2">
                  {suggestions.map((suggestion) => (
                    <li key={suggestion}>
                      <button
                        type="button"
                        onClick={() => send(suggestion)}
                        className={cn(
                          "cursor-pointer rounded-2xl border border-foreground/25 px-3.5 py-2 text-left transition-colors hover:bg-foreground/8",
                          focusClass
                        )}
                      >
                        {suggestion}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              send(draft)
            }}
            className="flex gap-2 border-t border-foreground/10 p-3"
          >
            <input
              ref={input}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label={placeholder}
              placeholder={placeholder}
              autoComplete="off"
              className="h-11 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-base outline-none placeholder:text-muted-foreground focus:border-ring sm:text-sm"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim()}
              className={cn(
                "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:cursor-default disabled:opacity-45",
                focusClass
              )}
            >
              <ArrowUp className="size-5" />
            </button>
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
