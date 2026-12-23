"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown, ChevronRight, Globe, Search, ShieldAlert, Terminal } from "lucide-react"

export type AuditLogSurfaceVariant = "solid" | "glass"
export type AuditSeverity = "info" | "warning" | "critical"

export type AuditFieldChange = {
  field: string
  before: string
  after: string
}

export type AuditLogEntry = {
  id: string
  actor: string
  actorRole?: string
  action: string
  resource: string
  timestamp: string
  ipAddress?: string
  severity?: AuditSeverity
  changes?: AuditFieldChange[]
}

export type AuditLogViewerProps = Omit<React.ComponentProps<"div">, "children"> & {
  title?: string
  entries: AuditLogEntry[]
  variant?: AuditLogSurfaceVariant
}

const severityStyles: Record<AuditSeverity, string> = {
  info: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  critical: "bg-red-500/15 text-red-700 dark:text-red-300",
}

export function AuditLogViewer({
  title = "Audit Trail",
  entries,
  variant = "solid",
  className,
  ...props
}: AuditLogViewerProps) {
  const [query, setQuery] = React.useState("")
  const [severityFilter, setSeverityFilter] = React.useState<"all" | AuditSeverity>("all")
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({})
  const isGlass = variant === "glass"

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter((entry) => {
      const sev = entry.severity ?? "info"
      if (severityFilter !== "all" && sev !== severityFilter) return false
      if (!q) return true
      return (
        entry.actor.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.resource.toLowerCase().includes(q)
      )
    })
  }, [entries, query, severityFilter])

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <div
      data-slot="audit-log-viewer"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="size-4 text-primary" aria-hidden />
          <h3 className="text-sm font-semibold">{title}</h3>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {filtered.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter actor, action, resource..."
              aria-label="Filter audit logs"
              className={cn(
                "h-8 w-48 rounded-lg pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring",
                isGlass ? "glass glass-soft" : "border bg-background"
              )}
            />
          </div>
          <div className="inline-flex rounded-lg border border-border/70 p-0.5 text-[11px]">
            {(["all", "info", "warning", "critical"] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  severityFilter === sev
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">No matching audit events.</p>
        ) : (
          filtered.map((entry) => {
            const sev = entry.severity ?? "info"
            const hasDiff = Boolean(entry.changes?.length)
            const isOpen = Boolean(expanded[entry.id])
            return (
              <div
                key={entry.id}
                className={cn(
                  "rounded-xl p-3 text-xs",
                  isGlass ? "glass glass-soft" : "border border-border/70 bg-background/60"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {hasDiff ? (
                      <button
                        type="button"
                        onClick={() => toggle(entry.id)}
                        aria-expanded={isOpen}
                        aria-label="Toggle change details"
                        className="grid size-5 shrink-0 cursor-pointer place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {isOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                      </button>
                    ) : (
                      <span className="size-5 shrink-0" aria-hidden />
                    )}
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium uppercase", severityStyles[sev])}>
                      {sev}
                    </span>
                    <span className="font-medium text-foreground">{entry.actor}</span>
                    {entry.actorRole && (
                      <span className="hidden text-muted-foreground sm:inline">({entry.actorRole})</span>
                    )}
                    <span className="text-muted-foreground">{entry.action}</span>
                    <span className="truncate font-mono text-[11px] font-medium text-foreground">
                      {entry.resource}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    {entry.ipAddress && (
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Globe className="size-3" aria-hidden />
                        {entry.ipAddress}
                      </span>
                    )}
                    <span className="tabular-nums">{entry.timestamp}</span>
                  </div>
                </div>

                {hasDiff && isOpen && (
                  <div className="mt-2.5 ml-7 space-y-1.5 border-t border-border/60 pt-2.5 font-mono text-[11px]">
                    {entry.changes?.map((change) => (
                      <div key={change.field} className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-foreground">{change.field}:</span>
                        <span className="rounded bg-red-500/12 px-1.5 py-0.5 text-red-700 line-through dark:text-red-300">
                          {change.before}
                        </span>
                        <span aria-hidden className="text-muted-foreground">→</span>
                        <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-300">
                          {change.after}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {sev === "critical" && !hasDiff && (
                  <p className="mt-1.5 ml-7 flex items-center gap-1 text-[11px] text-red-700 dark:text-red-300">
                    <ShieldAlert className="size-3" aria-hidden />
                    Security-sensitive operation logged for compliance review.
                  </p>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
