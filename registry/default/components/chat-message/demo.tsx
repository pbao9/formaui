"use client"

import * as React from "react"

import {
  ChatMessage,
  ChatMessageActions,
  ChatMessageBubble,
  ChatMessageHeader,
  ChatScroller,
  ChatScrollerButton,
  ChatScrollerContent,
  ChatScrollerItem,
  ChatScrollerProvider,
  ChatScrollerViewport,
  type ChatSurfaceVariant,
} from "./chat-message"

export default function ChatMessageDemo() {
  const [variant, setVariant] = React.useState<ChatSurfaceVariant>("solid")
  const [feedback, setFeedback] = React.useState<"up" | "down" | null>(null)

  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium capitalize transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Non-glass" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`h-[320px] overflow-hidden rounded-3xl ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : "border bg-background"
        }`}
      >
        <ChatScrollerProvider autoScroll>
          <ChatScroller className="h-full">
            <ChatScrollerViewport>
              <ChatScrollerContent>
                <ChatScrollerItem messageId="1" scrollAnchor>
                  <ChatMessage align="end">
                    <ChatMessageHeader>You</ChatMessageHeader>
                    <ChatMessageBubble align="end" variant={variant}>
                      Can I use these chat components in both solid and frosted glass layouts?
                    </ChatMessageBubble>
                  </ChatMessage>
                </ChatScrollerItem>
                <ChatScrollerItem messageId="2">
                  <ChatMessage align="start">
                    <ChatMessageHeader>Assistant</ChatMessageHeader>
                    <ChatMessageBubble align="start" variant={variant}>
                      Yes. Pass variant=&quot;solid&quot; for crisp opaque cards or variant=&quot;glass&quot; for frosted surfaces powered by glass.css.
                    </ChatMessageBubble>
                    <ChatMessageActions
                      variant={variant}
                      copyText="Yes. Pass variant='solid' for crisp opaque cards or variant='glass' for frosted surfaces powered by glass.css."
                      feedback={feedback}
                      onFeedback={(v) => setFeedback((cur) => (cur === v ? null : v))}
                      onRegenerate={() => setFeedback(null)}
                    />
                  </ChatMessage>
                </ChatScrollerItem>
              </ChatScrollerContent>
            </ChatScrollerViewport>
            <ChatScrollerButton variant={variant} />
          </ChatScroller>
        </ChatScrollerProvider>
      </div>
    </div>
  )
}
