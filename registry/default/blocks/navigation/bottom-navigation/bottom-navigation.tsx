"use client"

import * as React from "react"
import { cn } from "cn"
import { Ellipsis } from "lucide-react"
import { motion } from "motion/react"
import { Popover } from "radix-ui"

export type BottomNavigationItem = {
  label: string
  href: string
  icon: React.ReactNode
  badge?: number
}

const variants = {
  bar: {
    root: "inset-x-0 bottom-0 border-t bg-card pb-[env(safe-area-inset-bottom)] text-card-foreground",
    list: "mx-auto max-w-lg px-2",
  },
  floating: {
    root: "inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] mx-auto max-w-md rounded-3xl border bg-card text-card-foreground shadow-xl shadow-black/10",
    list: "px-1.5",
  },
  glass: {
    root: "glass inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] mx-auto max-w-md rounded-3xl text-foreground",
    list: "px-1.5",
  },
}

export type BottomNavigationProps = Omit<
  React.ComponentProps<typeof motion.nav>,
  "children" | "layoutRoot"
> & {
  items: BottomNavigationItem[]
  activeHref?: string
  variant?: keyof typeof variants
  maxItems?: number
  linkComponent?: React.ElementType
  onNavigate?: (item: BottomNavigationItem, event: React.MouseEvent) => void
}

const tabClass =
  "relative flex h-14 w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_svg]:size-5.5"

function Badge({ count }: { count: number }) {
  return (
    <span className="absolute -top-1.5 left-1/2 ml-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-red-700 px-1 text-[0.6875rem] leading-none font-semibold text-white tabular-nums">
      {count > 99 ? "99+" : count}
      <span className="sr-only"> new</span>
    </span>
  )
}

export function BottomNavigation({
  items,
  activeHref,
  variant = "bar",
  maxItems = 5,
  linkComponent: Link = "a",
  onNavigate,
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: BottomNavigationProps) {
  const id = React.useId()
  const [moreOpen, setMoreOpen] = React.useState(false)
  const overflows = items.length > maxItems
  const visible = overflows ? items.slice(0, maxItems - 1) : items
  const hidden = overflows ? items.slice(maxItems - 1) : []
  const hiddenActive = hidden.some((item) => item.href === activeHref)
  const hiddenCount = hidden.reduce((total, item) => total + (item.badge ?? 0), 0)

  const highlight = (
    <motion.span
      layoutId={`${id}-highlight`}
      className="absolute inset-x-1 inset-y-1 rounded-2xl bg-primary/10"
      transition={{ type: "spring", stiffness: 480, damping: 38 }}
    />
  )

  return (
    <motion.nav
      layoutRoot
      data-slot="bottom-navigation"
      aria-label={ariaLabel}
      className={cn("fixed z-40", variants[variant].root, className)}
      {...props}
    >
      <ul className={cn("flex py-1", variants[variant].list)}>
        {visible.map((item) => {
          const active = item.href === activeHref
          return (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={(event: React.MouseEvent) => onNavigate?.(item, event)}
                className={cn(tabClass, active ? "text-primary" : "text-foreground/75")}
              >
                {active && highlight}
                <span className="relative">
                  {item.icon}
                  {Boolean(item.badge) && <Badge count={item.badge ?? 0} />}
                </span>
                <span className="relative max-w-full truncate px-1">{item.label}</span>
              </Link>
            </li>
          )
        })}
        {overflows && (
          <li className="min-w-0 flex-1">
            <Popover.Root open={moreOpen} onOpenChange={setMoreOpen}>
              <Popover.Trigger
                className={cn(tabClass, hiddenActive ? "text-primary" : "text-foreground/75")}
              >
                {hiddenActive && highlight}
                <span className="relative">
                  <Ellipsis aria-hidden />
                  {hiddenCount > 0 && <Badge count={hiddenCount} />}
                </span>
                <span className="relative">More</span>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  aria-label="More pages"
                  side="top"
                  align="end"
                  sideOffset={12}
                  collisionPadding={12}
                  className="z-50 w-64 origin-(--radix-popover-content-transform-origin) rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-xl outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
                >
                  <ul>
                    {hidden.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={item.href === activeHref ? "page" : undefined}
                          onClick={(event: React.MouseEvent) => {
                            setMoreOpen(false)
                            onNavigate?.(item, event)
                          }}
                          className={cn(
                            "flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium hover:bg-foreground/6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&>svg]:size-5",
                            item.href === activeHref && "bg-primary/10 text-primary"
                          )}
                        >
                          {item.icon}
                          {item.label}
                          {Boolean(item.badge) && (
                            <span className="ml-auto text-xs tabular-nums">{item.badge}</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </li>
        )}
      </ul>
    </motion.nav>
  )
}
