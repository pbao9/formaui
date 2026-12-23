"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronRight, Ellipsis } from "lucide-react"

export type BreadcrumbItem = {
  label: string
  href: string
}

export type BreadcrumbProps = Omit<React.ComponentProps<"nav">, "children"> & {
  items: BreadcrumbItem[]
  maxItems?: number
  linkComponent?: React.ElementType
}

export function Breadcrumb({
  items,
  maxItems = 4,
  linkComponent: Link = "a",
  className,
  "aria-label": ariaLabel = "Breadcrumb",
  ...props
}: BreadcrumbProps) {
  const [expanded, setExpanded] = React.useState(false)
  const collapsed = !expanded && items.length > maxItems
  const visible = collapsed ? [items[0], ...items.slice(-(maxItems - 1))] : items

  return (
    <nav data-slot="breadcrumb" aria-label={ariaLabel} className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted-foreground">
        {visible.map((item, index) => {
          const isLast = index === visible.length - 1
          return (
            <React.Fragment key={item.href}>
              <li>
                <Link
                  href={item.href}
                  aria-current={isLast ? "page" : undefined}
                  className={cn(
                    "rounded-md px-1.5 py-1 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                    isLast && "font-medium text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              </li>
              {!isLast && (
                <li aria-hidden>
                  <ChevronRight className="size-3.5" />
                </li>
              )}
              {collapsed && index === 0 && (
                <>
                  <li>
                    <button
                      type="button"
                      aria-label="Show the full path"
                      onClick={() => setExpanded(true)}
                      className="grid size-7 cursor-pointer place-items-center rounded-md hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <Ellipsis className="size-4" />
                    </button>
                  </li>
                  <li aria-hidden>
                    <ChevronRight className="size-3.5" />
                  </li>
                </>
              )}
            </React.Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
