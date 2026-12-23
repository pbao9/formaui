"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown, ChevronRight, Network, Search, Users } from "lucide-react"

export type OrgChartSurfaceVariant = "solid" | "glass"

export type OrgNode = {
  id: string
  name: string
  title: string
  department: string
  location?: string
  initials?: string
  children?: OrgNode[]
}

export type OrgChartTreeProps = Omit<React.ComponentProps<"div">, "children"> & {
  root: OrgNode
  variant?: OrgChartSurfaceVariant
  selectedId?: string
  onSelectNode?: (node: OrgNode) => void
}

function countReports(node: OrgNode): number {
  if (!node.children?.length) return 0
  return node.children.reduce((acc, child) => acc + 1 + countReports(child), 0)
}

function matchesQuery(node: OrgNode, q: string): boolean {
  if (!q) return true
  const hay = `${node.name} ${node.title} ${node.department}`.toLowerCase()
  if (hay.includes(q)) return true
  return Boolean(node.children?.some((child) => matchesQuery(child, q)))
}

function OrgBranch({
  node,
  depth,
  query,
  variant,
  selectedId,
  collapsed,
  onToggle,
  onSelect,
}: {
  node: OrgNode
  depth: number
  query: string
  variant: OrgChartSurfaceVariant
  selectedId?: string
  collapsed: Record<string, boolean>
  onToggle: (id: string) => void
  onSelect?: (node: OrgNode) => void
}) {
  const isGlass = variant === "glass"
  const hasChildren = Boolean(node.children?.length)
  const isCollapsed = Boolean(collapsed[node.id]) && !query
  const reports = countReports(node)
  const isSelected = selectedId === node.id
  const directMatch =
    Boolean(query) &&
    `${node.name} ${node.title} ${node.department}`.toLowerCase().includes(query)

  const initials =
    node.initials ??
    node.name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()

  return (
    <li className="space-y-2">
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl p-2.5 transition-colors",
          isSelected
            ? "border border-primary bg-primary/8"
            : directMatch
              ? "border border-amber-500/60 bg-amber-500/10"
              : isGlass
                ? "glass glass-soft glass-hover"
                : "border border-border/70 bg-background/70 hover:bg-muted/50"
        )}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggle(node.id)}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? `Expand ${node.name}` : `Collapse ${node.name}`}
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {isCollapsed ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
        ) : (
          <span className="size-6 shrink-0" aria-hidden />
        )}

        <button
          type="button"
          onClick={() => onSelect?.(node)}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/12 text-xs font-semibold text-primary">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{node.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                {node.title} · {node.department}
              </p>
            </div>
          </div>
          {reports > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
              <Users className="size-3" aria-hidden />
              {reports}
            </span>
          )}
        </button>
      </div>

      {hasChildren && !isCollapsed && (
        <ul
          className={cn(
            "ml-5 space-y-2 border-l border-border/70 pl-4",
            depth > 2 && "ml-3 pl-3"
          )}
        >
          {node.children
            ?.filter((child) => matchesQuery(child, query))
            .map((child) => (
              <OrgBranch
                key={child.id}
                node={child}
                depth={depth + 1}
                query={query}
                variant={variant}
                selectedId={selectedId}
                collapsed={collapsed}
                onToggle={onToggle}
                onSelect={onSelect}
              />
            ))}
        </ul>
      )}
    </li>
  )
}

export function OrgChartTree({
  root,
  variant = "solid",
  selectedId,
  onSelectNode,
  className,
  ...props
}: OrgChartTreeProps) {
  const [query, setQuery] = React.useState("")
  const [collapsed, setCollapsed] = React.useState<Record<string, boolean>>({})
  const isGlass = variant === "glass"
  const normalized = query.trim().toLowerCase()

  const toggle = (id: string) =>
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <div
      data-slot="org-chart-tree"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
        <div className="flex items-center gap-2">
          <Network className="size-4 text-primary" aria-hidden />
          <h3 className="text-sm font-semibold">Organization Chart</h3>
        </div>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people or teams..."
            aria-label="Search organization chart"
            className={cn(
              "h-8 w-48 rounded-lg pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring",
              isGlass ? "glass glass-soft" : "border bg-background"
            )}
          />
        </div>
      </div>

      <ul className="mt-4">
        <OrgBranch
          node={root}
          depth={0}
          query={normalized}
          variant={variant}
          selectedId={selectedId}
          collapsed={collapsed}
          onToggle={toggle}
          onSelect={onSelectNode}
        />
      </ul>
    </div>
  )
}
