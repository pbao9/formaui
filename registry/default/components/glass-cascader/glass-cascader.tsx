"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, ChevronDown, ChevronRight } from "lucide-react"
import { Popover } from "radix-ui"

export type GlassCascaderOption = {
  value: string
  label: string
  disabled?: boolean
  children?: GlassCascaderOption[]
}

export type GlassCascaderProps = {
  options: GlassCascaderOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], path: GlassCascaderOption[]) => void
  placeholder?: string
  separator?: string
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

function findPath(options: GlassCascaderOption[], values: string[]) {
  const path: GlassCascaderOption[] = []
  let level: GlassCascaderOption[] | undefined = options
  for (const value of values) {
    const match: GlassCascaderOption | undefined = level?.find((option) => option.value === value)
    if (!match) break
    path.push(match)
    level = match.children
  }
  return path
}

function moveFocus(event: React.KeyboardEvent<HTMLElement>) {
  const column = event.currentTarget
  const buttonsIn = (element: Element | null) => [
    ...(element?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []),
  ]
  const buttons = buttonsIn(column)
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  const previous = buttonsIn(column.previousElementSibling)
  const targets: Record<string, () => HTMLButtonElement | undefined> = {
    ArrowDown: () => buttons[(index + 1) % buttons.length],
    ArrowUp: () => buttons[(index - 1 + buttons.length) % buttons.length],
    Home: () => buttons[0],
    End: () => buttons.at(-1),
    ArrowLeft: () => previous.find((button) => button.ariaExpanded === "true"),
  }
  const target = targets[event.key]?.()
  if (!target) return
  event.preventDefault()
  target.focus()
}

export function GlassCascader({
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "Choose an option",
  separator = " / ",
  disabled,
  className,
  ...props
}: GlassCascaderProps) {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [browsed, setBrowsed] = React.useState<string[]>([])
  const panel = React.useRef<HTMLDivElement>(null)
  const current = value ?? internalValue
  const text = findPath(options, current)
    .map((option) => option.label)
    .join(separator)
  const columns = [
    options,
    ...findPath(options, browsed).flatMap((option) => (option.children ? [option.children] : [])),
  ]

  const choose = (option: GlassCascaderOption, depth: number, focusNext: boolean) => {
    const next = [...browsed.slice(0, depth), option.value]
    setBrowsed(next)
    if (option.children) {
      requestAnimationFrame(() => {
        const column = panel.current?.children[depth + 1]
        column?.scrollIntoView({ block: "nearest", inline: "nearest" })
        if (focusNext) column?.querySelector<HTMLElement>("button:not(:disabled)")?.focus()
      })
      return
    }
    setInternalValue(next)
    onValueChange?.(next, findPath(options, next))
    setOpen(false)
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setBrowsed(current)
        setOpen(next)
      }}
    >
      <Popover.Trigger
        data-slot="glass-cascader"
        role="combobox"
        disabled={disabled}
        className={cn(
          "glass glass-soft flex h-11 w-full items-center justify-between gap-2 rounded-xl px-3.5 text-sm text-foreground disabled:opacity-50",
          className
        )}
        {...props}
      >
        <span className={cn("truncate", !text && "text-foreground/75")}>{text || placeholder}</span>
        <ChevronDown className="size-4 shrink-0" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          ref={panel}
          align="start"
          sideOffset={8}
          collisionPadding={12}
          aria-label={placeholder}
          className="glass glass-strong z-50 flex max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) divide-x divide-foreground/15 overflow-x-auto rounded-2xl text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          {columns.map((column, depth) => (
            <ul
              key={browsed.slice(0, depth).join("/")}
              onKeyDown={moveFocus}
              className="max-h-64 w-40 shrink-0 overflow-y-auto p-1"
            >
              {column.map((option) => {
                const expanded = browsed[depth] === option.value
                const chosen = !option.children && expanded && current[depth] === option.value
                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      disabled={option.disabled}
                      aria-expanded={option.children ? expanded : undefined}
                      aria-current={chosen || undefined}
                      onClick={(event) => choose(option, depth, event.detail === 0)}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowRight" && option.children) {
                          event.preventDefault()
                          choose(option, depth, true)
                        }
                      }}
                      className={cn(
                        "glass-hover flex min-h-9 w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-sm disabled:opacity-45",
                        expanded && "bg-foreground/10 font-medium"
                      )}
                    >
                      {option.label}
                      {option.children && <ChevronRight className="size-4 shrink-0" aria-hidden />}
                      {chosen && <Check className="size-4 shrink-0" aria-hidden />}
                    </button>
                  </li>
                )
              })}
            </ul>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
