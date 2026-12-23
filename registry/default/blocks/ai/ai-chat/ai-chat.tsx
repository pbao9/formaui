"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Check,
  ChevronDown,
  CircleAlert,
  Copy,
  LoaderCircle,
  MessagesSquare,
  RotateCcw,
  SquarePen,
  X,
} from "lucide-react"
import { Collapsible, Dialog } from "radix-ui"

import { PromptInput, type AiModel } from "@/components/forma-ui/prompt-input"

export type AiToolCall = {
  id: string
  name: string
  status: "running" | "done" | "error"
  input?: string
  output?: string
}

export type AiMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  toolCalls?: AiToolCall[]
}

export type AiConversation = {
  id: string
  title: string
  time: string
}

export type AiChatProps = Omit<React.ComponentProps<"div">, "children"> & {
  conversations: AiConversation[]
  conversationId: string | null
  onConversationChange: (id: string) => void
  onNewConversation: () => void
  messages: AiMessage[]
  onSend: (text: string) => void
  onStop?: () => void
  onRegenerate?: () => void
  running?: boolean
  models?: AiModel[]
  modelId?: string
  onModelChange?: (id: string) => void
  suggestions?: string[]
  emptyTitle?: string
  placeholder?: string
  renderContent?: (message: AiMessage) => React.ReactNode
}

const focusClass =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

const iconButtonClass = cn(
  "grid size-9 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground [&_svg]:size-4",
  focusClass
)

const statuses = {
  running: { label: "Running", icon: <LoaderCircle className="animate-spin" /> },
  done: { label: "Done", icon: <Check /> },
  error: { label: "Failed", icon: <CircleAlert className="text-red-700 dark:text-red-300" /> },
}

export function ToolCallCard({ call }: { call: AiToolCall }) {
  const { label, icon } = statuses[call.status]
  const details = [
    { title: "Input", text: call.input },
    { title: "Result", text: call.output },
  ].filter((detail) => detail.text)

  return (
    <Collapsible.Root className="overflow-hidden rounded-xl border bg-card text-sm">
      <Collapsible.Trigger
        disabled={details.length === 0}
        className={cn(
          "group/trigger flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-3.5 text-left disabled:cursor-default [&_svg]:size-4 [&_svg]:shrink-0",
          focusClass
        )}
      >
        <span aria-hidden className="text-muted-foreground">
          {icon}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{call.name}</span>
        <span className="text-muted-foreground">{label}</span>
        {details.length > 0 && (
          <ChevronDown
            aria-hidden
            className="text-muted-foreground transition-transform group-data-[state=open]/trigger:rotate-180"
          />
        )}
      </Collapsible.Trigger>
      <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
        <dl className="space-y-3 border-t p-3.5">
          {details.map(({ title, text }) => (
            <div key={title}>
              <dt className="text-xs text-muted-foreground">{title}</dt>
              <dd className="mt-1 font-mono text-[0.8125rem] leading-5 break-words whitespace-pre-wrap">
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

function CopyResponse({ text }: { text: string }) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")
  const label = { idle: "Copy response", copied: "Copied", failed: "Couldn’t copy" }[state]

  React.useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 1800)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setState("copied")
        } catch {
          setState("failed")
        }
      }}
      className={iconButtonClass}
    >
      {state === "copied" ? <Check /> : state === "failed" ? <CircleAlert /> : <Copy />}
    </button>
  )
}

