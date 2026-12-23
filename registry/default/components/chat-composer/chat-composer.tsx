"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowUp, Check, ChevronDown, Paperclip, Sparkles, Square, X } from "lucide-react"
import { Popover } from "radix-ui"

export type ChatComposerVariant = "solid" | "glass"

export type ChatComposerModel = {
  id: string
  name: string
  badge?: string
  description?: string
}

export type ChatComposerAttachment = {
  id: string
  label: string
}

export type ChatComposerProps = Omit<React.ComponentProps<"form">, "children" | "onSubmit"> & {
  variant?: ChatComposerVariant
  value?: string
  onValueChange?: (value: string) => void
  onSend: (text: string) => void
  onStop?: () => void
  busy?: boolean
  placeholder?: string
  models?: ChatComposerModel[]
  modelId?: string
  onModelChange?: (id: string) => void
  attachments?: ChatComposerAttachment[]
  onRemoveAttachment?: (id: string) => void
  onAddAttachment?: () => void
  suggestions?: string[]
  disabled?: boolean
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function ChatComposer({
  variant = "solid",
  value,
  onValueChange,
  onSend,
  onStop,
  busy = false,
  placeholder = "Ask the agent anything...",
  models = [],
  modelId,
  onModelChange,
  attachments = [],
  onRemoveAttachment,
  onAddAttachment,
  suggestions = [],
  disabled = false,
  className,
  ...props
}: ChatComposerProps) {
  const [internal, setInternal] = React.useState("")
  const [modelOpen, setModelOpen] = React.useState(false)
  const draft = value !== undefined ? value : internal
  const setDraft = (next: string) => {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  const isGlass = variant === "glass"
  const activeModel = models.find((m) => m.id === modelId) ?? models[0]
  const canSend = !disabled && !busy && draft.trim().length > 0
  const hoverCls = isGlass ? "glass-hover" : "hover:bg-muted"

  const submit = () => {
    if (!canSend) return
    const text = draft.trim()
    setDraft("")
    onSend(text)
  }

  return (
    <div className={cn("w-full space-y-2.5", className)}>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="list" aria-label="Suggestions">
          {suggestions.map((item) => (
            <button
              key={item}
              type="button"
              disabled={busy || disabled}
              onClick={() => onSend(item)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-default disabled:opacity-45",
                isGlass
                  ? "glass glass-soft glass-hover text-foreground"
                  : "border bg-card text-foreground hover:bg-muted",
                focusClass
              )}
            >
              <Sparkles className="size-3 text-muted-foreground" aria-hidden />
              <span>{item}</span>
            </button>
          ))}
        </div>
      )}

      <form
        data-slot="chat-composer"
        data-variant={variant}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className={cn(
          "rounded-3xl p-2 text-foreground transition-colors",
          isGlass
            ? "glass glass-strong"
            : "border border-input bg-card focus-within:border-ring"
        )}
        {...props}
      >
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-2 pt-1 pb-2">
            {attachments.map((file) => (
              <span
                key={file.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground/8 px-2.5 py-1 text-xs font-medium"
              >
                <Paperclip className="size-3 opacity-70" aria-hidden />
                <span className="max-w-44 truncate">{file.label}</span>
                {onRemoveAttachment && (
                  <button
                    type="button"
                    aria-label={`Remove ${file.label}`}
                    onClick={() => onRemoveAttachment(file.id)}
                    className={cn(
                      "grid size-4 cursor-pointer place-items-center rounded-full hover:bg-foreground/12",
                      focusClass
                    )}
                  >
                    <X className="size-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        <textarea
          value={draft}
          rows={1}
          disabled={disabled}
          aria-label={placeholder}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            submit()
          }}
          className="field-sizing-content block max-h-44 min-h-11 w-full resize-none bg-transparent px-3 py-2.5 text-sm leading-6 placeholder:text-muted-foreground focus:outline-none sm:text-[0.9375rem]"
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1">
            {onAddAttachment && (
              <button
                type="button"
                aria-label="Add context"
                title="Add context"
                disabled={disabled}
                onClick={onAddAttachment}
                className={cn(
                  "grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40",
                  hoverCls,
                  focusClass
                )}
              >
                <Paperclip className="size-4" />
              </button>
            )}

            {activeModel && (
              <Popover.Root open={modelOpen} onOpenChange={setModelOpen}>
                <Popover.Trigger
                  aria-label={`Model: ${activeModel.name}`}
                  className={cn(
                    "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
                    hoverCls,
                    focusClass
                  )}
                >
                  <span>{activeModel.name}</span>
                  {activeModel.badge && (
                    <span className="rounded-full bg-foreground/10 px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                      {activeModel.badge}
                    </span>
                  )}
                  <ChevronDown className="size-3.5 opacity-70" aria-hidden />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Content
                    side="top"
                    align="start"
                    sideOffset={10}
                    className={cn(
                      "z-50 w-68 rounded-2xl p-1.5 text-foreground",
                      isGlass
                        ? "glass glass-strong"
                        : "border bg-popover text-popover-foreground shadow-lg"
                    )}
                  >
                    <div role="listbox" aria-label="Models" className="space-y-0.5">
                      {models.map((entry) => {
                        const selected = entry.id === activeModel.id
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              onModelChange?.(entry.id)
                              setModelOpen(false)
                            }}
                            className={cn(
                              "flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                              hoverCls,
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
                                <span className="mt-0.5 block text-muted-foreground">
                                  {entry.description}
                                </span>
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
              disabled={!canSend}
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
  )
}
