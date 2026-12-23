"use client"

import * as React from "react"
import { cn } from "cn"
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  LoaderCircle,
  MessageSquare,
  MoreHorizontal,
  PanelLeft,
  PanelRight,
  Paperclip,
  Pencil,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  SquarePen,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Collapsible, Dialog, Popover } from "radix-ui"

export type ChatScreenVariant = "solid" | "glass"

export type ChatConversationGroup = "Today" | "Yesterday" | "Earlier"

export type ChatConversation = {
  id: string
  title: string
  updatedAt: string
  group?: ChatConversationGroup
}

export type ChatModelOption = {
  id: string
  name: string
  badge?: string
  description?: string
}

export type ChatAttachment = {
  id: string
  label: string
}

export type ChatThinkingStep = {
  id: string
  label: string
  detail?: string
  status?: "done" | "running" | "pending"
}

export type ChatThinking = {
  status: "running" | "done"
  elapsedSeconds?: number
  reasoning?: string
  steps?: ChatThinkingStep[]
}

export type ChatToolCall = {
  id: string
  name: string
  status: "pending" | "running" | "done" | "error"
  input?: string
  output?: string
  durationMs?: number
}

export type ChatPermissionDecision = "allowed-once" | "allowed-session" | "denied"

export type ChatPermission = {
  id: string
  title: string
  command: string
  reason?: string
  decision?: ChatPermissionDecision
}

export type ChatSource = {
  id: string
  title: string
  url: string
  domain?: string
  excerpt?: string
}

export type ChatSuggestion =
  | string
  | {
      title: string
      description?: string
      prompt?: string
    }

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
  attachments?: ChatAttachment[]
  status?: "streaming" | "done" | "error"
  thinking?: ChatThinking
  toolCalls?: ChatToolCall[]
  permission?: ChatPermission
  sources?: ChatSource[]
  followUps?: string[]
  feedback?: "up" | "down" | null
  error?: string
}

export type ChatScreenProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: ChatScreenVariant
  brandName?: string
  conversations: ChatConversation[]
  activeId: string | null
  onSelectConversation: (id: string) => void
  onNewChat: () => void
  onHome?: () => void
  onRenameConversation?: (id: string, title: string) => void
  onDeleteConversation?: (id: string) => void
  messages: ChatMessage[]
  busy?: boolean
  onSend: (payload: { text: string; attachments: ChatAttachment[] }) => void
  onStop?: () => void
  onRegenerate?: (messageId: string) => void
  onFeedback?: (messageId: string, value: "up" | "down") => void
  onPermission?: (messageId: string, decision: ChatPermissionDecision) => void
  models?: ChatModelOption[]
  modelId?: string
  onModelChange?: (id: string) => void
  suggestions?: ChatSuggestion[]
  emptyTitle?: string
  emptyDescription?: string
  placeholder?: string
  defaultPanelOpen?: boolean
  showAmbientBackdrop?: boolean
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function domainOf(url: string, fallback?: string): string {
  if (fallback) return fallback
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export function nextAfterDelete(list: ChatConversation[], deletedId: string): string | null {
  const idx = list.findIndex((item) => item.id === deletedId)
  if (idx === -1) return list[0]?.id ?? null
  const remaining = list.filter((item) => item.id !== deletedId)
  if (remaining.length === 0) return null
  return remaining[Math.min(idx, remaining.length - 1)].id
}

function CopyButton({
  text,
  label = "Copy",
  surfaceClass,
}: {
  text: string
  label?: string
  surfaceClass: string
}) {
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle")

  React.useEffect(() => {
    if (state === "idle") return
    const timer = window.setTimeout(() => setState("idle"), 1600)
    return () => window.clearTimeout(timer)
  }, [state])

  return (
    <button
      type="button"
      aria-label={state === "copied" ? "Copied" : label}
      title={state === "copied" ? "Copied" : label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setState("copied")
        } catch {
          setState("failed")
        }
      }}
      className={cn(
        "grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-3.5",
        surfaceClass,
        focusClass
      )}
    >
      {state === "copied" ? <Check /> : state === "failed" ? <CircleAlert /> : <Copy />}
    </button>
  )
}

