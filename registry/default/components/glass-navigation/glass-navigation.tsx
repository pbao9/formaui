"use client"

import * as React from "react"
import { cn } from "cn"
import { Menu, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

export type GlassNavigationItem = {
  label: string
  href: string
}

export type GlassNavigationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  items: GlassNavigationItem[]
  activeHref?: string
  brand?: React.ReactNode
  actions?: React.ReactNode
  linkComponent?: React.ElementType
  onNavigate?: (item: GlassNavigationItem, event: React.MouseEvent) => void
}

export function GlassNavigation({
  items,
  activeHref,
  brand,
  actions,
  linkComponent: Link = "a",
  onNavigate,
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: GlassNavigationProps) {
  const [open, setOpen] = React.useState(false)
  const [hovered, setHovered] = React.useState<string | null>(null)
  const id = React.useId()
  const highlighted = hovered ?? activeHref

  return (
    <nav
      data-slot="glass-navigation"
      aria-label={ariaLabel}
      className={cn("relative w-full", className)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false)
      }}
      {...props}
    >
      <div className="glass flex h-14 items-center gap-2 rounded-full pr-2 pl-5 text-foreground">
        {brand}
        <ul className="ml-3 hidden items-center md:flex" onPointerLeave={() => setHovered(null)}>
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={item.href === activeHref ? "page" : undefined}
                onPointerEnter={() => setHovered(item.href)}
                onClick={(event: React.MouseEvent) => onNavigate?.(item, event)}
                className="relative block rounded-full px-3.5 py-2 text-sm font-medium"
              >
                {highlighted === item.href && (
                  <motion.span
                    layoutId={`${id}-highlight`}
                    className="absolute inset-0 rounded-full bg-foreground/10"
                    transition={{ type: "spring", stiffness: 480, damping: 38 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-1">
          {actions}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-menu`}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="glass-hover grid size-10 place-items-center rounded-full md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={`${id}-menu`}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="glass absolute inset-x-0 top-full z-10 mt-2 origin-top rounded-3xl p-2 text-foreground md:hidden"
          >
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={item.href === activeHref ? "page" : undefined}
                  onClick={(event: React.MouseEvent) => {
                    setOpen(false)
                    onNavigate?.(item, event)
                  }}
                  className={cn(
                    "glass-hover block rounded-2xl px-4 py-3 font-medium",
                    item.href === activeHref && "bg-foreground/10"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </nav>
  )
}
