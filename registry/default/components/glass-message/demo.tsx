"use client"

import * as React from "react"

import {
  GlassBubble,
  GlassMessage,
  GlassMessageActions,
  GlassMessageContent,
  GlassMessageHeader,
  GlassMessageScroller,
  GlassMessageScrollerButton,
  GlassMessageScrollerContent,
  GlassMessageScrollerItem,
  GlassMessageScrollerProvider,
  GlassMessageScrollerViewport,
} from "./glass-message"

const sampleMessages = [
  {
    id: "m1",
    role: "user" as const,
    text: "Add a dark mode toggle to the settings page.",
  },
  {
    id: "m2",
    role: "assistant" as const,
    text: "next-themes is already wired into the root layout, so I added a ModeToggle control in the appearance section with system, light, and dark options.",
  },
  {
    id: "m3",
    role: "user" as const,
    text: "Does it respect prefers-reduced-transparency on glass panels?",
  },
  {
    id: "m4",
    role: "assistant" as const,
    text: "Yes. Every surface using the glass utility falls back to --glass-solid and disables backdrop-filter automatically when reduced transparency is requested.",
  },
]

export default function GlassMessageDemo() {
  const [messages, setMessages] = React.useState(sampleMessages)

  return (
    <div className="h-[360px] w-full max-w-2xl">
      <GlassMessageScrollerProvider autoScroll>
        <GlassMessageScroller className="h-full rounded-3xl">
          <GlassMessageScrollerViewport>
            <GlassMessageScrollerContent>
              {messages.map((item) => (
                <GlassMessageScrollerItem
                  key={item.id}
                  messageId={item.id}
                  scrollAnchor={item.role === "user"}
                >
                  <GlassMessage align={item.role === "user" ? "end" : "start"}>
                    <GlassMessageHeader>
                      {item.role === "user" ? "You" : "Forma Assistant"}
                    </GlassMessageHeader>
                    <GlassMessageContent className={item.role === "user" ? "items-end" : "items-start"}>
                      <GlassBubble
                        align={item.role === "user" ? "end" : "start"}
                        variant={item.role === "user" ? "prominent" : "glass"}
                      >
                        {item.text}
                      </GlassBubble>
                      {item.role === "assistant" && (
                        <GlassMessageActions
                          copyText={item.text}
                          onRegenerate={() =>
                            setMessages((prev) => [
                              ...prev,
                              {
                                id: `m-${Date.now()}`,
                                role: "assistant",
                                text: "Regenerated: All glass tokens adapt automatically to .dark and prefers-reduced-transparency.",
                              },
                            ])
                          }
                        />
                      )}
                    </GlassMessageContent>
                  </GlassMessage>
                </GlassMessageScrollerItem>
              ))}
            </GlassMessageScrollerContent>
          </GlassMessageScrollerViewport>
          <GlassMessageScrollerButton />
        </GlassMessageScroller>
      </GlassMessageScrollerProvider>
    </div>
  )
}