function ModelPicker({
  models,
  modelId,
  onModelChange,
  variant,
  compact = false,
}: {
  models: ChatModelOption[]
  modelId?: string
  onModelChange?: (id: string) => void
  variant: ChatScreenVariant
  compact?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const active = models.find((m) => m.id === modelId) ?? models[0]
  if (!active) return null

  const isGlass = variant === "glass"

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={`Model: ${active.name}`}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full font-medium transition-colors",
          compact ? "h-8 px-2.5 text-xs" : "h-9 px-3 text-xs",
          isGlass
            ? "glass glass-soft glass-hover text-foreground/90"
            : "border bg-card text-foreground hover:bg-muted/70",
          focusClass
        )}
      >
        <span className="truncate">{active.name}</span>
        {active.badge && (
          <span className="rounded-full bg-foreground/10 px-1.5 py-0.5 text-[10px] font-semibold">
            {active.badge}
          </span>
        )}
        <ChevronDown className="size-3.5 opacity-65" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side={compact ? "top" : "bottom"}
          align="start"
          sideOffset={8}
          className={cn(
            "z-50 w-72 rounded-2xl p-1.5 text-foreground",
            isGlass ? "glass glass-strong" : "border bg-popover text-popover-foreground shadow-lg"
          )}
        >
          <div role="listbox" aria-label="Models" className="space-y-0.5">
            {models.map((entry) => {
              const selected = entry.id === active.id
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onModelChange?.(entry.id)
                    setOpen(false)
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                    isGlass ? "glass-hover" : "hover:bg-muted",
                    selected && (isGlass ? "bg-foreground/10" : "bg-muted"),
                    focusClass
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-medium">
                      {entry.name}
                      {entry.badge && (
                        <span className="rounded-full bg-foreground/10 px-1.5 py-0.5 text-[10px]">
                          {entry.badge}
                        </span>
                      )}
                    </span>
                    {entry.description && (
                      <span className="mt-0.5 block text-muted-foreground">{entry.description}</span>
                    )}
                  </span>
                  {selected && <Check className="mt-0.5 size-3.5 shrink-0" aria-hidden />}
                </button>
              )
            })}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function ThinkingBlock({
  thinking,
  variant,
  onInspect,
}: {
  thinking: ChatThinking
  variant: ChatScreenVariant
  onInspect?: () => void
}) {
  const [open, setOpen] = React.useState(thinking.status === "running")
  const isOpen = thinking.status === "running" ? true : open
  const isGlass = variant === "glass"
  const heading =
    thinking.status === "running"
      ? "Thinking..."
      : thinking.elapsedSeconds
        ? `Thought for ${thinking.elapsedSeconds}s`
        : "Reasoning"

  return (
    <Collapsible.Root
      open={isOpen}
      onOpenChange={setOpen}
      className={cn(
        "w-full overflow-hidden rounded-2xl text-foreground",
        isGlass ? "glass glass-soft" : "border bg-card"
      )}
    >
      <div className="flex items-center">
        <Collapsible.Trigger
          className={cn(
            "group/trigger flex min-h-10 flex-1 cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium",
            isGlass ? "glass-hover text-foreground/85" : "hover:bg-muted/60 text-foreground/85",
            focusClass
          )}
        >
          <span
            aria-hidden
            className="grid size-5 shrink-0 place-items-center rounded-full bg-foreground/8 text-foreground/75"
          >
            {thinking.status === "running" ? (
              <LoaderCircle className="size-3 animate-spin" />
            ) : (
              <Brain className="size-3" />
            )}
          </span>
          <span className="min-w-0 flex-1 truncate tabular-nums">{heading}</span>
          {thinking.steps && thinking.steps.length > 0 && (
            <span className="rounded-full bg-foreground/8 px-2 py-0.5 text-[11px] tabular-nums text-muted-foreground">
              {thinking.steps.filter((s) => s.status === "done").length}/{thinking.steps.length}
            </span>
          )}
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
          />
        </Collapsible.Trigger>
        {onInspect && (
          <button
            type="button"
            onClick={onInspect}
            className={cn(
              "mr-2 shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground",
              isGlass ? "glass-hover" : "hover:bg-muted",
              focusClass
            )}
          >
            Inspect
          </button>
        )}
      </div>

      <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
        <div
          className={cn(
            "space-y-2.5 border-t px-3.5 py-3 text-xs leading-relaxed text-muted-foreground",
            isGlass && "border-foreground/10"
          )}
        >
          {thinking.reasoning && <p className="whitespace-pre-wrap">{thinking.reasoning}</p>}
          {thinking.steps && thinking.steps.length > 0 && (
            <ol className="space-y-1.5">
              {thinking.steps.map((step) => {
                const status = step.status ?? "done"
                return (
                  <li key={step.id} className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full",
                        status === "done" && "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300",
                        status === "running" && "bg-primary/16 text-primary",
                        status === "pending" && "bg-foreground/10 text-muted-foreground"
                      )}
                    >
                      {status === "done" ? (
                        <Check className="size-2.5" />
                      ) : status === "running" ? (
                        <LoaderCircle className="size-2.5 animate-spin" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-current" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="font-medium text-foreground/90">{step.label}</span>
                      {step.detail && (
                        <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground">
                          {step.detail}
                        </span>
                      )}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

function ToolCallItem({ tool, variant }: { tool: ChatToolCall; variant: ChatScreenVariant }) {
  const isGlass = variant === "glass"
  const sections = [
    { key: "Input", value: tool.input },
    { key: "Output", value: tool.output },
  ].filter((item): item is { key: string; value: string } => Boolean(item.value))

  const badge = {
    pending: { label: "Queued", cls: "bg-foreground/8 text-muted-foreground", icon: <Clock className="size-3" /> },
    running: { label: "Running", cls: "bg-sky-500/16 text-sky-700 dark:text-sky-300", icon: <LoaderCircle className="size-3 animate-spin" /> },
    done: { label: "Done", cls: "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300", icon: <Check className="size-3" /> },
    error: { label: "Failed", cls: "bg-red-500/16 text-red-700 dark:text-red-300", icon: <CircleAlert className="size-3" /> },
  }[tool.status]

  return (
    <Collapsible.Root
      className={cn(
        "w-full overflow-hidden rounded-2xl text-foreground",
        isGlass ? "glass glass-soft" : "border bg-card"
      )}
    >
      <Collapsible.Trigger
        disabled={sections.length === 0}
        className={cn(
          "group/trigger flex min-h-10 w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs disabled:cursor-default",
          isGlass ? "glass-hover" : "hover:bg-muted/60",
          focusClass
        )}
      >
        <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-lg bg-foreground/8">
          <Terminal className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1 truncate font-mono font-medium">{tool.name}</span>
        {tool.durationMs !== undefined && tool.status === "done" && (
          <span className="hidden text-[11px] tabular-nums text-muted-foreground sm:inline">
            {tool.durationMs}ms
          </span>
        )}
        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", badge.cls)}>
          <span aria-hidden>{badge.icon}</span>
          {badge.label}
        </span>
        {sections.length > 0 && (
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/trigger:rotate-180"
          />
        )}
      </Collapsible.Trigger>
      <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
        <div className={cn("space-y-2.5 border-t p-3", isGlass && "border-foreground/10")}>
          {sections.map(({ key, value }) => (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-muted-foreground">{key}</span>
                <CopyButton
                  text={value}
                  label={`Copy ${key}`}
                  surfaceClass={isGlass ? "glass-hover" : "hover:bg-muted"}
                />
              </div>
              <pre className="overflow-x-auto rounded-xl bg-foreground/6 p-2.5 font-mono text-xs leading-5">
                {value}
              </pre>
            </div>
          ))}
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

function PermissionCard({
  permission,
  variant,
  onDecision,
}: {
  permission: ChatPermission
  variant: ChatScreenVariant
  onDecision?: (decision: ChatPermissionDecision) => void
}) {
  const isGlass = variant === "glass"

  if (permission.decision) {
    const labelMap: Record<ChatPermissionDecision, string> = {
      "allowed-once": "Allowed once",
      "allowed-session": "Allowed for session",
      denied: "Denied",
    }
    const denied = permission.decision === "denied"
    return (
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs",
          isGlass ? "glass glass-soft" : "border bg-card"
        )}
      >
        <span
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-full",
            denied
              ? "bg-red-500/16 text-red-700 dark:text-red-300"
              : "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {denied ? <X className="size-3" /> : <Check className="size-3" />}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{permission.title}</span>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
          {labelMap[permission.decision]}
        </span>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "w-full space-y-2.5 rounded-2xl p-3.5 text-xs",
        isGlass ? "glass glass-strong" : "border border-amber-500/35 bg-card"
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-amber-500/18 text-amber-800 dark:text-amber-300">
          <ShieldAlert className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-foreground">{permission.title}</div>
          {permission.reason && (
            <div className="mt-0.5 text-muted-foreground">{permission.reason}</div>
          )}
        </div>
      </div>
      <pre className="overflow-x-auto rounded-xl bg-foreground/6 px-3 py-2 font-mono text-xs text-foreground">
        {permission.command}
      </pre>
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => onDecision?.("denied")}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 font-medium text-muted-foreground transition-colors hover:text-foreground",
            isGlass ? "glass-hover" : "hover:bg-muted",
            focusClass
          )}
        >
          <X className="size-3.5" aria-hidden />
          Deny
        </button>
        <button
          type="button"
          onClick={() => onDecision?.("allowed-session")}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 font-medium transition-colors",
            isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted",
            focusClass
          )}
        >
          Allow session
        </button>
        <button
          type="button"
          onClick={() => onDecision?.("allowed-once")}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 font-medium text-primary-foreground transition-opacity hover:opacity-90",
            focusClass
          )}
        >
          <Check className="size-3.5" aria-hidden />
          Allow once
        </button>
      </div>
    </div>
  )
}

export function ChatScreen({
  variant = "solid",
  brandName = "Forma Chat",
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onHome,
  onRenameConversation,
  onDeleteConversation,
  messages,
  busy = false,
  onSend,
  onStop,
  onRegenerate,
  onFeedback,
  onPermission,
  models = [],
  modelId,
  onModelChange,
  suggestions = [],
  emptyTitle = "What can I help with?",
  emptyDescription = "Ask the agent to inspect code, run tools, verify changes, or answer questions.",
  placeholder = "Message the agent...",
  defaultPanelOpen = false,
  showAmbientBackdrop = true,
  className,
  ...props
}: ChatScreenProps) {
  const isGlass = variant === "glass"
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [panelOpen, setPanelOpen] = React.useState(defaultPanelOpen)
  const [inspectedMessageId, setInspectedMessageId] = React.useState<string | null>(null)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [editingTitle, setEditingTitle] = React.useState("")
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState("")
  const [attachments, setAttachments] = React.useState<ChatAttachment[]>([])
  const [isAtBottom, setIsAtBottom] = React.useState(true)
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const pinnedRef = React.useRef(true)

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  React.useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const update = () => {
      const dist = el.scrollHeight - el.scrollTop - el.clientHeight
      const atBottom = dist <= 48
      pinnedRef.current = atBottom
      setIsAtBottom(atBottom)
    }
    el.addEventListener("scroll", update, { passive: true })
    if (pinnedRef.current) {
      el.scrollTop = el.scrollHeight
    }
    update()
    return () => el.removeEventListener("scroll", update)
  }, [messages])

  const scrollToBottom = () => {
    const el = viewportRef.current
    if (!el) return
    pinnedRef.current = true
    setIsAtBottom(true)
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }

  const submit = () => {
    if (busy || !draft.trim()) return
    onSend({ text: draft.trim(), attachments })
    setDraft("")
    setAttachments([])
  }

  const groupedConversations = React.useMemo(() => {
    const order: ChatConversationGroup[] = ["Today", "Yesterday", "Earlier"]
    return order
      .map((group) => ({
        group,
        items: conversations.filter((c) => (c.group ?? "Today") === group),
      }))
      .filter((bucket) => bucket.items.length > 0)
  }, [conversations])

  const filteredConversations = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter((c) => c.title.toLowerCase().includes(q))
  }, [conversations, searchQuery])

  const activeConversation = conversations.find((c) => c.id === activeId)
  const inspectedMessage =
    messages.find((m) => m.id === inspectedMessageId) ??
    [...messages].reverse().find((m) => m.role === "assistant" && (m.thinking || m.sources?.length || m.toolCalls?.length))

  const hoverCls = isGlass ? "glass-hover" : "hover:bg-muted/70"

  const sidebarContent = (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false)
            if (onHome) onHome()
            else onNewChat()
          }}
          className={cn(
            "flex min-w-0 cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm font-semibold",
            hoverCls,
            focusClass
          )}
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-3.5" aria-hidden />
          </span>
          <span className="truncate">{brandName}</span>
        </button>
        <button
          type="button"
          aria-label="New chat"
          title="New chat"
          onClick={() => {
            setSidebarOpen(false)
            onNewChat()
          }}
          className={cn(
            "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-foreground",
            hoverCls,
            focusClass
          )}
        >
          <SquarePen className="size-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className={cn(
          "flex h-9 w-full cursor-pointer items-center gap-2 rounded-xl px-3 text-xs text-muted-foreground transition-colors hover:text-foreground",
          isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted/60",
          focusClass
        )}
      >
        <Search className="size-3.5" aria-hidden />
        <span className="flex-1 text-left">Search chats...</span>
        <kbd className="rounded bg-foreground/8 px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
      </button>

      <nav aria-label="Conversations" className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-0.5">
        {groupedConversations.map(({ group, items }) => (
          <div key={group} className="space-y-1">
            <div className="px-2 text-[11px] font-medium text-muted-foreground">{group}</div>
            <ul className="space-y-0.5">
              {items.map((conv) => {
                const isActive = conv.id === activeId
                const isEditing = editingId === conv.id
                const isConfirmingDelete = confirmDeleteId === conv.id

                return (
                  <li key={conv.id} className="group/conv relative">
                    {isEditing ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          if (editingTitle.trim()) {
                            onRenameConversation?.(conv.id, editingTitle.trim())
                          }
                          setEditingId(null)
                        }}
                        className="px-1"
                      >
                        <input
                          autoFocus
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onBlur={() => setEditingId(null)}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setEditingId(null)
                          }}
                          aria-label="Rename conversation"
                          className="h-8 w-full rounded-lg border bg-background px-2 text-xs text-foreground outline-none focus:border-ring"
                        />
                      </form>
                    ) : isConfirmingDelete ? (
                      <div className="flex items-center justify-between gap-1 rounded-xl bg-red-500/12 px-2.5 py-1.5 text-xs">
                        <span className="truncate font-medium text-red-700 dark:text-red-300">
                          Delete?
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteConversation?.(conv.id)
                              setConfirmDeleteId(null)
                            }}
                            className="cursor-pointer rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-medium text-white"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={cn(
                          "flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs transition-colors",
                          isActive
                            ? isGlass
                              ? "glass glass-soft font-medium text-foreground"
                              : "bg-primary/10 font-medium text-primary"
                            : cn("text-foreground/80", hoverCls)
                        )}
                      >
                        <button
                          type="button"
                          aria-current={isActive ? "true" : undefined}
                          onClick={() => {
                            setSidebarOpen(false)
                            onSelectConversation(conv.id)
                          }}
                          className={cn("min-w-0 flex-1 cursor-pointer text-left", focusClass)}
                        >
                          <span className="block truncate">{conv.title}</span>
                          <span className="block text-[10px] text-muted-foreground">
                            {conv.updatedAt}
                          </span>
                        </button>

                        {(onRenameConversation || onDeleteConversation) && (
                          <Popover.Root>
                            <Popover.Trigger
                              aria-label={`Actions for ${conv.title}`}
                              className={cn(
                                "grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover/conv:opacity-100 focus-visible:opacity-100",
                                hoverCls,
                                focusClass
                              )}
                            >
                              <MoreHorizontal className="size-3.5" />
                            </Popover.Trigger>
                            <Popover.Portal>
                              <Popover.Content
                                side="right"
                                align="start"
                                sideOffset={6}
                                className={cn(
                                  "z-50 w-36 rounded-xl p-1 text-xs",
                                  isGlass
                                    ? "glass glass-strong"
                                    : "border bg-popover text-popover-foreground shadow-md"
                                )}
                              >
                                {onRenameConversation && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(conv.id)
                                      setEditingTitle(conv.title)
                                    }}
                                    className={cn(
                                      "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left",
                                      hoverCls,
                                      focusClass
                                    )}
                                  >
                                    <Pencil className="size-3.5" aria-hidden />
                                    Rename
                                  </button>
                                )}
                                {onDeleteConversation && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(conv.id)}
                                    className={cn(
                                      "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-red-600 dark:text-red-400",
                                      hoverCls,
                                      focusClass
                                    )}
                                  >
                                    <Trash2 className="size-3.5" aria-hidden />
                                    Delete
                                  </button>
                                )}
                              </Popover.Content>
                            </Popover.Portal>
                          </Popover.Root>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )

  const inspectorContent = (
    <div className="flex h-full flex-col gap-4 overflow-y-auto text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-foreground">Turn Inspector</span>
        <button
          type="button"
          aria-label="Close inspector"
          onClick={() => setPanelOpen(false)}
          className={cn(
            "grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-foreground",
            hoverCls,
            focusClass
          )}
        >
          <X className="size-3.5" />
        </button>
      </div>

      {!inspectedMessage ? (
        <div className="my-auto rounded-2xl border border-dashed p-5 text-center text-muted-foreground">
          Select an assistant turn with reasoning, tool calls, or sources to inspect details here.
        </div>
      ) : (
        <div className="space-y-4">
          {inspectedMessage.thinking && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <Brain className="size-3.5 text-muted-foreground" aria-hidden />
                Reasoning
              </div>
              {inspectedMessage.thinking.reasoning && (
                <p className="rounded-xl bg-foreground/5 p-3 leading-relaxed text-muted-foreground">
                  {inspectedMessage.thinking.reasoning}
                </p>
              )}
              {inspectedMessage.thinking.steps && (
                <ol className="space-y-1.5">
                  {inspectedMessage.thinking.steps.map((step) => (
                    <li
                      key={step.id}
                      className="rounded-xl bg-foreground/5 px-3 py-2 text-foreground/90"
                    >
                      <div className="font-medium">{step.label}</div>
                      {step.detail && (
                        <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {step.detail}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}

          {inspectedMessage.sources && inspectedMessage.sources.length > 0 && (
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <BookOpen className="size-3.5 text-muted-foreground" aria-hidden />
                Sources ({inspectedMessage.sources.length})
              </div>
              <ul className="space-y-2">
                {inspectedMessage.sources.map((src, i) => (
                  <li key={src.id}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        "block rounded-xl p-2.5 transition-colors",
                        isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted/60",
                        focusClass
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-foreground">
                          {i + 1}. {src.title}
                        </span>
                        <ExternalLink className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Globe className="size-3" aria-hidden />
                        {domainOf(src.url, src.domain)}
                      </div>
                      {src.excerpt && (
                        <p className="mt-1.5 line-clamp-2 text-muted-foreground">{src.excerpt}</p>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )

  return (
    <div
      data-slot="chat-screen"
      data-variant={variant}
      className={cn(
        "relative flex h-[min(780px,100dvh)] w-full overflow-hidden rounded-3xl text-foreground",
        isGlass ? "" : "border bg-background",
        className
      )}
      {...props}
    >
      {isGlass && showAmbientBackdrop && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/75 dark:to-slate-900"
        >
          <div className="absolute -top-24 -left-24 size-96 rounded-full bg-sky-400/30 blur-3xl dark:bg-sky-500/20" />
          <div className="absolute right-0 bottom-0 size-96 rounded-full bg-fuchsia-400/25 blur-3xl dark:bg-violet-500/20" />
        </div>
      )}

      <aside
        aria-label="Conversation sidebar"
        className={cn(
          "hidden w-64 shrink-0 flex-col p-3 lg:flex",
          isGlass ? "glass glass-soft m-3 mr-0 rounded-2xl" : "border-r bg-card"
        )}
      >
        {sidebarContent}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={cn(
            "flex h-14 shrink-0 items-center justify-between gap-2 px-3 sm:px-4",
            isGlass ? "glass glass-soft mx-3 mt-3 rounded-2xl" : "border-b bg-background"
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Open conversations"
              onClick={() => setSidebarOpen(true)}
              className={cn(
                "grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-foreground lg:hidden",
                hoverCls,
                focusClass
              )}
            >
              <PanelLeft className="size-4" />
            </button>
            <h1 className="min-w-0 truncate text-sm font-semibold">
              {activeConversation?.title ?? "New conversation"}
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            {models.length > 0 && (
              <div className="hidden sm:block">
                <ModelPicker
                  models={models}
                  modelId={modelId}
                  onModelChange={onModelChange}
                  variant={variant}
                />
              </div>
            )}
            <button
              type="button"
              aria-label="Toggle turn inspector"
              aria-pressed={panelOpen}
              onClick={() => setPanelOpen((prev) => !prev)}
              className={cn(
                "grid size-9 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground",
                panelOpen && "bg-foreground/10 text-foreground",
                hoverCls,
                focusClass
              )}
            >
              <PanelRight className="size-4" />
            </button>
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          {messages.length > 0 ? (
            <div
              ref={viewportRef}
              role="log"
              aria-live="polite"
              aria-busy={busy}
              className="min-h-0 flex-1 overflow-y-auto scroll-smooth px-4 py-6 sm:px-6"
            >
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
                {messages.map((message, index) => {
                  const isLast = index === messages.length - 1
                  const isUser = message.role === "user"

                  return (
                    <article
                      key={message.id}
                      data-scroll-anchor={isUser ? "true" : undefined}
                      className={cn(
                        "flex w-full scroll-mt-5 flex-col gap-2.5",
                        isUser ? "items-end" : "items-start"
                      )}
                    >
                      {isUser ? (
                        <div className="flex max-w-[85%] flex-col items-end gap-1.5">
                          {message.attachments && message.attachments.length > 0 && (
                            <div className="flex flex-wrap justify-end gap-1">
                              {message.attachments.map((att) => (
                                <span
                                  key={att.id}
                                  className="inline-flex items-center gap-1 rounded-full bg-foreground/8 px-2.5 py-0.5 text-[11px] font-medium"
                                >
                                  <Paperclip className="size-3 opacity-70" aria-hidden />
                                  {att.label}
                                </span>
                              ))}
                            </div>
                          )}
                          <div
                            className={cn(
                              "rounded-3xl rounded-br-lg px-4 py-2.5 text-sm leading-6 break-words whitespace-pre-wrap sm:text-[0.9375rem] sm:leading-7",
                              isGlass
                                ? "glass glass-strong bg-primary/14 dark:bg-primary/22"
                                : "bg-secondary text-secondary-foreground"
                            )}
                          >
                            {message.text}
                          </div>
                        </div>
                      ) : (
                        <div className="flex w-full max-w-[92%] flex-col gap-2.5 sm:max-w-[86%]">
                          {message.thinking && (
                            <ThinkingBlock
                              thinking={message.thinking}
                              variant={variant}
                              onInspect={() => {
                                setInspectedMessageId(message.id)
                                setPanelOpen(true)
                              }}
                            />
                          )}

                          {message.toolCalls?.map((tool) => (
                            <ToolCallItem key={tool.id} tool={tool} variant={variant} />
                          ))}

                          {message.permission && (
                            <PermissionCard
                              permission={message.permission}
                              variant={variant}
                              onDecision={(decision) => onPermission?.(message.id, decision)}
                            />
                          )}

                          {message.text && (
                            <div
                              className={cn(
                                "text-sm leading-7 break-words whitespace-pre-wrap sm:text-[0.9375rem]",
                                isGlass && "glass rounded-3xl rounded-bl-lg px-4 py-3"
                              )}
                            >
                              {message.text}
                            </div>
                          )}

                          {message.error && (
                            <div className="flex items-center gap-2 rounded-xl bg-red-500/12 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                              <CircleAlert className="size-4 shrink-0" aria-hidden />
                              <span>{message.error}</span>
                            </div>
                          )}

                          {message.sources && message.sources.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {message.sources.map((src, i) => (
                                <button
                                  key={src.id}
                                  type="button"
                                  onClick={() => {
                                    setInspectedMessageId(message.id)
                                    setPanelOpen(true)
                                  }}
                                  className={cn(
                                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                                    isGlass
                                      ? "glass glass-soft glass-hover"
                                      : "border bg-card hover:bg-muted/70",
                                    focusClass
                                  )}
                                >
                                  <span className="font-mono text-muted-foreground">{i + 1}</span>
                                  <span className="max-w-36 truncate">{domainOf(src.url, src.domain)}</span>
                                </button>
                              ))}
                            </div>
                          )}

                          {message.text && !(busy && isLast) && (
                            <div className="flex flex-wrap items-center gap-1">
                              <CopyButton
                                text={message.text}
                                label="Copy answer"
                                surfaceClass={hoverCls}
                              />
                              {onFeedback && (
                                <>
                                  <button
                                    type="button"
                                    aria-label="Helpful"
                                    aria-pressed={message.feedback === "up"}
                                    onClick={() => onFeedback(message.id, "up")}
                                    className={cn(
                                      "grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-3.5",
                                      message.feedback === "up" && "bg-foreground/10 text-foreground",
                                      hoverCls,
                                      focusClass
                                    )}
                                  >
                                    <ThumbsUp />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="Not helpful"
                                    aria-pressed={message.feedback === "down"}
                                    onClick={() => onFeedback(message.id, "down")}
                                    className={cn(
                                      "grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-3.5",
                                      message.feedback === "down" && "bg-foreground/10 text-foreground",
                                      hoverCls,
                                      focusClass
                                    )}
                                  >
                                    <ThumbsDown />
                                  </button>
                                </>
                              )}
                              {isLast && onRegenerate && (
                                <button
                                  type="button"
                                  aria-label="Regenerate"
                                  title="Regenerate"
                                  onClick={() => onRegenerate(message.id)}
                                  className={cn(
                                    "grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-3.5",
                                    hoverCls,
                                    focusClass
                                  )}
                                >
                                  <RotateCcw />
                                </button>
                              )}
                            </div>
                          )}

                          {isLast && !busy && message.followUps && message.followUps.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {message.followUps.map((prompt) => (
                                <button
                                  key={prompt}
                                  type="button"
                                  onClick={() => onSend({ text: prompt, attachments: [] })}
                                  className={cn(
                                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                                    isGlass
                                      ? "glass glass-soft glass-hover"
                                      : "border bg-card hover:bg-muted/70",
                                    focusClass
                                  )}
                                >
                                  <MessageSquare className="size-3 text-muted-foreground" aria-hidden />
                                  <span>{prompt}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="m-auto w-full max-w-2xl px-4 py-8 sm:px-6">
              <div className="text-center">
                <div
                  className={cn(
                    "mx-auto grid size-11 place-items-center rounded-2xl",
                    isGlass ? "glass glass-strong" : "border bg-card"
                  )}
                >
                  <Sparkles className="size-5" aria-hidden />
                </div>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance">
                  {emptyTitle}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
                  {emptyDescription}
                </p>
              </div>
              {suggestions.length > 0 && (
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {suggestions.map((entry) => {
                    const item = typeof entry === "string" ? { title: entry, prompt: entry } : entry
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => onSend({ text: item.prompt ?? item.title, attachments: [] })}
                        className={cn(
                          "cursor-pointer rounded-2xl p-3.5 text-left transition-colors",
                          isGlass
                            ? "glass glass-soft glass-hover"
                            : "border bg-card hover:bg-muted/60",
                          focusClass
                        )}
                      >
                        <div className="text-sm font-medium text-foreground">{item.title}</div>
                        {item.description && (
                          <div className="mt-1 text-xs text-muted-foreground">
                            {item.description}
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          <AnimatePresence>
            {messages.length > 0 && !isAtBottom && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.16 }}
                className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center"
              >
                <button
                  type="button"
                  onClick={scrollToBottom}
                  className={cn(
                    "pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium",
                    isGlass
                      ? "glass glass-strong glass-hover"
                      : "border bg-card text-foreground shadow-sm hover:bg-muted",
                    focusClass
                  )}
                >
                  <ArrowDown className="size-3.5" aria-hidden />
                  Jump to latest
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-3 sm:px-5 sm:pb-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
            className={cn(
              "rounded-3xl p-2 transition-colors",
              isGlass
                ? "glass glass-strong"
                : "border border-input bg-card focus-within:border-ring"
            )}
          >
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-1.5 px-2 pt-1 pb-2">
                {attachments.map((file) => (
                  <span
                    key={file.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-foreground/8 px-2.5 py-1 text-xs font-medium"
                  >
                    <Paperclip className="size-3 opacity-70" aria-hidden />
                    <span className="max-w-40 truncate">{file.label}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${file.label}`}
                      onClick={() =>
                        setAttachments((prev) => prev.filter((item) => item.id !== file.id))
                      }
                      className="grid size-4 cursor-pointer place-items-center rounded-full hover:bg-foreground/12"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <textarea
              value={draft}
              rows={1}
              aria-label={placeholder}
              placeholder={placeholder}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
                e.preventDefault()
                submit()
              }}
              className="field-sizing-content block max-h-44 min-h-11 w-full resize-none bg-transparent px-3 py-2.5 text-sm leading-6 placeholder:text-muted-foreground focus:outline-none sm:text-[0.9375rem]"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Attach context file"
                  title="Attach context file"
                  onClick={() =>
                    setAttachments((prev) => [
                      ...prev,
                      { id: `att-${Date.now()}`, label: `context-${prev.length + 1}.tsx` },
                    ])
                  }
                  className={cn(
                    "grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground",
                    hoverCls,
                    focusClass
                  )}
                >
                  <Paperclip className="size-4" />
                </button>

                {models.length > 0 && (
                  <div className="sm:hidden">
                    <ModelPicker
                      models={models}
                      modelId={modelId}
                      onModelChange={onModelChange}
                      variant={variant}
                      compact
                    />
                  </div>
                )}
              </div>

              {busy && onStop ? (
                <button
                  type="button"
                  aria-label="Stop"
                  onClick={onStop}
                  className={cn(
                    "grid size-9 cursor-pointer place-items-center rounded-full bg-foreground text-background",
                    focusClass
                  )}
                >
                  <Square className="size-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={busy || !draft.trim()}
                  className={cn(
                    "grid size-9 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-40",
                    focusClass
                  )}
                >
                  <ArrowUp className="size-4" />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {panelOpen && (
        <aside
          aria-label="Turn inspector"
          className={cn(
            "hidden w-76 shrink-0 flex-col p-3.5 xl:flex",
            isGlass ? "glass glass-soft m-3 ml-0 rounded-2xl" : "border-l bg-card"
          )}
        >
          {inspectorContent}
        </aside>
      )}

      <Dialog.Root open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <Dialog.Portal>
          <Dialog.Overlay
            className={cn(
              "fixed inset-0 z-50",
              isGlass ? "glass-overlay" : "bg-black/45"
            )}
          />
          <Dialog.Content
            aria-describedby={undefined}
            className={cn(
              "fixed inset-y-3 left-3 z-50 flex w-[min(19rem,calc(100vw-2rem))] flex-col rounded-2xl p-3 text-foreground",
              isGlass ? "glass glass-strong" : "border bg-card shadow-xl"
            )}
          >
            <Dialog.Title className="sr-only">Conversations</Dialog.Title>
            {sidebarContent}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={searchOpen} onOpenChange={setSearchOpen}>
        <Dialog.Portal>
          <Dialog.Overlay
            className={cn(
              "fixed inset-0 z-50",
              isGlass ? "glass-overlay" : "bg-black/45"
            )}
          />
          <Dialog.Content
            aria-describedby={undefined}
            className={cn(
              "fixed top-20 left-1/2 z-50 w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl p-3 text-foreground",
              isGlass ? "glass glass-strong" : "border bg-card shadow-xl"
            )}
          >
            <Dialog.Title className="sr-only">Search conversations</Dialog.Title>
            <div className="flex items-center gap-2 border-b pb-2.5">
              <Search className="size-4 text-muted-foreground" aria-hidden />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <Dialog.Close
                aria-label="Close search"
                className={cn(
                  "grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-foreground",
                  hoverCls,
                  focusClass
                )}
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>
            <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <li className="px-3 py-6 text-center text-xs text-muted-foreground">
                  No matching conversations.
                </li>
              ) : (
                filteredConversations.map((conv) => (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id)
                        setSearchOpen(false)
                        setSearchQuery("")
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs",
                        hoverCls,
                        focusClass
                      )}
                    >
                      <span className="truncate font-medium">{conv.title}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {conv.updatedAt}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
