"use client"

import * as React from "react"
import { cn } from "cn"
import { Command } from "cmdk"
import { Check, ChevronDown, Search } from "lucide-react"
import { Popover } from "radix-ui"

import {
  selectTriggerClass,
  useSelectSide,
  type SelectAlign,
  type SelectOption,
  type SelectSide,
} from "@/components/forma-ui/select"

export type SelectSearchOption = SelectOption & {
  description?: string
  keywords?: string[]
}

export type SelectSearchGroup = {
  label?: string
  options: SelectSearchOption[]
}

export type SelectSearchProps = {
  groups: SelectSearchGroup[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  side?: SelectSide
  align?: SelectAlign
  name?: string
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  "aria-busy"?: boolean
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
}

function matchesEveryWord(_: string, search: string, keywords: string[] = []) {
  const haystack = normalize(keywords.join(" "))
  return normalize(search)
    .split(/\s+/)
    .every((word) => haystack.includes(word))
    ? 1
    : 0
}

export function SelectSearch({
  groups,
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Choose an option",
  searchPlaceholder = "Search",
  emptyMessage = "No matches.",
  side = "bottom",
  align = "start",
  name,
  disabled,
  className,
  ...props
}: SelectSearchProps) {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const { triggerRef, measure, side: openSide } = useSelectSide(side, 288)
  const current = value ?? internalValue
  const selected = groups
    .flatMap((group) => group.options)
    .find((option) => option.value === current)

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        measure()
        setOpen(next)
      }}
    >
      <Popover.Trigger
        ref={triggerRef}
        type="button"
        role="combobox"
        data-slot="select-search"
        data-placeholder={selected ? undefined : ""}
        disabled={disabled}
        className={cn(selectTriggerClass, "group", className)}
        {...props}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selected?.icon}
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180"
          aria-hidden
        />
      </Popover.Trigger>
      {name && <input type="hidden" name={name} value={current} disabled={disabled} />}
      <Popover.Portal>
        <Popover.Content
          side={openSide}
          align={align}
          sideOffset={6}
          collisionPadding={12}
          aria-label={searchPlaceholder}
          className="z-50 w-(--radix-popover-trigger-width) max-w-(--radix-popover-content-available-width) min-w-72 origin-(--radix-popover-content-transform-origin) rounded-xl border bg-popover text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <Command
            loop
            label={searchPlaceholder}
            filter={matchesEveryWord}
            defaultValue={selected?.value}
            className="flex max-h-[min(22rem,var(--radix-popover-content-available-height))] flex-col"
          >
            <div className="flex h-11 shrink-0 items-center gap-2.5 border-b px-3.5">
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <Command.Input
                placeholder={searchPlaceholder}
                className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
              />
            </div>
            <Command.List className="min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1">
              <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                {emptyMessage}
              </Command.Empty>
              {groups.map((group, index) => (
                <Command.Group
                  key={group.label ?? index}
                  heading={group.label}
                  className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground"
                >
                  {group.options.map((option) => (
                    <Command.Item
                      key={option.value}
                      value={option.value}
                      keywords={[
                        option.label,
                        option.description ?? "",
                        group.label ?? "",
                        ...(option.keywords ?? []),
                      ]}
                      disabled={option.disabled}
                      onSelect={() => {
                        setInternalValue(option.value)
                        onValueChange?.(option.value)
                        setOpen(false)
                      }}
                      className="flex min-h-9 cursor-default items-center gap-3 rounded-lg px-2.5 py-1.5 text-sm select-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                    >
                      {option.icon}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{option.label}</span>
                        {option.description && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {option.description}
                          </span>
                        )}
                      </span>
                      {option.value === current && (
                        <>
                          <Check className="size-4 shrink-0" aria-hidden />
                          <span className="sr-only">Current choice</span>
                        </>
                      )}
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
