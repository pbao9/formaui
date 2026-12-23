"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

import { Checkbox } from "@/components/forma-ui/checkbox"

export type GlassTransferItem = {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export type GlassTransferProps = {
  items: GlassTransferItem[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  titles?: [string, string]
  searchable?: boolean
  emptyMessage?: string
  className?: string
}

function TransferList({
  title,
  items,
  checked,
  onCheck,
  searchable,
  emptyMessage,
}: {
  title: string
  items: GlassTransferItem[]
  checked: string[]
  onCheck: (ids: string[], on: boolean) => void
  searchable: boolean
  emptyMessage: string
}) {
  const [query, setQuery] = React.useState("")
  const visible = items.filter((item) =>
    `${item.label} ${item.description ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())
  )
  const enabled = visible.filter((item) => !item.disabled).map((item) => item.id)
  const checkedCount = enabled.filter((id) => checked.includes(id)).length

  return (
    <section
      aria-label={title}
      className="glass flex h-72 min-w-0 flex-none flex-col @md:flex-1 overflow-hidden rounded-2xl"
    >
      <label className="flex h-12 shrink-0 cursor-pointer items-center gap-3 border-b border-foreground/12 px-4 text-sm font-medium">
        <Checkbox
          size="sm"
          className="after:hidden"
          disabled={!enabled.length}
          checked={
            enabled.length > 0 && checkedCount === enabled.length
              ? true
              : checkedCount > 0 && "indeterminate"
          }
          onCheckedChange={(on) => onCheck(enabled, on === true)}
        />
        {title}
        <span className="ml-auto font-normal text-foreground/75 tabular-nums">
          {checkedCount > 0 && `${checkedCount}/`}
          {items.length}
        </span>
      </label>
      {searchable && (
        <div className="flex h-10 shrink-0 items-center gap-2 border-b border-foreground/12 px-4">
          <Search className="size-4" aria-hidden />
          <input
            type="search"
            aria-label={`Search ${title}`}
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-foreground/70 sm:text-sm"
          />
        </div>
      )}
      <ul className="min-h-0 flex-1 overflow-y-auto p-1">
        {visible.map((item) => (
          <li key={item.id}>
            <label
              className={cn(
                "flex min-h-9 items-center gap-3 rounded-xl px-3 py-1.5 text-sm",
                item.disabled ? "opacity-50" : "glass-hover cursor-pointer"
              )}
            >
              <Checkbox
                size="sm"
                className="after:hidden"
                disabled={item.disabled}
                checked={checked.includes(item.id)}
                onCheckedChange={(on) => onCheck([item.id], on === true)}
              />
              <span className="min-w-0">
                <span className="block truncate">{item.label}</span>
                {item.description && (
                  <span className="block truncate text-xs text-foreground/75">
                    {item.description}
                  </span>
                )}
              </span>
            </label>
          </li>
        ))}
        {!visible.length && (
          <li className="px-4 py-10 text-center text-sm text-foreground/75">{emptyMessage}</li>
        )}
      </ul>
    </section>
  )
}

export function GlassTransfer({
  items,
  value,
  defaultValue = [],
  onValueChange,
  titles = ["Available", "Chosen"],
  searchable = true,
  emptyMessage = "Nothing here.",
  className,
}: GlassTransferProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [checked, setChecked] = React.useState<string[]>([])
  const current = value ?? internalValue
  const source = items.filter((item) => !current.includes(item.id))
  const target = current.flatMap((id) => items.find((item) => item.id === id) ?? [])
  const checkedSource = source.filter((item) => checked.includes(item.id)).map((item) => item.id)
  const checkedTarget = target.filter((item) => checked.includes(item.id)).map((item) => item.id)

  const change = (next: string[], moved: string[]) => {
    setInternalValue(next)
    onValueChange?.(next)
    setChecked((ids) => ids.filter((id) => !moved.includes(id)))
  }

  const handleCheck = (ids: string[], on: boolean) =>
    setChecked((entries) => {
      const rest = entries.filter((id) => !ids.includes(id))
      return on ? [...rest, ...ids] : rest
    })

  const listProps = { checked, onCheck: handleCheck, searchable, emptyMessage }
  const buttonClass =
    "glass glass-soft grid size-10 place-items-center rounded-full disabled:opacity-45"

  return (
    <div data-slot="glass-transfer" className={cn("@container w-full text-foreground", className)}>
      <div className="flex flex-col items-stretch gap-3 @md:flex-row @md:items-center">
        <TransferList title={titles[0]} items={source} {...listProps} />
        <div className="flex justify-center gap-2 @md:flex-col [&_svg]:rotate-90 @md:[&_svg]:rotate-0">
          <button
            type="button"
            aria-label={`Move to ${titles[1]}`}
            disabled={!checkedSource.length}
            onClick={() => change([...current, ...checkedSource], checkedSource)}
            className={buttonClass}
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`Move to ${titles[0]}`}
            disabled={!checkedTarget.length}
            onClick={() =>
              change(
                current.filter((id) => !checkedTarget.includes(id)),
                checkedTarget
              )
            }
            className={buttonClass}
          >
            <ChevronLeft className="size-4" />
          </button>
        </div>
        <TransferList title={titles[1]} items={target} {...listProps} />
      </div>
    </div>
  )
}
