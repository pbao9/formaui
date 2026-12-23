"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown } from "lucide-react"
import { Popover } from "radix-ui"

import { GlassTree, type GlassTreeNode } from "@/components/forma-ui/glass-tree"

export type GlassTreeSelectProps = {
  nodes: GlassTreeNode[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  checkable?: boolean
  defaultExpanded?: string[]
  placeholder?: string
  name?: string
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
}

function findPaths(
  nodes: GlassTreeNode[],
  ids: string[],
  parents: GlassTreeNode[] = []
): GlassTreeNode[][] {
  return nodes.flatMap((node) => {
    const path = [...parents, node]
    return [
      ...(ids.includes(node.id) ? [path] : []),
      ...findPaths(node.children ?? [], ids, path),
    ]
  })
}

export function GlassTreeSelect({
  nodes,
  value,
  defaultValue = [],
  onValueChange,
  checkable = false,
  defaultExpanded = [],
  placeholder = "Choose an item",
  name,
  disabled,
  className,
  ...props
}: GlassTreeSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = value ?? internalValue
  const paths = findPaths(nodes, current)
  const text = paths.map((path) => path.at(-1)?.label).join(", ")
  const parents = paths.flatMap((path) => path.slice(0, -1).map((node) => node.id))

  const change = (next: string[]) => {
    setInternalValue(next)
    onValueChange?.(next)
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        data-slot="glass-tree-select"
        type="button"
        role="combobox"
        disabled={disabled}
        className={cn(
          "glass glass-soft flex h-11 w-full items-center justify-between gap-2 rounded-xl px-3.5 text-left text-sm text-foreground disabled:opacity-50",
          className
        )}
        {...props}
      >
        <span className={cn("truncate", !text && "text-foreground/75")}>{text || placeholder}</span>
        <span className="flex shrink-0 items-center gap-2">
          {checkable && current.length > 1 && (
            <span className="rounded-full bg-foreground/10 px-2 py-0.5 text-xs font-medium tabular-nums">
              {current.length}
              <span className="sr-only"> chosen</span>
            </span>
          )}
          <ChevronDown className="size-4" aria-hidden />
        </span>
      </Popover.Trigger>
      {name &&
        current.map((id) => (
          <input key={id} type="hidden" name={name} value={id} disabled={disabled} />
        ))}
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          collisionPadding={12}
          aria-label={placeholder}
          className="glass glass-strong z-50 max-h-[min(20rem,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) min-w-56 origin-(--radix-popover-content-transform-origin) overflow-y-auto overscroll-contain rounded-2xl p-1 text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <GlassTree
            bare
            label={placeholder}
            nodes={nodes}
            defaultExpanded={[...defaultExpanded, ...parents]}
            checkable={checkable}
            checked={current}
            onCheckedChange={change}
            selected={current[0] ?? null}
            onSelectedChange={(id) => {
              change([id])
              setOpen(false)
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
