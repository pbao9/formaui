"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, ChevronDown, Search, X } from "lucide-react"

export type MultiSelectVariant = "solid" | "glass"

export type MultiSelectOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export type MultiSelectProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  options: MultiSelectOption[]
  value?: string[]
  defaultValue?: string[]
  onChange?: (values: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  maxCount?: number
  searchable?: boolean
  showSelectAll?: boolean
  disabled?: boolean
  variant?: MultiSelectVariant
}

export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onChange,
  placeholder = "Select options...",
  searchPlaceholder = "Search...",
  emptyText = "No matching options.",
  maxCount = 3,
  searchable = true,
  showSelectAll = true,
  disabled = false,
  variant = "solid",
  className,
  ...props
}: MultiSelectProps) {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = React.useState<string[]>(defaultValue)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)

  const containerRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLDivElement>(null)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const listboxId = React.useId()

  const selected = isControlled ? value : internalValue
  const isGlass = variant === "glass"

  const optionMap = React.useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options]
  )

  const filteredOptions = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return options
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(trimmed) ||
        option.description?.toLowerCase().includes(trimmed)
    )
  }, [options, query])

  const clampedActiveIndex =
    filteredOptions.length === 0 ? -1 : Math.min(activeIndex, filteredOptions.length - 1)

  React.useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
        setQuery("")
      }
    }
    document.addEventListener("mousedown", handlePointerDown)
    return () => document.removeEventListener("mousedown", handlePointerDown)
  }, [open])

  React.useEffect(() => {
    if (open && searchable) {
      searchInputRef.current?.focus()
    }
  }, [open, searchable])

  const commit = (next: string[]) => {
    if (!isControlled) {
      setInternalValue(next)
    }
    onChange?.(next)
  }

  const toggleValue = (target: string) => {
    const option = optionMap.get(target)
    if (option?.disabled) return
    if (selected.includes(target)) {
      commit(selected.filter((item) => item !== target))
    } else {
      commit([...selected, target])
    }
  }

  const enabledOptions = React.useMemo(
    () => options.filter((option) => !option.disabled),
    [options]
  )

  const allSelected =
    enabledOptions.length > 0 &&
    enabledOptions.every((option) => selected.includes(option.value))

  const handleSelectAll = () => {
    if (allSelected) {
      const disabledSelected = selected.filter((val) => optionMap.get(val)?.disabled)
      commit(disabledSelected)
    } else {
      const next = Array.from(
        new Set([...selected, ...enabledOptions.map((option) => option.value)])
      )
      commit(next)
    }
  }

  const handleClear = (event: React.MouseEvent) => {
    event.stopPropagation()
    const disabledSelected = selected.filter((val) => optionMap.get(val)?.disabled)
    commit(disabledSelected)
  }

  const closeMenu = () => {
    setOpen(false)
    setQuery("")
    triggerRef.current?.focus()
  }

  const moveActive = (delta: number) => {
    if (filteredOptions.length === 0) return
    setActiveIndex((prev) => {
      const base = Math.min(prev, filteredOptions.length - 1)
      return (base + delta + filteredOptions.length) % filteredOptions.length
    })
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return
    if (event.key === "Escape") {
      if (open) {
        event.preventDefault()
        closeMenu()
      }
      return
    }
    if (!open) {
      if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
        event.preventDefault()
        setOpen(true)
        setActiveIndex(0)
      }
      return
    }
    if (event.key === "ArrowDown") {
      event.preventDefault()
      moveActive(1)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      moveActive(-1)
    } else if (event.key === "Home") {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === "End") {
      event.preventDefault()
      setActiveIndex(Math.max(0, filteredOptions.length - 1))
    } else if (event.key === "Enter") {
      event.preventDefault()
      const active = filteredOptions[clampedActiveIndex]
      if (active && !active.disabled) {
        toggleValue(active.value)
      }
    }
  }

  const visibleValues = selected.slice(0, maxCount)
  const overflowCount = Math.max(0, selected.length - maxCount)

  return (
    <div
      ref={containerRef}
      data-slot="multi-select"
      data-variant={variant}
      className={cn("relative w-full", className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <div
        ref={triggerRef}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (disabled) return
          setOpen((prev) => !prev)
          setActiveIndex(0)
        }}
        className={cn(
          "flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-sm text-foreground outline-none transition-colors focus:border-ring",
          isGlass
            ? "glass glass-soft"
            : "border border-input bg-card shadow-xs hover:border-foreground/35",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {selected.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : (
            <>
              {visibleValues.map((val) => {
                const option = optionMap.get(val)
                const label = option?.label ?? val
                return (
                  <span
                    key={val}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
                      isGlass
                        ? "bg-foreground/10 text-foreground"
                        : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    <span className="max-w-32 truncate">{label}</span>
                    {!option?.disabled && (
                      <button
                        type="button"
                        aria-label={`Remove ${label}`}
                        disabled={disabled}
                        onClick={(event) => {
                          event.stopPropagation()
                          toggleValue(val)
                        }}
                        className="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <X className="size-3" aria-hidden />
                      </button>
                    )}
                  </span>
                )
              })}
              {overflowCount > 0 && (
                <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  +{overflowCount} more
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {selected.length > 0 && !disabled && (
            <button
              type="button"
              aria-label="Clear selection"
              onClick={handleClear}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
          <ChevronDown
            className={cn(
              "size-4 text-muted-foreground transition-transform duration-150",
              open && "rotate-180"
            )}
            aria-hidden
          />
        </div>
      </div>

      {open && (
        <div
          className={cn(
            "absolute z-50 mt-1.5 w-full overflow-hidden rounded-xl p-1.5 text-foreground shadow-lg",
            isGlass ? "glass" : "border bg-popover text-popover-foreground"
          )}
        >
          {searchable && (
            <div className="relative mb-1.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActiveIndex(0)
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className={cn(
                  "h-9 w-full rounded-lg pr-3 pl-8 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring",
                  isGlass ? "bg-background/40" : "border border-input bg-background"
                )}
              />
            </div>
          )}

          {showSelectAll && options.length > 0 && (
            <div className="mb-1 flex items-center justify-between border-b border-border/60 px-2 pb-1.5 text-xs">
              <button
                type="button"
                onClick={handleSelectAll}
                className="cursor-pointer rounded-md px-1.5 py-0.5 font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {allSelected ? "Deselect all" : "Select all"}
              </button>
              <span className="text-muted-foreground tabular-nums">
                {selected.length} selected
              </span>
            </div>
          )}

          <ul
            id={listboxId}
            role="listbox"
            aria-multiselectable="true"
            className="max-h-60 overflow-y-auto py-0.5"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-6 text-center text-xs text-muted-foreground">{emptyText}</li>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = selected.includes(option.value)
                const isHighlighted = index === clampedActiveIndex
                return (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => {
                      if (!option.disabled) toggleValue(option.value)
                    }}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors select-none",
                      isHighlighted && "bg-accent text-accent-foreground",
                      option.disabled && "pointer-events-none opacity-45"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded border transition-colors",
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background"
                      )}
                    >
                      {isSelected && <Check className="size-3" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{option.label}</span>
                      {option.description && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      )}
                    </span>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
