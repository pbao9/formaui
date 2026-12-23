"use client"

import * as React from "react"
import { cn } from "cn"
import { Command, defaultFilter } from "cmdk"
import { Search } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Dialog } from "radix-ui"

const MotionOverlay = motion.create(Dialog.Overlay)
const MotionContent = motion.create(Dialog.Content)

const matchKeywords = (_: string, search: string, keywords: string[] = []) =>
  defaultFilter(keywords.join(" "), search)

export type GlassCommandItem = {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
  keywords?: string[]
  onSelect?: () => void
}

export type GlassCommandGroup = {
  heading: string
  items: GlassCommandItem[]
}

export type GlassCommandMenuProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: GlassCommandGroup[]
  onSelect?: (item: GlassCommandItem) => void
  hotkey?: string | null
  label?: string
  placeholder?: string
  emptyMessage?: string
  footer?: React.ReactNode
  className?: string
}

export function GlassCommandMenu({
  open,
  onOpenChange,
  groups,
  onSelect,
  hotkey = "k",
  label = "Search",
  placeholder = "Search",
  emptyMessage = "Nothing found. Try a shorter word.",
  footer,
  className,
}: GlassCommandMenuProps) {
  const openerRef = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    if (!hotkey) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === hotkey) {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [hotkey, open, onOpenChange])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <MotionOverlay
              forceMount
              className="glass-overlay fixed inset-0 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            />
            <div className="pointer-events-none fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
              <MotionContent
                forceMount
                aria-describedby={undefined}
                onOpenAutoFocus={() => {
                  openerRef.current = document.activeElement as HTMLElement | null
                }}
                onCloseAutoFocus={(event) => {
                  event.preventDefault()
                  openerRef.current?.focus()
                }}

                data-slot="glass-command-menu"
                className={cn(
                  "glass glass-strong pointer-events-auto w-full max-w-xl overflow-hidden rounded-3xl text-foreground outline-none",
                  className
                )}
                initial={{ opacity: 0, scale: 0.96, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -6, transition: { duration: 0.14 } }}
                transition={{ type: "spring", stiffness: 480, damping: 36 }}
              >
                <Dialog.Title className="sr-only">{label}</Dialog.Title>
                <Command loop filter={matchKeywords} label={label}>
                  <div className="flex h-15 items-center gap-3 border-b border-foreground/10 px-5">
                    <Search className="size-5 shrink-0" aria-hidden />
                    <Command.Input
                      placeholder={placeholder}
                      className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-foreground/75"
                    />
                  </div>
                  <Command.List className="max-h-[min(24rem,55vh)] scroll-py-2 overflow-y-auto overscroll-contain p-2">
                    <Command.Empty className="py-12 text-center text-sm">
                      {emptyMessage}
                    </Command.Empty>
                    {groups.map((group) => (
                      <Command.Group
                        key={group.heading}
                        heading={group.heading}
                        className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-foreground/75"
                      >
                        {group.items.map((item) => (
                          <Command.Item
                            key={item.id}
                            value={item.id}
                            keywords={[item.label, ...(item.keywords ?? [])]}
                            onSelect={() => {
                              onOpenChange(false)
                              item.onSelect?.()
                              onSelect?.(item)
                            }}
                            className="glass-hover flex cursor-default items-center gap-3 rounded-2xl px-3 py-2.5 [&_svg]:size-4.5 [&_svg]:shrink-0"
                          >
                            {item.icon}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">
                                {item.label}
                              </span>
                              {item.description && (
                                <span className="block truncate text-sm text-foreground/75">
                                  {item.description}
                                </span>
                              )}
                            </span>
                          </Command.Item>
                        ))}
                      </Command.Group>
                    ))}
                  </Command.List>
                </Command>
                {footer && (
                  <div className="border-t border-foreground/10 px-5 py-3 text-xs">{footer}</div>
                )}
              </MotionContent>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
