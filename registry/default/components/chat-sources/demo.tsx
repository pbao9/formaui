"use client"

import * as React from "react"

import {
  ChatInlineCitation,
  ChatSources,
  type ChatSourceItem,
  type ChatSourcesVariant,
} from "./chat-sources"

const sources: ChatSourceItem[] = [
  {
    id: "1",
    title: "shadcn/ui AI Elements — Chat",
    url: "https://ui.shadcn.com/docs/ai-elements/base/chat",
    excerpt: "Scroll-anchored thread primitives for streaming assistant turns.",
  },
  {
    id: "2",
    title: "Knowns UI — Screen Chat",
    url: "https://knowns-ui.com/docs/screen-chat",
    excerpt: "Grouped conversations, ⌘K search, inline approvals, and side-panel inspection.",
  },
]

export default function ChatSourcesDemo() {
  const [variant, setVariant] = React.useState<ChatSourcesVariant>("solid")

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Non-glass" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`space-y-3 rounded-3xl p-5 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <p className="text-sm leading-7 text-foreground">
          Combine scroll-anchored message threads
          <ChatInlineCitation index={1} source={sources[0]} variant={variant} />
          with inline approvals and source inspection
          <ChatInlineCitation index={2} source={sources[1]} variant={variant} />
          in either solid or glass layouts.
        </p>
        <ChatSources variant={variant} sources={sources} defaultOpen />
      </div>
    </div>
  )
}
