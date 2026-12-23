"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react"

export function getPageRange(page: number, pageCount: number, siblings = 1) {
  const slots = siblings * 2 + 5
  if (pageCount <= slots) return Array.from({ length: pageCount }, (_, index) => index + 1)

  const windowSize = siblings * 2 + 1
  const start = Math.min(Math.max(page - siblings, 3), pageCount - windowSize - 1)
  const middle = Array.from({ length: windowSize }, (_, index) => start + index)

  return [
    1,
    start === 3 ? 2 : ("gap-start" as const),
    ...middle,
    start + windowSize === pageCount - 1 ? pageCount - 1 : ("gap-end" as const),
    pageCount,
  ]
}

const controlClass =
  "inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium tabular-nums transition-colors hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"

export type PaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  siblings?: number
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblings = 1,
  className,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: PaginationProps) {
  return (
    <nav data-slot="pagination" aria-label={ariaLabel} className={className} {...props}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className={controlClass}
          >
            <ChevronLeft />
          </button>
        </li>
        {getPageRange(page, pageCount, siblings).map((entry) => (
          <li key={entry}>
            {typeof entry === "number" ? (
              <button
                type="button"
                aria-label={`Page ${entry}`}
                aria-current={entry === page ? "page" : undefined}
                onClick={() => onPageChange(entry)}
                className={cn(
                  controlClass,
                  entry === page && "bg-primary text-primary-foreground hover:bg-primary"
                )}
              >
                {entry}
              </button>
            ) : (
              <span aria-hidden className="grid size-10 place-items-center text-muted-foreground">
                <Ellipsis className="size-4" />
              </span>
            )}
          </li>
        ))}
        <li>
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
            className={controlClass}
          >
            <ChevronRight />
          </button>
        </li>
      </ul>
    </nav>
  )
}
