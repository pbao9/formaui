"use client"

import * as React from "react"
import { cn } from "cn"
import { Calendar, Mail, Phone, Pin, Send, StickyNote } from "lucide-react"

export type CustomerActivitySurfaceVariant = "solid" | "glass"
export type ActivityType = "email" | "call" | "meeting" | "note"

export type CustomerActivityItem = {
  id: string
  type: ActivityType
  title: string
  body: string
  author: string
  timestamp: string
  pinned?: boolean
}

export type CustomerActivityFeedProps = Omit<React.ComponentProps<"div">, "children"> & {
  title?: string
  items: CustomerActivityItem[]
  variant?: CustomerActivitySurfaceVariant
  onAddNote?: (text: string) => void
}

const typeMeta: Record<ActivityType, { label: string; icon: typeof Mail; tone: string }> = {
  email: { label: "Email", icon: Mail, tone: "bg-sky-500/12 text-sky-700 dark:text-sky-300" },
  call: { label: "Call", icon: Phone, tone: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  meeting: { label: "Meeting", icon: Calendar, tone: "bg-violet-500/12 text-violet-700 dark:text-violet-300" },
  note: { label: "Note", icon: StickyNote, tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
}

export function CustomerActivityFeed({
  title = "Customer Activity",
  items,
  variant = "solid",
  onAddNote,
  className,
  ...props
}: CustomerActivityFeedProps) {
  const [filter, setFilter] = React.useState<"all" | ActivityType>("all")
  const [draft, setDraft] = React.useState("")
  const isGlass = variant === "glass"

  const visible = React.useMemo(() => {
    const list = filter === "all" ? items : items.filter((i) => i.type === filter)
    return [...list].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
  }, [items, filter])

  const submitNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.trim() || !onAddNote) return
    onAddNote(draft.trim())
    setDraft("")
  }

  return (
    <div
      data-slot="customer-activity-feed"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="inline-flex rounded-lg border border-border/70 p-0.5 text-[11px]">
          {(["all", "email", "call", "meeting", "note"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={cn(
                "cursor-pointer rounded-md px-2 py-1 font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                filter === tab
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {onAddNote && (
        <form onSubmit={submitNote} className="mt-3 flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Log a quick CRM note..."
            aria-label="Log a quick CRM note"
            className={cn(
              "min-w-0 flex-1 rounded-xl px-3 py-2 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring",
              isGlass ? "glass glass-soft" : "border bg-background"
            )}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Send className="size-3.5" aria-hidden />
            Log
          </button>
        </form>
      )}

      <ol className="mt-4 space-y-2.5">
        {visible.map((item) => {
          const meta = typeMeta[item.type]
          const Icon = meta.icon
          return (
            <li
              key={item.id}
              className={cn(
                "rounded-xl p-3.5 text-xs",
                isGlass ? "glass glass-soft" : "border border-border/70 bg-background/60"
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium", meta.tone)}>
                    <Icon className="size-3" aria-hidden />
                    {meta.label}
                  </span>
                  <span className="font-semibold text-foreground">{item.title}</span>
                  {item.pinned && <Pin className="size-3 text-amber-500" aria-label="Pinned" />}
                </div>
                <span className="text-[11px] text-muted-foreground tabular-nums">{item.timestamp}</span>
              </div>
              <p className="mt-1.5 leading-5 text-muted-foreground">{item.body}</p>
              <p className="mt-1.5 text-[11px] text-muted-foreground/80">By {item.author}</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
