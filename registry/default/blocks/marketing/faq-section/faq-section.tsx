"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown, MessageSquare, Search, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

export type FaqItem = {
  id: string
  question: string
  answer: React.ReactNode
  category: string
  searchText?: string
}

export type FaqSupportCta = {
  title: React.ReactNode
  description?: React.ReactNode
  ctaLabel: string
  ctaHref?: string
  onCtaClick?: () => void
  secondaryLabel?: string
  secondaryHref?: string
}

export type FaqSectionProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  items: FaqItem[]
  categories?: string[]
  allCategoryLabel?: string
  searchPlaceholder?: string
  searchable?: boolean
  allowMultiple?: boolean
  defaultOpenIds?: string[]
  support?: FaqSupportCta | React.ReactNode
  linkComponent?: React.ElementType
}

const focusRingClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function isSupportConfig(value: FaqSupportCta | React.ReactNode): value is FaqSupportCta {
  return (
    typeof value === "object" &&
    value !== null &&
    !React.isValidElement(value) &&
    "ctaLabel" in value &&
    "title" in value
  )
}

export function FaqSection({
  eyebrow = "FAQ",
  title = "Frequently asked questions",
  description,
  items,
  categories: explicitCategories,
  allCategoryLabel = "All",
  searchPlaceholder = "Search questions...",
  searchable = true,
  allowMultiple = false,
  defaultOpenIds = [],
  support,
  linkComponent: Link = "a",
  className,
  ...props
}: FaqSectionProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>(allCategoryLabel)
  const [query, setQuery] = React.useState("")
  const [openIds, setOpenIds] = React.useState<string[]>(defaultOpenIds)
  const id = React.useId()

  const categories = React.useMemo(() => {
    const unique = explicitCategories ?? Array.from(new Set(items.map((item) => item.category)))
    return [allCategoryLabel, ...unique.filter((category) => category !== allCategoryLabel)]
  }, [allCategoryLabel, explicitCategories, items])

  const filteredItems = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return items.filter((item) => {
      if (selectedCategory !== allCategoryLabel && item.category !== selectedCategory) {
        return false
      }
      if (!normalizedQuery) return true
      const answerText =
        typeof item.answer === "string" ? item.answer : (item.searchText ?? "")
      return (
        item.question.toLowerCase().includes(normalizedQuery) ||
        answerText.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [allCategoryLabel, items, query, selectedCategory])

  const toggleItem = (itemId: string) => {
    setOpenIds((current) => {
      if (current.includes(itemId)) {
        return current.filter((existing) => existing !== itemId)
      }
      return allowMultiple ? [...current, itemId] : [itemId]
    })
  }

  return (
    <section
      data-slot="faq-section"
      aria-labelledby={`${id}-heading`}
      className={cn("@container w-full text-foreground", className)}
      {...props}
    >
      <div className="mx-auto max-w-4xl px-5 py-14 @2xl:px-8 @2xl:py-20">
        <div className="text-center">
          {eyebrow && (
            <p className="text-sm font-medium tracking-wide text-primary uppercase">{eyebrow}</p>
          )}
          <h2
            id={`${id}-heading`}
            className="mt-2 text-3xl font-semibold tracking-tight text-balance @2xl:text-5xl"
          >
            {title}
          </h2>
          {description && (
            <p className="mx-auto mt-4 max-w-[54ch] text-base text-pretty text-muted-foreground @2xl:text-lg">
              {description}
            </p>
          )}
        </div>

        {(searchable || categories.length > 2) && (
          <div className="mt-10 space-y-4">
            {searchable && (
              <div className="relative mx-auto max-w-xl">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-11 w-full rounded-xl border border-input bg-card pr-10 pl-10 text-base text-card-foreground outline-none transition-colors placeholder:text-muted-foreground hover:border-foreground/35 focus:border-ring sm:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className={cn(
                      "absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground",
                      focusRingClass
                    )}
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                )}
              </div>
            )}

            {categories.length > 2 && (
              <div
                role="group"
                aria-label="Filter questions by category"
                className="flex flex-wrap items-center justify-center gap-2"
              >
                {categories.map((category) => {
                  const active = selectedCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(category)}
                      className={cn(
                        "h-9 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors",
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-input bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
                        focusRingClass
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

        <div className="mt-10">
          {filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-dashed bg-card/50 p-10 text-center">
              <p className="text-base font-medium text-foreground">No matching questions</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different keyword or clear the active category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  setSelectedCategory(allCategoryLabel)
                }}
                className={cn(
                  "mt-4 inline-flex h-9 cursor-pointer items-center rounded-lg border border-input bg-card px-4 text-sm font-medium text-card-foreground transition-colors hover:bg-accent",
                  focusRingClass
                )}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y overflow-hidden rounded-3xl border bg-card text-card-foreground">
              {filteredItems.map((item) => {
                const isOpen = openIds.includes(item.id)
                const buttonId = `${id}-trigger-${item.id}`
                const panelId = `${id}-panel-${item.id}`

                return (
                  <div key={item.id}>
                    <h3 className="m-0">
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left text-base font-medium transition-colors hover:bg-muted/40",
                          focusRingClass
                        )}
                      >
                        <span className="text-pretty">{item.question}</span>
                        <ChevronDown
                          aria-hidden
                          className={cn(
                            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                            isOpen && "rotate-180 text-foreground"
                          )}
                        />
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-5 text-sm leading-6 text-pretty text-muted-foreground @xl:text-[0.9375rem]">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {support && (
          <div className="mt-10">
            {isSupportConfig(support) ? (
              <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border bg-muted/40 p-6 @2xl:flex-row @2xl:items-center @2xl:p-8">
                <div className="flex items-start gap-4">
                  <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/12 text-primary">
                    <MessageSquare className="size-5" aria-hidden />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{support.title}</h3>
                    {support.description && (
                      <p className="mt-1 max-w-[48ch] text-sm text-pretty text-muted-foreground">
                        {support.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {support.ctaHref ? (
                    <Link
                      href={support.ctaHref}
                      onClick={support.onCtaClick}
                      className={cn(
                        "inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
                        focusRingClass
                      )}
                    >
                      {support.ctaLabel}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={support.onCtaClick}
                      className={cn(
                        "inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
                        focusRingClass
                      )}
                    >
                      {support.ctaLabel}
                    </button>
                  )}
                  {support.secondaryLabel && support.secondaryHref && (
                    <Link
                      href={support.secondaryHref}
                      className={cn(
                        "inline-flex h-10 items-center justify-center rounded-lg border border-input bg-card px-4 text-sm font-medium text-card-foreground transition-colors hover:bg-accent",
                        focusRingClass
                      )}
                    >
                      {support.secondaryLabel}
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              support
            )}
          </div>
        )}
      </div>
    </section>
  )
}
