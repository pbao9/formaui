"use client"

import * as React from "react"
import { cn } from "cn"
import { Popover } from "radix-ui"

export type GlassMentionOption = {
  value: string
  label?: string
  description?: string
  icon?: React.ReactNode
}

export type GlassMentionsProps = React.ComponentProps<"textarea"> & {
  triggers: Record<string, GlassMentionOption[]>
}

type Mention = {
  field: HTMLTextAreaElement
  trigger: string
  start: number
  query: string
  anchor: { getBoundingClientRect: () => DOMRect }
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
}

function measureCharacter(field: HTMLTextAreaElement, index: number) {
  const style = getComputedStyle(field)
  const mirror = document.createElement("div")
  const marker = document.createElement("span")
  for (const property of [
    "font-family",
    "font-size",
    "font-style",
    "font-weight",
    "letter-spacing",
    "word-spacing",
    "line-height",
    "tab-size",
    "text-indent",
    "text-transform",
    "direction",
    "padding",
  ]) {
    mirror.style.setProperty(property, style.getPropertyValue(property))
  }
  Object.assign(mirror.style, {
    position: "fixed",
    top: "0",
    left: "0",
    visibility: "hidden",
    boxSizing: "border-box",
    width: `${field.clientWidth}px`,
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
  })
  marker.textContent = field.value.slice(index).match(/^\S*/)?.[0] || "."
  mirror.append(field.value.slice(0, index), marker)
  document.body.append(mirror)
  const [box] = marker.getClientRects()
  const origin = mirror.getBoundingClientRect()
  const position = { x: box.left - origin.left, y: box.top - origin.top, height: box.height }
  mirror.remove()
  return position
}

function findMention(
  field: HTMLTextAreaElement,
  triggers: GlassMentionsProps["triggers"]
): Mention | null {
  if (field.selectionStart !== field.selectionEnd) return null
  const word = field.value.slice(0, field.selectionStart).match(/\S*$/)?.[0] ?? ""
  const trigger = word.charAt(0)
  if (!Object.hasOwn(triggers, trigger)) return null
  const start = field.selectionStart - word.length
  const position = measureCharacter(field, start)
  return {
    field,
    trigger,
    start,
    query: word.slice(1),
    anchor: {
      getBoundingClientRect: () => {
        const box = field.getBoundingClientRect()
        return new DOMRect(
          box.left + field.clientLeft + position.x - field.scrollLeft,
          box.top + field.clientTop + position.y - field.scrollTop,
          0,
          position.height
        )
      },
    },
  }
}

export function GlassMentions({
  triggers,
  className,
  onChange,
  onSelect,
  onBlur,
  onKeyDown,
  ...props
}: GlassMentionsProps) {
  const listId = React.useId()
  const [mention, setMention] = React.useState<Mention | null>(null)
  const [active, setActive] = React.useState(0)
  const query = normalize(mention?.query ?? "")
  const matches = (mention ? (triggers[mention.trigger] ?? []) : []).filter((option) =>
    normalize(`${option.value} ${option.label ?? ""}`).includes(query)
  )
  const open = matches.length > 0
  const activeIndex = Math.min(active, matches.length - 1)

  const update = (field: HTMLTextAreaElement) => {
    const next = findMention(field, triggers)
    if (next?.start !== mention?.start || next?.query !== mention?.query) setActive(0)
    setMention(next)
  }

  const choose = (option: GlassMentionOption) => {
    if (!mention) return
    const { field, trigger, start, query: typed } = mention
    field.focus()
    field.setSelectionRange(start, start + trigger.length + typed.length)
    document.execCommand("insertText", false, `${trigger}${option.value} `)
    setMention(null)
  }

  const move = (offset: number) => {
    const next = (activeIndex + offset + matches.length) % matches.length
    setActive(next)
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" })
  }

  return (
    <Popover.Root open={open} onOpenChange={() => setMention(null)}>
      <textarea
        {...props}
        data-slot="glass-mentions"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        onChange={(event) => {
          onChange?.(event)
          update(event.currentTarget)
        }}
        onSelect={(event) => {
          onSelect?.(event)
          update(event.currentTarget)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setMention(null)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!open || event.defaultPrevented || event.nativeEvent.isComposing) return
          const action = {
            ArrowDown: () => move(1),
            ArrowUp: () => move(-1),
            Enter: () => choose(matches[activeIndex]),
            Tab: () => choose(matches[activeIndex]),
          }[event.key]
          if (!action || event.shiftKey) return
          event.preventDefault()
          action()
        }}
        className={cn(
          "glass glass-soft block field-sizing-content max-h-80 min-h-24 w-full resize-y rounded-xl px-3.5 py-2.5 text-base leading-6 text-foreground placeholder:text-foreground/75 focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm sm:leading-6",
          className
        )}
      />
      {mention && <Popover.Anchor virtualRef={{ current: mention.anchor }} />}
      <span aria-live="polite" className="sr-only">
        {open && `${matches.length} ${matches.length === 1 ? "suggestion" : "suggestions"}`}
      </span>
      <Popover.Portal>
        <Popover.Content
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (event.target === mention?.field) event.preventDefault()
          }}
          onMouseDown={(event) => event.preventDefault()}
          className="glass glass-strong z-50 max-h-[min(15rem,var(--radix-popover-content-available-height))] w-64 max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) overflow-y-auto overscroll-contain rounded-2xl p-1 text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          {matches.map((option, index) => (
            <div
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              data-highlighted={index === activeIndex ? "" : undefined}
              onPointerMove={() => setActive(index)}
              onClick={() => choose(option)}
              className="glass-hover flex min-h-9 cursor-default items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm select-none [&>svg]:size-4 [&>svg]:shrink-0"
            >
              {option.icon}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{option.label ?? option.value}</span>
                {option.description && (
                  <span className="block truncate text-xs text-foreground/75">
                    {option.description}
                  </span>
                )}
              </span>
            </div>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
