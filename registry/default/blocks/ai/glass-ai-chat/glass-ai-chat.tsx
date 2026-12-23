"use client"

import * as React from "react"
import { cn } from "cn"
import { RotateCcw, Sparkles } from "lucide-react"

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
} from "@/components/forma-ui/glass-message"
import {
  GlassPromptInput,
  type GlassPromptAttachment,
  type GlassPromptModel,
} from "@/components/forma-ui/glass-prompt-input"
import { GlassReasoning, type GlassReasoningStep } from "@/components/forma-ui/glass-reasoning"
import { GlassSources, type GlassSourceItem } from "@/components/forma-ui/glass-sources"
import { GlassToolCall, type GlassToolCallStatus } from "@/components/forma-ui/glass-tool-call"

export type GlassAiToolCall = {
  id: string
  name: string
  status: GlassToolCallStatus
  input?: string
  output?: string
  durationMs?: number
}

export type GlassAiMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  reasoning?: {
    content?: string
    steps?: GlassReasoningStep[]
    durationSeconds?: number
    streaming?: boolean
  }
  toolCalls?: GlassAiToolCall[]
  sources?: GlassSourceItem[]
}

export type GlassAiChatProps = Omit<React.ComponentProps<"div">, "children"> & {
  title?: string
  subtitle?: string
  messages: GlassAiMessage[]
  onSend: (text: string) => void
  onStop?: () => void
  onReset?: () => void
  onRegenerate?: () => void
  onApproveTool?: (messageId: string, toolId: string) => void
  onDenyTool?: (messageId: string, toolId: string) => void
  running?: boolean
  models?: GlassPromptModel[]
  modelId?: string
  onModelChange?: (id: string) => void
  attachments?: GlassPromptAttachment[]
  onRemoveAttachment?: (id: string) => void
  onAddAttachment?: () => void
  suggestions?: string[]
  emptyTitle?: string
  emptyDescription?: string
  placeholder?: string
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function GlassAiChat({
  title = "New Thread",
  subtitle = "Ask the agent to inspect, design, or refactor your code.",
  messages,
  onSend,
  onStop,
  onReset,
  onRegenerate,
  onApproveTool,
  onDenyTool,
  running = false,
  models,
  modelId,
  onModelChange,
  attachments,
  onRemoveAttachment,
  onAddAttachment,
  suggestions = [],
  emptyTitle = "What should we build?",
  emptyDescription = "The agent can inspect your codebase, run tools, cite sources, and stream answers.",
  placeholder = "Ask the agent...",
  className,
  ...props
}: GlassAiChatProps) {
  return (
    <div
      data-slot="glass-ai-chat"
      className={cn(
        "relative flex h-[min(760px,100dvh)] w-full flex-col overflow-hidden rounded-3xl text-foreground",
        className
      )}
      {...props}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
      >
        <div className="absolute -top-24 -left-20 size-80 rounded-full bg-sky-400/30 blur-3xl dark:bg-sky-500/20" />
        <div className="absolute right-0 bottom-0 size-96 rounded-full bg-fuchsia-400/25 blur-3xl dark:bg-violet-500/20" />
      </div>

      <header className="glass glass-soft z-10 mx-3 mt-3 flex shrink-0 items-center justify-between gap-3 rounded-2xl px-4 py-2.5 sm:mx-5 sm:mt-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-xl bg-foreground/10 text-foreground"
          >
            <Sparkles className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold">{title}</h2>
            <p className="truncate text-xs text-foreground/65">{subtitle}</p>
          </div>
        </div>
        {onReset && (
          <button
            type="button"
            aria-label="Reset conversation"
            title="Reset conversation"
            onClick={onReset}
            className={cn(
              "glass-hover grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-foreground/70 hover:text-foreground",
              focusClass
            )}
          >
            <RotateCcw className="size-4" />
          </button>
        )}
      </header>

      <GlassMessageScrollerProvider autoScroll>
        <GlassMessageScroller>
          {messages.length > 0 ? (
            <GlassMessageScrollerViewport>
              <GlassMessageScrollerContent>
                {messages.map((message, index) => {
                  const isLast = index === messages.length - 1
                  return (
                    <GlassMessageScrollerItem
                      key={message.id}
                      messageId={message.id}
                      scrollAnchor={message.role === "user"}
                    >
                      <GlassMessage align={message.role === "user" ? "end" : "start"}>
                        <GlassMessageHeader>
                          {message.role === "user" ? "You" : "Agent"}
                        </GlassMessageHeader>
                        <GlassMessageContent
                          className={message.role === "user" ? "items-end" : "items-start"}
                        >
                          {message.reasoning && (
                            <GlassReasoning
                              content={message.reasoning.content}
                              steps={message.reasoning.steps}
                              durationSeconds={message.reasoning.durationSeconds}
                              streaming={message.reasoning.streaming}
                            />
                          )}
                          {message.toolCalls?.map((tool) => (
                            <GlassToolCall
                              key={tool.id}
                              name={tool.name}
                              status={tool.status}
                              input={tool.input}
                              output={tool.output}
                              durationMs={tool.durationMs}
                              onApprove={
                                onApproveTool ? () => onApproveTool(message.id, tool.id) : undefined
                              }
                              onDeny={onDenyTool ? () => onDenyTool(message.id, tool.id) : undefined}
                            />
                          ))}
                          {message.content && (
                            <GlassBubble
                              align={message.role === "user" ? "end" : "start"}
                              variant={message.role === "user" ? "prominent" : "glass"}
                            >
                              {message.content}
                            </GlassBubble>
                          )}
                          {message.sources && message.sources.length > 0 && (
                            <GlassSources sources={message.sources} />
                          )}
                          {message.role === "assistant" &&
                            message.content &&
                            !(running && isLast) && (
                              <GlassMessageActions
                                copyText={message.content}
                                onRegenerate={isLast ? onRegenerate : undefined}
                              />
                            )}
                        </GlassMessageContent>
                      </GlassMessage>
                    </GlassMessageScrollerItem>
                  )
                })}
              </GlassMessageScrollerContent>
            </GlassMessageScrollerViewport>
          ) : (
            <div className="m-auto flex w-full max-w-xl flex-col items-center px-6 py-10 text-center">
              <div className="glass glass-strong grid size-12 place-items-center rounded-2xl text-foreground">
                <Sparkles className="size-5" aria-hidden />
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight text-balance">
                {emptyTitle}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-foreground/70">{emptyDescription}</p>
            </div>
          )}
          <GlassMessageScrollerButton />
        </GlassMessageScroller>
      </GlassMessageScrollerProvider>

      <div className="mx-auto w-full max-w-3xl shrink-0 px-3 pb-3 sm:px-5 sm:pb-5">
        <GlassPromptInput
          onSend={onSend}
          onStop={onStop}
          running={running}
          models={models}
          modelId={modelId}
          onModelChange={onModelChange}
          attachments={attachments}
          onRemoveAttachment={onRemoveAttachment}
          onAddAttachment={onAddAttachment}
          suggestions={messages.length === 0 ? suggestions : []}
          placeholder={placeholder}
        />
      </div>
    </div>
  )
}
