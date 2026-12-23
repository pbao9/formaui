"use client"

import * as React from "react"

import { GlassAiChat, type GlassAiMessage } from "./glass-ai-chat"
import type { GlassPromptModel } from "@/components/forma-ui/glass-prompt-input"

const models: GlassPromptModel[] = [
  { id: "forma-pro", name: "Forma Reasoner", badge: "Pro", description: "Multi-step code & UI reasoning" },
  { id: "forma-swift", name: "Forma Swift", badge: "Fast", description: "Instant answers and copy edits" },
]

const initialMessages: GlassAiMessage[] = [
  {
    id: "turn-1",
    role: "user",
    content: "Add a dark mode toggle to the settings page.",
  },
  {
    id: "turn-2",
    role: "assistant",
    reasoning: {
      durationSeconds: 3,
      content: "Checked the root layout for an existing theme provider before adding the settings control.",
      steps: [
        { id: "r1", label: "Scan app/ for ThemeProvider", detail: "app/layout.tsx", status: "done" },
        { id: "r2", label: "Add ModeToggle using next-themes", status: "done" },
      ],
    },
    toolCalls: [
      {
        id: "tc-1",
        name: "runCommand",
        status: "done",
        durationMs: 118,
        input: `{ "command": "rg -l ThemeProvider app" }`,
        output: `app/layout.tsx`,
      },
    ],
    content:
      "next-themes is already configured in app/layout.tsx, so I added a ModeToggle control to the settings header with light, dark, and system presets.",
    sources: [
      {
        id: "s1",
        title: "shadcn/ui AI Elements — Chat",
        url: "https://ui.shadcn.com/docs/ai-elements/base/chat",
        excerpt: "Message Scroller anchors each user turn while the reply streams in underneath.",
      },
      {
        id: "s2",
        title: "Forma UI Glass Surface Utilities",
        url: "https://github.com/pbao9/formaui",
        excerpt: "Translucent panels with automatic reduced-transparency fallback.",
      },
    ],
  },
]

export default function GlassAiChatDemo() {
  const [messages, setMessages] = React.useState<GlassAiMessage[]>(initialMessages)
  const [modelId, setModelId] = React.useState("forma-pro")
  const [running, setRunning] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  const stop = React.useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setRunning(false)
  }, [])

  const send = (text: string) => {
    const userId = `u-${Date.now()}`
    const assistantId = `a-${Date.now() + 1}`
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", content: text },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        reasoning: {
          streaming: true,
          content: `Inspecting relevant registry files for "${text}"...`,
        },
        toolCalls: [
          {
            id: `tool-${Date.now()}`,
            name: "searchRegistry",
            status: "running",
            input: `{ "query": ${JSON.stringify(text)} }`,
          },
        ],
      },
    ])
    setRunning(true)

    timerRef.current = window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((item) =>
          item.id === assistantId
            ? {
                ...item,
                reasoning: {
                  streaming: false,
                  durationSeconds: 2,
                  content: `Verified tokens and component exports for "${text}".`,
                },
                toolCalls: item.toolCalls?.map((tc) => ({
                  ...tc,
                  status: "done",
                  durationMs: 164,
                  output: "Matched 5 Glass AI Elements and 10 chart components.",
                })),
                content:
                  "Done. Every surface uses the shared glass utility so blur depth, highlights, and dark-mode contrast stay consistent across the thread.",
              }
            : item
        )
      )
      setRunning(false)
    }, 1400)
  }

  return (
    <GlassAiChat
      messages={messages}
      onSend={send}
      onStop={stop}
      onReset={() => {
        stop()
        setMessages([])
      }}
      onRegenerate={() => send("Regenerate the previous answer with shorter steps.")}
      running={running}
      models={models}
      modelId={modelId}
      onModelChange={setModelId}
      suggestions={[
        "Add a dark mode toggle to settings",
        "Inspect glass contrast in dark mode",
        "Show Dither Donut Chart usage",
      ]}
    />
  )
}
