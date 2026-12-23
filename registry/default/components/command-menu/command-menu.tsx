"use client"

import * as React from "react"
import { cn } from "cn"
import { Command, defaultFilter } from "cmdk"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { Dialog } from "radix-ui"

const MotionOverlay = motion.create(Dialog.Overlay)
const MotionContent = motion.create(Dialog.Content)

const matchKeywords = (_: string, search: string, keywords: string[] = []) =>
  defaultFilter(keywords.join(" "), search)

export type CommandMenuItem = {
  id: string
  label: string
  icon?: React.ReactNode
  shortcut?: string[]
  keywords?: string[]
  disabled?: boolean
  onSelect?: () => void
  children?: CommandMenuGroup[]
}

export type CommandMenuGroup = {
  heading?: string
  items: CommandMenuItem[]
}

const NOTHING_ACTIVE = "command-menu-idle"

const firstEnabledId = (groups: CommandMenuGroup[]) =>
  groups.flatMap((group) => group.items).find((item) => !item.disabled)?.id ?? NOTHING_ACTIVE

export type CommandMenuProps = {
  groups: CommandMenuGroup[]
  label?: string
  placeholder?: string
  emptyMessage?: string
  autoFocus?: boolean
  onSelect?: (item: CommandMenuItem) => void
  className?: string
}

export function CommandMenu({
  groups,
  label = "Command menu",
  placeholder = "Type a command",
  emptyMessage = "No matching commands.",
  autoFocus,
  onSelect,
  className,
}: CommandMenuProps) {
  const [query, setQuery] = React.useState("")
  const [trail, setTrail] = React.useState<CommandMenuItem[]>([])
  const [navigated, setNavigated] = React.useState(false)
  const [activeId, setActiveId] = React.useState(
    autoFocus ? firstEnabledId(groups) : NOTHING_ACTIVE
  )
  const current = trail.at(-1)
  const visibleGroups = current?.children ?? groups

  const goBack = () => {
    setTrail(trail.slice(0, -1))
    setActiveId(current?.id ?? NOTHING_ACTIVE)
    setQuery("")
    setNavigated(true)
  }

  const select = (item: CommandMenuItem) => {
    if (item.children) {
      setTrail([...trail, item])
      setActiveId(firstEnabledId(item.children))
      setQuery("")
      setNavigated(true)
      return
    }
    item.onSelect?.()
    onSelect?.(item)
  }

  return (
    <Command
      key={current?.id ?? "root"}
      loop
      filter={matchKeywords}
      label={label}
      value={activeId}
      onValueChange={setActiveId}
      data-slot="command-menu"
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-lg",
        className
      )}
      onKeyDown={(event) => {
        if (event.key === "Backspace" && !query && current) {
          event.preventDefault()
          goBack()
        }
      }}
    >
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b px-4">
        {current ? (
          <button
            type="button"
            onClick={goBack}
            className="-ml-1.5 inline-flex items-center gap-1 rounded-md bg-accent py-1 pr-2 pl-1 text-sm text-accent-foreground"
          >
            <ChevronLeft className="size-4" aria-hidden />
            <span className="sr-only">Back from </span>
            {current.label}
          </button>
        ) : (
          <Search className="size-4 text-muted-foreground" aria-hidden />
        )}
        <Command.Input
          autoFocus={autoFocus || navigated}
          value={query}
          onValueChange={setQuery}
          onFocus={() => {
            if (activeId === NOTHING_ACTIVE) setActiveId(firstEnabledId(visibleGroups))
          }}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
        />
      </div>
      <Command.List className="max-h-80 scroll-py-2 overflow-y-auto overscroll-contain p-2">
        <Command.Empty className="py-10 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </Command.Empty>
        {visibleGroups.map((group, index) => (
          <Command.Group
            key={group.heading ?? index}
            heading={group.heading}
            className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground"
          >
            {group.items.map((item) => (
              <Command.Item
                key={item.id}
                value={item.id}
                keywords={[item.label, ...(item.keywords ?? [])]}
                disabled={item.disabled}
                onSelect={() => select(item)}
                className="flex cursor-default items-center gap-3 rounded-lg px-2.5 py-2 text-sm data-[disabled=true]:opacity-50 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0"
              >
                {item.icon}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.shortcut && (
                  <span className="flex gap-1">
                    {item.shortcut.map((key) => (
                      <kbd
                        key={key}
                        className="min-w-5 rounded border bg-background px-1 text-center font-sans text-xs leading-5 text-muted-foreground"
                      >
                        {key}
                      </kbd>
                    ))}
                  </span>
                )}
                {item.children && <ChevronRight className="text-muted-foreground" aria-hidden />}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command>
  )
}

export type CommandMenuDialogProps = CommandMenuProps & {
  open: boolean
  onOpenChange: (open: boolean) => void
  hotkey?: string
}

export function CommandMenuDialog({
  open,
  onOpenChange,
  hotkey = "k",
  label = "Command menu",
  onSelect,
  className,
  ...props
}: CommandMenuDialogProps) {
  const openerRef = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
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
              className="fixed inset-0 z-50 bg-black/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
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

                className="pointer-events-auto w-full max-w-lg outline-none"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                <Dialog.Title className="sr-only">{label}</Dialog.Title>
                <CommandMenu
                  label={label}
                  className={className}
                  onSelect={(item) => {
                    onOpenChange(false)
                    onSelect?.(item)
                  }}
                  {...props}
                />
              </MotionContent>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
