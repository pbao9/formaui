"use client"

import * as React from "react"
import { cn } from "cn"
import { X } from "lucide-react"

export type TagInputVariant = "solid" | "glass"

export type TagInputProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  value?: string[]
  defaultValue?: string[]
  onChange?: (tags: string[]) => void
  placeholder?: string
  delimiters?: string[]
  allowDuplicates?: boolean
  maxTags?: number
  disabled?: boolean
  validate?: (tag: string) => boolean
  label?: string
  variant?: TagInputVariant
}

export function TagInput({
  value,
  defaultValue = [],
  onChange,
  placeholder = "Add a tag...",
  delimiters = [",", "Enter"],
  allowDuplicates = false,
  maxTags,
  disabled = false,
  validate,
  label,
  variant = "solid",
  className,
  ...props
}: TagInputProps) {
  const isControlled = value !== undefined
  const [internalTags, setInternalTags] = React.useState<string[]>(defaultValue)
  const [draft, setDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const inputId = React.useId()

  const tags = isControlled ? value : internalTags
  const isGlass = variant === "glass"
  const atLimit = maxTags !== undefined && tags.length >= maxTags

  const commit = (next: string[]) => {
    if (!isControlled) {
      setInternalTags(next)
    }
    onChange?.(next)
  }

  const addTags = (candidates: string[]) => {
    const next = [...tags]
    for (const raw of candidates) {
      const cleaned = raw.trim()
      if (!cleaned) continue
      if (maxTags !== undefined && next.length >= maxTags) break
      if (validate && !validate(cleaned)) continue
      if (!allowDuplicates && next.some((item) => item.toLowerCase() === cleaned.toLowerCase())) {
        continue
      }
      next.push(cleaned)
    }
    if (next.length !== tags.length) {
      commit(next)
    }
  }

  const removeTag = (index: number) => {
    commit(tags.filter((_, itemIndex) => itemIndex !== index))
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (delimiters.includes(event.key)) {
      if (draft.trim()) {
        event.preventDefault()
        addTags([draft])
        setDraft("")
      } else if (event.key === ",") {
        event.preventDefault()
      }
      return
    }

    if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      event.preventDefault()
      removeTag(tags.length - 1)
    }
  }

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text")
    const parts = pasted.split(/[,\n;]+/).map((part) => part.trim()).filter(Boolean)
    if (parts.length > 1 || (parts.length === 1 && /[,\n;]/.test(pasted))) {
      event.preventDefault()
      addTags(parts)
      setDraft("")
    }
  }

  return (
    <div
      data-slot="tag-input"
      data-variant={variant}
      className={cn("w-full space-y-1.5", className)}
      {...props}
    >
      {(label || maxTags !== undefined) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <label htmlFor={inputId} className="text-sm font-medium text-foreground">
              {label}
            </label>
          ) : (
            <span />
          )}
          {maxTags !== undefined && (
            <span className="text-muted-foreground tabular-nums">
              {tags.length} / {maxTags}
            </span>
          )}
        </div>
      )}

      <div
        onClick={() => {
          if (!disabled) inputRef.current?.focus()
        }}
        className={cn(
          "flex min-h-11 w-full cursor-text flex-wrap items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm text-foreground transition-colors",
          isGlass
            ? "glass glass-soft"
            : "border border-input bg-card shadow-xs hover:border-foreground/35",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {tags.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
              isGlass
                ? "bg-foreground/10 text-foreground"
                : "bg-secondary text-secondary-foreground"
            )}
          >
            <span>{tag}</span>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Remove ${tag}`}
              onClick={(event) => {
                event.stopPropagation()
                removeTag(index)
              }}
              className="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-3" aria-hidden />
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={draft}
          disabled={disabled || atLimit}
          placeholder={tags.length === 0 ? placeholder : atLimit ? "Tag limit reached" : ""}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => {
            if (draft.trim()) {
              addTags([draft])
              setDraft("")
            }
          }}
          className="min-w-24 flex-1 rounded-sm bg-transparent px-1 py-0.5 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>
    </div>
  )
}
