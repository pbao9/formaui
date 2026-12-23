"use client"

import * as React from "react"

import {
  ChatScreen,
  nextAfterDelete,
  type ChatConversation,
  type ChatMessage,
  type ChatModelOption,
  type ChatPermissionDecision,
  type ChatScreenVariant,
} from "./chat-screen"

const models: ChatModelOption[] = [
  { id: "forma-pro", name: "Forma Reasoner", badge: "Pro", description: "Deep multi-step code and UI synthesis" },
  { id: "forma-swift", name: "Forma Swift", badge: "Fast", description: "Instant answers and concise edits" },
]

const initialConversations: ChatConversation[] = [
  { id: "c1", title: "Add dark mode toggle to settings", updatedAt: "2m ago", group: "Today" },
  { id: "c2", title: "Audit Bayer 8x8 dither contrast", updatedAt: "1h ago", group: "Today" },
  { id: "c3", title: "Migrate registry icons to Lucide", updatedAt: "Yesterday", group: "Yesterday" },
  { id: "c4", title: "Design mobile sheet breakpoints", updatedAt: "3 days ago", group: "Earlier" },
]

const initialThreads: Record<string, ChatMessage[]> = {
  c1: [
    {
      id: "m1",
      role: "user",
      text: "Add a dark mode toggle to the settings page and check if glass surfaces degrade cleanly.",
      attachments: [{ id: "a1", label: "app/settings/page.tsx" }],
    },
    {
      id: "m2",
      role: "assistant",
      status: "done",
      thinking: {
        status: "done",
        elapsedSeconds: 4,
        reasoning:
          "Checked the root layout for ThemeProvider and verified how glass.css handles dark tokens and prefers-reduced-transparency.",
        steps: [
          { id: "s1", label: "Locate ThemeProvider", detail: "app/layout.tsx", status: "done" },
          { id: "s2", label: "Verify glass.css dark & reduced-transparency rules", status: "done" },
          { id: "s3", label: "Prepare ModeToggle component patch", status: "done" },
        ],
      },
      toolCalls: [
        {
          id: "t1",
          name: "runCommand",
          status: "done",
          durationMs: 124,
          input: `{ "command": "rg -l ThemeProvider app" }`,
          output: `app/layout.tsx\ncomponents/theme-provider.tsx`,
        },
      ],
      permission: {
        id: "p1",
        title: "Write updated settings toggle",
        command: "write app/settings/mode-toggle.tsx",
        reason: "Adds a light/dark/system switcher using next-themes.",
      },
      text: "next-themes is already configured in app/layout.tsx. Approve the patch above to write ModeToggle, and every frosted glass surface will automatically adapt via .dark tokens and fall back to --glass-solid when reduced transparency is active.",
      sources: [
        {
          id: "src1",
          title: "shadcn/ui AI Elements — Chat",
          url: "https://ui.shadcn.com/docs/ai-elements/base/chat",
          excerpt: "Message Scroller keeps user turns anchored while streaming replies underneath.",
        },
        {
          id: "src2",
          title: "Knowns UI — Screen Chat",
          url: "https://knowns-ui.com/docs/screen-chat",
          excerpt: "Grouped conversations with ⌘K search, inline approvals, and a reasoning side panel.",
        },
      ],
      followUps: [
        "Switch preview to glass mode",
        "Add keyboard shortcut for theme toggle",
      ],
    },
  ],
  c2: [
    {
      id: "m2-1",
      role: "user",
      text: "Check contrast ratios on the Bayer 8x8 dither donut chart in dark mode.",
    },
    {
      id: "m2-2",
      role: "assistant",
      status: "done",
      text: "All legend labels and tabular percentages meet 4.5:1 contrast against bg-card in both light and dark themes.",
    },
  ],
}

