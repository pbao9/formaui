"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronRight } from "lucide-react"

import { Checkbox } from "@/components/forma-ui/checkbox"

export type GlassTreeNode = {
  id: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
  children?: GlassTreeNode[]
}

export type GlassTreeProps = {
  nodes: GlassTreeNode[]
  label: string
  defaultExpanded?: string[]
  selected?: string | null
  defaultSelected?: string | null
  onSelectedChange?: (id: string) => void
  checkable?: boolean
  checked?: string[]
  defaultChecked?: string[]
  onCheckedChange?: (ids: string[]) => void
  bare?: boolean
  className?: string
}

type Row = { node: GlassTreeNode; depth: number; parent?: string; position: number; count: number }

const leavesOf = (node: GlassTreeNode): GlassTreeNode[] =>
  node.disabled ? [] : node.children?.length ? node.children.flatMap(leavesOf) : [node]

function flatten(
  nodes: GlassTreeNode[],
  expanded: ReadonlySet<string>,
  depth = 0,
  parent?: string
): Row[] {
  return nodes.flatMap((node, index) => [
    { node, depth, parent, position: index + 1, count: nodes.length },
    ...(node.children && expanded.has(node.id)
      ? flatten(node.children, expanded, depth + 1, node.id)
      : []),
  ])
}

export function GlassTree({
  nodes,
  label,
  defaultExpanded = [],
  selected,
  defaultSelected = null,
  onSelectedChange,
  checkable = false,
  checked,
  defaultChecked = [],
  onCheckedChange,
  bare = false,
  className,
}: GlassTreeProps) {
  const root = React.useRef<HTMLUListElement>(null)
  const [expanded, setExpanded] = React.useState<ReadonlySet<string>>(new Set(defaultExpanded))
  const [internalSelected, setInternalSelected] = React.useState(defaultSelected)
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked)
  const [focused, setFocused] = React.useState<string | null>(null)
  const currentSelected = selected === undefined ? internalSelected : selected
  const currentChecked = new Set(checked ?? internalChecked)
  const rows = flatten(nodes, expanded)
  const tabStop =
    rows.find((row) => row.node.id === focused) ??
    rows.find((row) => row.node.id === currentSelected) ??
    rows[0]

  const setOpen = (id: string, open: boolean) => {
    const next = new Set(expanded)
    if (open) next.add(id)
    else next.delete(id)
    setExpanded(next)
  }

  const checkStateOf = (node: GlassTreeNode) => {
    const leaves = leavesOf(node)
    const count = leaves.filter((leaf) => currentChecked.has(leaf.id)).length
    if (count === 0) return false
    return count === leaves.length ? true : ("indeterminate" as const)
  }

  const activate = (node: GlassTreeNode) => {
    if (node.disabled) return
    if (checkable) {
      const leaves = leavesOf(node).map((leaf) => leaf.id)
      const next = new Set(currentChecked)
      const on = checkStateOf(node) !== true
      leaves.forEach((id) => (on ? next.add(id) : next.delete(id)))
      setInternalChecked([...next])
      onCheckedChange?.([...next])
      return
    }
    setInternalSelected(node.id)
    onSelectedChange?.(node.id)
  }

  const focusRow = (id: string | undefined) => {
    if (!id) return
    root.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(id)}"]`)?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent, row: Row) => {
    const { node, parent } = row
    const index = rows.findIndex((entry) => entry.node.id === node.id)
    const open = expanded.has(node.id)
    const action = {
      ArrowDown: () => focusRow(rows[index + 1]?.node.id),
      ArrowUp: () => focusRow(rows[index - 1]?.node.id),
      Home: () => focusRow(rows[0].node.id),
      End: () => focusRow(rows.at(-1)?.node.id),
      ArrowRight: () => {
        if (!node.children) return
        if (open) focusRow(node.children[0]?.id)
        else setOpen(node.id, true)
      },
      ArrowLeft: () => {
        if (node.children && open) setOpen(node.id, false)
        else focusRow(parent)
      },
      Enter: () => activate(node),
      " ": () => activate(node),
    }[event.key]
    if (action) {
      event.preventDefault()
      action()
      return
    }
    if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return
    const match = [...rows.slice(index + 1), ...rows.slice(0, index)].find((entry) =>
      entry.node.label.toLowerCase().startsWith(event.key.toLowerCase())
    )
    focusRow(match?.node.id)
  }

  return (
    <ul
      ref={root}
      role="tree"
      aria-label={label}
      data-slot="glass-tree"
      className={cn(
        "w-full text-sm text-foreground",
        !bare && "glass rounded-3xl p-2.5",
        className
      )}
    >
      {rows.map((row) => {
        const { node, depth } = row
        const open = node.children ? expanded.has(node.id) : undefined
        const checkState = checkable ? checkStateOf(node) : undefined
        const isSelected = !checkable && node.id === currentSelected
        return (
          <li
            key={node.id}
            role="treeitem"
            data-node={node.id}
            tabIndex={node.id === tabStop?.node.id ? 0 : -1}
            aria-level={depth + 1}
            aria-posinset={row.position}
            aria-setsize={row.count}
            aria-expanded={open}
            aria-selected={checkable ? undefined : isSelected}
            aria-checked={
              checkState === undefined
                ? undefined
                : checkState === "indeterminate"
                  ? "mixed"
                  : checkState
            }
            aria-disabled={node.disabled || undefined}
            onFocus={() => setFocused(node.id)}
            onKeyDown={(event) => handleKeyDown(event, row)}
            onClick={() => activate(node)}
            style={{ paddingLeft: 6 + depth * 20 }}
            className={cn(
              "flex min-h-9 cursor-pointer items-center gap-2 rounded-xl pr-3 select-none [&>svg]:size-4 [&>svg]:shrink-0",
              isSelected ? "bg-primary text-primary-foreground" : "glass-hover",
              node.disabled && "cursor-not-allowed opacity-50"
            )}
          >
            <span
              aria-hidden
              onClick={(event) => {
                if (!node.children) return
                event.stopPropagation()
                setOpen(node.id, !open)
              }}
              className="grid size-7 shrink-0 place-items-center rounded-lg"
            >
              {node.children && (
                <ChevronRight className={cn("size-4 transition-transform", open && "rotate-90")} />
              )}
            </span>
            {checkable && (
              <Checkbox
                aria-hidden
                tabIndex={-1}
                size="sm"
                checked={checkState}
                disabled={node.disabled}
                className="pointer-events-none after:hidden"
              />
            )}
            {node.icon}
            <span className="truncate">{node.label}</span>
          </li>
        )
      })}
    </ul>
  )
}
