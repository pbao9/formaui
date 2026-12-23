"use client"

import * as React from "react"
import { cn } from "cn"
import { Bell, CheckCheck, X } from "lucide-react"
import { Popover } from "radix-ui"

export type NotificationEntry = {
  id: string
  title: string
  description?: string
  time: string
  read?: boolean
  icon?: React.ReactNode
}

export type NotificationCenterProps = Omit<
  React.ComponentProps<typeof Popover.Trigger>,
  "asChild" | "children"
> & {
  notifications: NotificationEntry[]
  onOpenNotification: (notification: NotificationEntry) => void
  onMarkAllRead: () => void
  onDismiss?: (id: string) => void
  title?: string
  align?: "start" | "center" | "end"
  footer?: React.ReactNode
}

const filters = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
] as const

const focusClass =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

export function NotificationCenter({
  notifications,
  onOpenNotification,
  onMarkAllRead,
  onDismiss,
  title = "Notifications",
  align = "end",
  footer,
  className,
  ...props
}: NotificationCenterProps) {
  const [open, setOpen] = React.useState(false)
  const [filter, setFilter] = React.useState<(typeof filters)[number]["value"]>("all")
  const heading = React.useRef<HTMLHeadingElement>(null)
  const headingId = React.useId()
  const unread = notifications.filter((entry) => !entry.read).length
  const visible = filter === "all" ? notifications : notifications.filter((entry) => !entry.read)

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        data-slot="notification-center"
        aria-label={unread ? `${title}, ${unread} unread` : title}
        className={cn(
          "relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground/80 transition-colors hover:bg-foreground/6 hover:text-foreground data-[state=open]:bg-foreground/6",
          focusClass,
          className
        )}
        {...props}
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-0.5 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-red-700 px-1 text-[0.6875rem] leading-none font-semibold text-white tabular-nums"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-labelledby={headingId}
          align={align}
          sideOffset={8}
          collisionPadding={12}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            heading.current?.focus()
          }}
          className="glass glass-strong z-50 flex max-h-[min(34rem,var(--radix-popover-content-available-height))] w-[min(25rem,calc(100vw-1.5rem))] origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden rounded-3xl text-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <div className="flex items-center justify-between gap-3 pt-4 pr-3 pl-5">
            <h2
              ref={heading}
              id={headingId}
              tabIndex={-1}
              className="text-lg font-semibold outline-none"
            >
              {title}
            </h2>
            <button
              type="button"
              disabled={unread === 0}
              onClick={() => {
                onMarkAllRead()
                heading.current?.focus()
              }}
              className={cn(
                "flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-foreground/8 disabled:pointer-events-none disabled:opacity-50",
                focusClass
              )}
            >
              <CheckCheck className="size-4" aria-hidden />
              Mark all read
            </button>
          </div>
          <div role="group" aria-label="Filter" className="flex gap-1 px-4 pt-2 pb-3">
            {filters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  "h-9 cursor-pointer rounded-full px-3.5 text-sm font-medium hover:bg-foreground/8 aria-pressed:bg-foreground aria-pressed:text-background",
                  focusClass
                )}
              >
                {label}
                {value === "unread" && unread > 0 && (
                  <span className="tabular-nums"> {unread}</span>
                )}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto border-t border-foreground/10 p-2">
            {visible.length > 0 ? (
              <ul className="space-y-0.5">
                {visible.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start gap-1 rounded-2xl transition-colors hover:bg-foreground/6"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onOpenNotification(entry)
                        setOpen(false)
                      }}
                      className={cn(
                        "flex min-w-0 flex-1 cursor-pointer gap-3 rounded-2xl p-3 text-left",
                        focusClass
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full [&_svg]:size-4",
                          entry.read
                            ? "bg-foreground/8 text-foreground/75"
                            : "bg-primary text-primary-foreground"
                        )}
                      >
                        {entry.icon ?? <Bell />}
                      </span>
                      <span className="min-w-0 flex-1 text-sm leading-5">
                        <span className={cn("block", !entry.read && "font-semibold")}>
                          {!entry.read && <span className="sr-only">Unread: </span>}
                          {entry.title}
                        </span>
                        {entry.description && (
                          <span className="mt-0.5 block text-foreground/80">
                            {entry.description}
                          </span>
                        )}
                        <span className="mt-1 block text-xs text-foreground/75">{entry.time}</span>
                      </span>
                    </button>
                    {onDismiss && (
                      <button
                        type="button"
                        aria-label={`Dismiss ${entry.title}`}
                        onClick={() => {
                          onDismiss(entry.id)
                          heading.current?.focus()
                        }}
                        className={cn(
                          "mt-2 mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-foreground/75 hover:bg-foreground/8 hover:text-foreground",
                          focusClass
                        )}
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-6 py-12 text-center text-sm leading-6 text-foreground/80">
                {notifications.length > 0
                  ? "You’ve read everything."
                  : "Nothing here yet. New activity shows up in this list."}
              </p>
            )}
          </div>
          {footer && <div className="border-t border-foreground/10 p-2">{footer}</div>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
