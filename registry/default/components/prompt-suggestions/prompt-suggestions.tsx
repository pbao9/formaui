"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowUpRight, Sparkles } from "lucide-react"

export type PromptSuggestionsVariant = "solid" | "glass"
export type PromptSuggestionsLayout = "cards" | "chips"

export type PromptSuggestionItem = {
  id: string
  label: string
  prompt: string
  description?: string
  category?: string
  icon?: React.ReactNode
}

export type PromptSuggestionsProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onSelect"
> & {
  variant?: PromptSuggestionsVariant
  layout?: PromptSuggestionsLayout
  heading?: string
  subtitle?: string
  items: PromptSuggestionItem[]
  showCategories?: boolean
  onSelect?: (item: PromptSuggestionItem) => void
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function PromptSuggestions({
  variant = "solid",
  layout = "cards",
  heading,
  subtitle,
  items,
  showCategories = true,
  onSelect,
  className,
  ...props
}: PromptSuggestionsProps) {
  const isGlass = variant === "glass"
  const [activeCategory, setActiveCategory] = React.useState<string>("All")

  const categories = React.useMemo(() => {
    const unique = Array.from(
      new Set(
        items
          .map((item) => item.category)
          .filter((cat): cat is string => Boolean(cat))
      )
    )
    return unique.length > 1 ? ["All", ...unique] : []
  }, [items])

  const effectiveCategory = categories.includes(activeCategory)
    ? activeCategory
    : "All"

  const visibleItems = React.useMemo(() => {
    if (effectiveCategory === "All") return items
    return items.filter((item) => item.category === effectiveCategory)
  }, [items, effectiveCategory])

  return (
    <div
      data-slot="prompt-suggestions"
      data-variant={variant}
      data-layout={layout}
      className={cn("w-full space-y-3 text-foreground", className)}
      {...props}
    >
      {(heading || subtitle || (showCategories && categories.length > 0)) && (
        <div className="flex flex-wrap items-end justify-between gap-2">
          {(heading || subtitle) && (
            <div className="space-y-0.5">
              {heading && <h3 className="text-sm font-semibold">{heading}</h3>}
              {subtitle && (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              )}
            </div>
          )}

          {showCategories && categories.length > 0 && (
            <div
              role="tablist"
              aria-label="Prompt categories"
              className="flex flex-wrap items-center gap-1"
            >
              {categories.map((category) => {
                const selected = effectiveCategory === category
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                      selected
                        ? "bg-foreground text-background"
                        : isGlass
                          ? "glass glass-soft glass-hover text-foreground/80"
                          : "border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                      focusClass
                    )}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {layout === "chips" ? (
        <div className="flex flex-wrap gap-2">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect?.(item)}
              className={cn(
                "group inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-colors",
                isGlass
                  ? "glass glass-soft glass-hover"
                  : "border bg-card hover:bg-muted/70",
                focusClass
              )}
            >
              <span aria-hidden className="text-primary">
                {item.icon ?? <Sparkles className="size-3.5" />}
              </span>
              <span>{item.label}</span>
              <ArrowUpRight
                aria-hidden
                className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
              />
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect?.(item)}
              className={cn(
                "group flex cursor-pointer flex-col justify-between gap-2 rounded-2xl p-3.5 text-left transition-colors",
                isGlass
                  ? "glass glass-soft glass-hover"
                  : "border bg-card hover:bg-muted/60",
                focusClass
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary"
                >
                  {item.icon ?? <Sparkles className="size-3.5" />}
                </span>
                <div className="flex items-center gap-1.5">
                  {item.category && (
                    <span className="rounded-full bg-foreground/7 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {item.category}
                    </span>
                  )}
                  <ArrowUpRight
                    aria-hidden
                    className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  />
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="text-xs font-semibold leading-snug">{item.label}</div>
                {item.description && (
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
