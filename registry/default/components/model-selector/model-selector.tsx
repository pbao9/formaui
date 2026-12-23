"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Brain,
  Check,
  ChevronDown,
  Code2,
  Eye,
  Search,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react"
import { Popover } from "radix-ui"

export type ModelSelectorVariant = "solid" | "glass"
export type ModelCapability = "vision" | "reasoning" | "fast" | "tools" | "code"
export type ModelPricingTier = "free" | "$" | "$$" | "$$$"

export type ModelOption = {
  id: string
  name: string
  provider: string
  description?: string
  contextWindow: string
  capabilities?: ModelCapability[]
  pricingTier?: ModelPricingTier
  badge?: string
}

export type ModelSelectorProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: ModelSelectorVariant
  models: ModelOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (modelId: string, model: ModelOption) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

const capabilityMeta: Record<
  ModelCapability,
  { label: string; icon: React.ReactNode; cls: string }
> = {
  vision: {
    label: "Vision",
    icon: <Eye className="size-2.5" />,
    cls: "bg-sky-500/14 text-sky-700 dark:text-sky-300",
  },
  reasoning: {
    label: "Reasoning",
    icon: <Brain className="size-2.5" />,
    cls: "bg-violet-500/14 text-violet-700 dark:text-violet-300",
  },
  fast: {
    label: "Fast",
    icon: <Zap className="size-2.5" />,
    cls: "bg-amber-500/16 text-amber-800 dark:text-amber-300",
  },
  tools: {
    label: "Tools",
    icon: <Wrench className="size-2.5" />,
    cls: "bg-emerald-500/14 text-emerald-700 dark:text-emerald-300",
  },
  code: {
    label: "Code",
    icon: <Code2 className="size-2.5" />,
    cls: "bg-foreground/8 text-foreground/80",
  },
}

export function ModelSelector({
  variant = "solid",
  models,
  value: controlledValue,
  defaultValue,
  onValueChange,
  placeholder = "Select a model",
  searchPlaceholder = "Search models, providers, or skills...",
  emptyText = "No matching models found.",
  disabled = false,
  className,
  ...props
}: ModelSelectorProps) {
  const isGlass = variant === "glass"
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [internalValue, setInternalValue] = React.useState(
    defaultValue ?? models[0]?.id ?? ""
  )

  const selectedId = controlledValue ?? internalValue
  const selectedModel = models.find((m) => m.id === selectedId)

  const filteredModels = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return models
    return models.filter((model) => {
      const hay = [
        model.name,
        model.provider,
        model.description ?? "",
        model.contextWindow,
        ...(model.capabilities ?? []),
      ]
        .join(" ")
        .toLowerCase()
      return hay.includes(trimmed)
    })
  }, [models, query])

  const grouped = React.useMemo(() => {
    const map = new Map<string, ModelOption[]>()
    for (const model of filteredModels) {
      const list = map.get(model.provider) ?? []
      list.push(model)
      map.set(model.provider, list)
    }
    return Array.from(map.entries())
  }, [filteredModels])

  function handleSelect(model: ModelOption) {
    if (controlledValue === undefined) {
      setInternalValue(model.id)
    }
    onValueChange?.(model.id, model)
    setOpen(false)
    setQuery("")
  }

  return (
    <div
      data-slot="model-selector"
      data-variant={variant}
      className={cn("inline-block w-full max-w-sm", className)}
      {...props}
    >
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setQuery("")
        }}
      >
        <Popover.Trigger
          type="button"
          disabled={disabled}
          aria-label="Choose AI model"
          className={cn(
            "group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left text-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-50",
            isGlass
              ? "glass glass-soft glass-hover"
              : "border bg-card hover:bg-muted/60",
            focusClass
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary/14 text-primary"
            >
              <Sparkles className="size-4" />
            </span>
            <div className="min-w-0">
              {selectedModel ? (
                <>
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-semibold leading-tight">
                      {selectedModel.name}
                    </span>
                    {selectedModel.pricingTier && (
                      <span className="shrink-0 rounded-md bg-foreground/7 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                        {selectedModel.pricingTier === "free"
                          ? "Free"
                          : selectedModel.pricingTier}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="truncate">{selectedModel.provider}</span>
                    <span aria-hidden>·</span>
                    <span className="shrink-0 font-mono tabular-nums">
                      {selectedModel.contextWindow} ctx
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-sm text-muted-foreground">{placeholder}</span>
              )}
            </div>
          </div>

          <ChevronDown
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
          />
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={8}
            collisionPadding={12}
            className={cn(
              "z-50 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl text-foreground shadow-xl",
              isGlass
                ? "glass glass-strong"
                : "border bg-popover text-popover-foreground",
              focusClass
            )}
          >
            <div
              className={cn(
                "flex items-center gap-2 border-b px-3 py-2.5",
                isGlass ? "border-foreground/10" : "border-border"
              )}
            >
              <Search
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label="Filter models"
                className="w-full rounded-md bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>

            <div
              role="listbox"
              aria-label="Available models"
              className="max-h-80 overflow-y-auto p-1.5"
            >
              {grouped.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                  {emptyText}
                </div>
              ) : (
                grouped.map(([provider, items]) => (
                  <div key={provider} className="mb-1.5 last:mb-0">
                    <div className="px-2.5 py-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                      {provider}
                    </div>
                    <div className="space-y-0.5">
                      {items.map((model) => {
                        const isSelected = model.id === selectedId
                        return (
                          <button
                            key={model.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(model)}
                            className={cn(
                              "flex w-full cursor-pointer items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors",
                              isSelected
                                ? isGlass
                                  ? "bg-foreground/12"
                                  : "bg-accent text-accent-foreground"
                                : isGlass
                                  ? "glass-hover"
                                  : "hover:bg-muted/70",
                              focusClass
                            )}
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-1.5">
                                  <span className="truncate text-xs font-semibold">
                                    {model.name}
                                  </span>
                                  {model.badge && (
                                    <span className="shrink-0 rounded-full bg-primary/14 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                      {model.badge}
                                    </span>
                                  )}
                                </div>
                                <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                                  <span>{model.contextWindow}</span>
                                  {model.pricingTier && (
                                    <span className="rounded bg-foreground/8 px-1 py-0.5 font-semibold text-foreground/80">
                                      {model.pricingTier === "free"
                                        ? "Free"
                                        : model.pricingTier}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {model.description && (
                                <p className="line-clamp-1 text-[11px] text-muted-foreground">
                                  {model.description}
                                </p>
                              )}

                              {model.capabilities && model.capabilities.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                  {model.capabilities.map((cap) => {
                                    const meta = capabilityMeta[cap]
                                    return (
                                      <span
                                        key={cap}
                                        className={cn(
                                          "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                                          meta.cls
                                        )}
                                      >
                                        <span aria-hidden>{meta.icon}</span>
                                        {meta.label}
                                      </span>
                                    )
                                  })}
                                </div>
                              )}
                            </div>

                            <span
                              aria-hidden
                              className={cn(
                                "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full",
                                isSelected
                                  ? "bg-primary text-primary-foreground"
                                  : "opacity-0"
                              )}
                            >
                              <Check className="size-2.5" />
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
