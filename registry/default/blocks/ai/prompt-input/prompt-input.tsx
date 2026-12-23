"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowUp, ChevronDown, Square } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/forma-ui/dropdown-menu"

export type AiModel = {
  id: string
  name: string
  description?: string
}

export type PromptInputProps = Omit<React.ComponentProps<"form">, "children" | "onSubmit"> & {
  onSend: (text: string) => void
  onStop?: () => void
  running?: boolean
  placeholder?: string
  models?: AiModel[]
  modelId?: string
  onModelChange?: (id: string) => void
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function PromptInput({
  onSend,
  onStop,
  running = false,
  placeholder = "Ask a question",
  models = [],
  modelId,
  onModelChange,
  className,
  ...props
}: PromptInputProps) {
  const [draft, setDraft] = React.useState("")
  const model = models.find(({ id }) => id === modelId) ?? models[0]

  const send = () => {
    if (running || !draft.trim()) return
    onSend(draft.trim())
    setDraft("")
  }

  return (
    <form
      data-slot="prompt-input"
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      className={cn(
        "rounded-3xl border border-input bg-card p-2 text-card-foreground transition-colors focus-within:border-ring hover:border-foreground/35 focus-within:hover:border-ring",
        className
      )}
      {...props}
    >
      <textarea
        value={draft}
        rows={1}
        aria-label={placeholder}
        placeholder={placeholder}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
          event.preventDefault()
          send()
        }}
        className="field-sizing-content block max-h-48 min-h-11 w-full resize-none bg-transparent px-3 py-2.5 text-base leading-6 outline-none placeholder:text-muted-foreground sm:text-[0.9375rem]"
      />
      <div className="flex items-center justify-between gap-2">
        {model ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Model: ${model.name}`}
              className={cn(
                "flex h-10 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground",
                focusClass
              )}
            >
              {model.name}
              <ChevronDown className="size-4" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-72">
              {models.map((entry) => (
                <DropdownMenuCheckboxItem
                  key={entry.id}
                  checked={entry.id === model.id}
                  onCheckedChange={() => onModelChange?.(entry.id)}
                >
                  <span>
                    <span className="block font-medium">{entry.name}</span>
                    {entry.description && (
                      <span className="block text-muted-foreground">{entry.description}</span>
                    )}
                  </span>
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <span />
        )}
        {running && onStop ? (
          <button
            key="stop"
            type="button"
            aria-label="Stop"
            onClick={onStop}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-full bg-foreground text-background hover:bg-foreground/85",
              focusClass
            )}
          >
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            key="send"
            type="submit"
            aria-label="Send"
            disabled={running || !draft.trim()}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-opacity hover:bg-primary/90 disabled:cursor-default disabled:opacity-45",
              focusClass
            )}
          >
            <ArrowUp className="size-5" />
          </button>
        )}
      </div>
    </form>
  )
}