export default function ChatScreenDemo() {
  const [variant, setVariant] = React.useState<ChatScreenVariant>("glass")
  const [conversations, setConversations] = React.useState(initialConversations)
  const [activeId, setActiveId] = React.useState<string | null>("c1")
  const [threads, setThreads] = React.useState(initialThreads)
  const [modelId, setModelId] = React.useState("forma-pro")
  const [busy, setBusy] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  const messages = activeId ? (threads[activeId] ?? []) : []

  const stop = React.useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setBusy(false)
  }, [])

  const handleSend = ({ text, attachments }: { text: string; attachments: { id: string; label: string }[] }) => {
    let targetId = activeId
    if (!targetId) {
      targetId = `c-${Date.now()}`
      const newConv: ChatConversation = {
        id: targetId,
        title: text.slice(0, 42),
        updatedAt: "Just now",
        group: "Today",
      }
      setConversations((prev) => [newConv, ...prev])
      setActiveId(targetId)
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      attachments,
    }
    const assistantId = `a-${Date.now() + 1}`
    const pendingMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      text: "",
      status: "streaming",
      thinking: {
        status: "running",
        reasoning: `Inspecting workspace files relevant to "${text}"...`,
      },
    }

    const resolvedTarget = targetId
    setThreads((prev) => ({
      ...prev,
      [resolvedTarget]: [...(prev[resolvedTarget] ?? []), userMsg, pendingMsg],
    }))
    setBusy(true)

    timerRef.current = window.setTimeout(() => {
      setThreads((prev) => ({
        ...prev,
        [resolvedTarget]: (prev[resolvedTarget] ?? []).map((msg) =>
          msg.id === assistantId
            ? {
                ...msg,
                status: "done",
                thinking: {
                  status: "done",
                  elapsedSeconds: 2,
                  reasoning: `Verified both solid and glass surface tokens for "${text}".`,
                },
                text: `Done. ChatScreen renders identically across solid (non-glass) and frosted glass modes while preserving ⌘K search, inline approvals, and the Turn Inspector.`,
              }
            : msg
        ),
      }))
      setBusy(false)
    }, 1200)
  }

  const handlePermission = (messageId: string, decision: ChatPermissionDecision) => {
    if (!activeId) return
    setThreads((prev) => ({
      ...prev,
      [activeId]: (prev[activeId] ?? []).map((msg) =>
        msg.id === messageId && msg.permission
          ? { ...msg, permission: { ...msg.permission, decision } }
          : msg
      ),
    }))
  }

  const handleFeedback = (messageId: string, value: "up" | "down") => {
    if (!activeId) return
    setThreads((prev) => ({
      ...prev,
      [activeId]: (prev[activeId] ?? []).map((msg) =>
        msg.id === messageId
          ? { ...msg, feedback: msg.feedback === value ? null : value }
          : msg
      ),
    }))
  }

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-xs font-medium text-muted-foreground">Surface mode</span>
        <div
          role="radiogroup"
          aria-label="Chat surface mode"
          className="inline-flex rounded-full border bg-card p-0.5 text-xs"
        >
          {(
            [
              ["solid", "Non-glass (Solid)"],
              ["glass", "Glass Blur"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={variant === key}
              onClick={() => setVariant(key)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === key
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ChatScreen
        variant={variant}
        conversations={conversations}
        activeId={activeId}
        onSelectConversation={(id) => {
          stop()
          setActiveId(id)
        }}
        onNewChat={() => {
          stop()
          setActiveId(null)
        }}
        onRenameConversation={(id, title) =>
          setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)))
        }
        onDeleteConversation={(id) => {
          setActiveId((cur) => (cur === id ? nextAfterDelete(conversations, id) : cur))
          setConversations((prev) => prev.filter((c) => c.id !== id))
        }}
        messages={messages}
        busy={busy}
        onSend={handleSend}
        onStop={stop}
        onRegenerate={() =>
          handleSend({ text: "Regenerate with a shorter summary.", attachments: [] })
        }
        onFeedback={handleFeedback}
        onPermission={handlePermission}
        models={models}
        modelId={modelId}
        onModelChange={setModelId}
        suggestions={[
          {
            title: "Add dark mode toggle",
            description: "Inspect ThemeProvider and wire a switcher into settings.",
          },
          {
            title: "Audit glass contrast",
            description: "Check text legibility over translucent surfaces.",
          },
          {
            title: "Build a dither donut chart",
            description: "Wire Bayer 8x8 halftone slices with keyboard support.",
          },
          {
            title: "Review tool permissions",
            description: "Require inline approval before running write commands.",
          },
        ]}
      />
    </div>
  )
}