export function AiMessageItem({
  message,
  streaming = false,
  onRegenerate,
  children,
}: {
  message: AiMessage
  streaming?: boolean
  onRegenerate?: () => void
  children?: React.ReactNode
}) {
  if (message.role === "user") {
    return (
      <div className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-lg bg-secondary px-4 py-2.5 leading-7 break-words whitespace-pre-wrap text-secondary-foreground">
        <span className="sr-only">You: </span>
        {children ?? message.content}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <span className="sr-only">Assistant: </span>
      {message.toolCalls?.map((call) => (
        <ToolCallCard key={call.id} call={call} />
      ))}
      {message.content && (
        <div className="leading-7 break-words whitespace-pre-wrap">
          {children ?? message.content}
        </div>
      )}
      {streaming && !message.content && !message.toolCalls?.length && (
        <p className="flex items-center gap-2 text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          Thinking
        </p>
      )}
      {!streaming && message.content && (
        <div className="-ml-2 flex">
          <CopyResponse text={message.content} />
          {onRegenerate && (
            <button
              type="button"
              aria-label="Answer again"
              title="Answer again"
              onClick={onRegenerate}
              className={iconButtonClass}
            >
              <RotateCcw />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function AiChat({
  conversations,
  conversationId,
  onConversationChange,
  onNewConversation,
  messages,
  onSend,
  onStop,
  onRegenerate,
  running = false,
  models,
  modelId,
  onModelChange,
  suggestions = [],
  emptyTitle = "What do you want to know?",
  placeholder,
  renderContent,
  className,
  ...props
}: AiChatProps) {
  const [historyOpen, setHistoryOpen] = React.useState(false)
  const current = conversations.find(({ id }) => id === conversationId)

  const startNew = () => {
    setHistoryOpen(false)
    onNewConversation()
  }

  const history = (
    <>
      <button
        type="button"
        onClick={startNew}
        className={cn(
          "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-foreground/6",
          focusClass
        )}
      >
        <SquarePen className="size-4" aria-hidden />
        New conversation
      </button>
      <ul aria-label="Conversations" className="mt-3 min-h-0 flex-1 space-y-0.5 overflow-y-auto">
        {conversations.map((conversation) => (
          <li key={conversation.id}>
            <button
              type="button"
              aria-current={conversation.id === conversationId ? "true" : undefined}
              onClick={() => {
                setHistoryOpen(false)
                onConversationChange(conversation.id)
              }}
              className={cn(
                "w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm hover:bg-foreground/6 aria-[current=true]:bg-primary/10 aria-[current=true]:text-primary",
                focusClass
              )}
            >
              <span className="block truncate font-medium">{conversation.title}</span>
              <span className="block text-xs text-muted-foreground">{conversation.time}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )

  return (
    <div
      data-slot="ai-chat"
      className={cn("flex h-dvh w-full overflow-hidden bg-background text-foreground", className)}
      {...props}
    >
      <aside
        aria-label="Conversation history"
        className="hidden w-68 shrink-0 flex-col border-r bg-card p-3 lg:flex"
      >
        {history}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3 lg:px-5">
          <Dialog.Root open={historyOpen} onOpenChange={setHistoryOpen}>
            <Dialog.Trigger
              aria-label="Open conversation history"
              className={cn(iconButtonClass, "size-10 lg:hidden [&_svg]:size-5")}
            >
              <MessagesSquare />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-y-0 left-0 z-50 flex w-[min(20rem,calc(100vw-3.5rem))] flex-col bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-card-foreground shadow-2xl outline-none duration-250 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left motion-reduce:animate-none"
              >
                <div className="flex items-center justify-between pb-2 pl-3">
                  <Dialog.Title className="font-semibold">Conversations</Dialog.Title>
                  <Dialog.Close aria-label="Close" className={iconButtonClass}>
                    <X />
                  </Dialog.Close>
                </div>
                {history}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <h1 className="min-w-0 flex-1 truncate font-semibold">
            {current?.title ?? "New conversation"}
          </h1>
          <button
            type="button"
            aria-label="New conversation"
            onClick={startNew}
            className={cn(iconButtonClass, "size-10 lg:hidden [&_svg]:size-5")}
          >
            <SquarePen />
          </button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
          {messages.length > 0 ? (
            <div
              role="log"
              aria-label="Conversation"
              aria-busy={running}
              className="mx-auto mb-auto w-full max-w-3xl space-y-7 px-4 py-6 sm:px-6"
            >
              {messages.map((message, index) => {
                const isLast = index === messages.length - 1
                return (
                  <AiMessageItem
                    key={message.id}
                    message={message}
                    streaming={running && isLast}
                    onRegenerate={isLast && !running ? onRegenerate : undefined}
                  >
                    {renderContent?.(message)}
                  </AiMessageItem>
                )
              })}
            </div>
          ) : (
            <div className="m-auto w-full max-w-3xl px-4 py-6 sm:px-6">
              <h2 className="text-3xl font-semibold tracking-tight text-balance">{emptyTitle}</h2>
              <ul className="mt-6 divide-y border-y">
                {suggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      onClick={() => onSend(suggestion)}
                      className={cn(
                        "min-h-13 w-full cursor-pointer px-2 py-3 text-left transition-colors hover:bg-foreground/6",
                        focusClass
                      )}
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
          <PromptInput
            onSend={onSend}
            onStop={onStop}
            running={running}
            models={models}
            modelId={modelId}
            onModelChange={onModelChange}
            placeholder={placeholder}
          />
        </div>
      </div>
    </div>
  )
}
