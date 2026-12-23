"use client"

import * as React from "react"
import { cn } from "cn"
import { Popover } from "radix-ui"

export type GlassAutocompleteOption = {
  value: string
  description?: string
  icon?: React.ReactNode
}

export type GlassAutocompleteProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "prefix" | "type"
> & {
  options: GlassAutocompleteOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onOptionSelect?: (option: GlassAutocompleteOption) => void
  filter?: boolean
  prefix?: React.ReactNode
  type?: "text" | "search" | "email" | "url" | "tel"
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
}

export function GlassAutocomplete({
  options,
  value,
  defaultValue = "",
  onValueChange,
  onOptionSelect,
  filter = true,
  prefix,
  type = "text",
  disabled,
  className,
  onBlur,
  onClick,
  onKeyDown,
  ...props
}: GlassAutocompleteProps) {
  const listId = React.useId()
  const anchor = React.useRef<HTMLDivElement>(null)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [requested, setRequested] = React.useState(false)
  const [active, setActive] = React.useState(-1)
  const current = value ?? internalValue
  const words = normalize(current).split(/\s+/)
  const matches = filter
    ? options.filter((option) => {
        const text = normalize(`${option.value} ${option.description ?? ""}`)
        return words.every((word) => text.includes(word))
      })
    : options
  const open = requested && !disabled && matches.length > 0
  const activeOption = open ? matches[active] : undefined

  const setOpen = (next: boolean) => {
    setRequested(next)
    setActive(-1)
  }

  const change = (next: string) => {
    setInternalValue(next)
    onValueChange?.(next)
  }

  const choose = (option: GlassAutocompleteOption) => {
    change(option.value)
    onOptionSelect?.(option)
    setOpen(false)
  }

  const move = (offset: number) => {
    const stops = matches.length + 1
    const next = ((Math.min(active, matches.length - 1) + 1 + offset + stops) % stops) - 1
    setActive(next)
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" })
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Anchor
        ref={anchor}
        data-slot="glass-autocomplete"
        className={cn(
          "glass glass-soft flex h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-foreground has-[input:focus-visible]:outline-1 has-[input:focus-visible]:-outline-offset-1 has-[input:focus-visible]:outline-ring [&>svg]:size-4 [&>svg]:shrink-0",
          disabled && "opacity-50",
          className
        )}
      >
        {prefix}
        <input
          {...props}
          type={type}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={activeOption ? `${listId}-${active}` : undefined}
          disabled={disabled}
          value={current}
          onChange={(event) => {
            change(event.target.value)
            setOpen(true)
          }}
          onClick={(event) => {
            onClick?.(event)
            if (!open) setOpen(true)
          }}
          onBlur={(event) => {
            onBlur?.(event)
            setOpen(false)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented || event.nativeEvent.isComposing) return
            const direction = { ArrowDown: 1, ArrowUp: -1 }[event.key]
            if (direction) {
              event.preventDefault()
              if (open) move(direction)
              else setOpen(true)
            }
            if (event.key === "Enter") {
              if (activeOption) {
                event.preventDefault()
                choose(activeOption)
              } else setOpen(false)
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-foreground/75 disabled:cursor-not-allowed sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
      </Popover.Anchor>
      <span aria-live="polite" className="sr-only">
        {open && `${matches.length} ${matches.length === 1 ? "suggestion" : "suggestions"}`}
      </span>
      <Popover.Portal>
        <Popover.Content
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (anchor.current?.contains(event.target as Node)) event.preventDefault()
          }}
          onMouseDown={(event) => event.preventDefault()}
          className="glass glass-strong z-50 max-h-[min(18rem,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) origin-(--radix-popover-content-transform-origin) overflow-y-auto overscroll-contain rounded-2xl p-1 text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          {matches.map((option, index) => (
            <div
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              data-highlighted={index === active ? "" : undefined}
              onPointerMove={() => setActive(index)}
              onClick={() => choose(option)}
              className="glass-hover flex min-h-9 cursor-default items-center gap-2.5 rounded-xl px-3 py-1.5 text-sm select-none [&>svg]:size-4 [&>svg]:shrink-0"
            >
              {option.icon}
              <span className="min-w-0 flex-1 truncate">{option.value}</span>
              {option.description && (
                <span className="max-w-1/2 shrink-0 truncate text-xs text-foreground/75">
                  {option.description}
                </span>
              )}
            </div>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
