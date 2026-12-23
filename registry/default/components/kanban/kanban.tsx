"use client"

import * as React from "react"
import { cn } from "cn"

import {
  SortableGroups,
  SortableItem,
  SortableItems,
  useSortableGroup,
} from "@/components/forma-ui/sortable-groups"

export type KanbanColumn = { id: string; name: string }
export type KanbanItem = { id: string; name: string; column: string }

export type KanbanProviderProps<Item extends KanbanItem, Column extends KanbanColumn> = {
  columns: Column[]
  data: Item[]
  onDataChange: (data: Item[]) => void
  onMove?: (item: Item, data: Item[]) => void
  children: (column: Column) => React.ReactNode
  className?: string
}

export function KanbanProvider<Item extends KanbanItem, Column extends KanbanColumn>({
  columns,
  children,
  className,
  ...props
}: KanbanProviderProps<Item, Column>) {
  return (
    <SortableGroups
      groups={columns}
      groupOf={(item) => item.column}
      withGroup={(item, column) => ({ ...item, column })}
      {...props}
    >
      <div
        data-slot="kanban"
        className={cn(
          "grid size-full auto-cols-[minmax(15rem,1fr)] grid-flow-col gap-4 overflow-x-auto",
          className
        )}
      >
        {columns.map(children)}
      </div>
    </SortableGroups>
  )
}

export function KanbanBoard({
  id,
  className,
  ...props
}: Omit<React.ComponentProps<"section">, "id"> & { id: string }) {
  const { ref, isOver } = useSortableGroup(id)
  return (
    <section
      ref={ref}
      data-over={isOver || undefined}
      className={cn(
        "flex min-h-40 min-w-0 flex-col overflow-hidden rounded-xl border bg-muted text-foreground transition-colors data-over:border-primary",
        className
      )}
      {...props}
    />
  )
}

export function KanbanHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      className={cn("flex items-center gap-2 px-3.5 py-3 text-sm font-semibold", className)}
      {...props}
    />
  )
}

export function KanbanCards<Item extends KanbanItem>({
  id,
  children,
  className,
}: {
  id: string
  children: (item: Item, index: number) => React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2 pt-0",
        className
      )}
    >
      <SortableItems<Item> id={id}>{children}</SortableItems>
    </div>
  )
}

export function KanbanCard({
  id,
  name,
  children,
  className,
}: {
  id: string
  name: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <SortableItem
      id={id}
      className={cn(
        "shrink-0 cursor-grab touch-manipulation rounded-lg border bg-card p-3 text-sm text-card-foreground shadow-xs select-none focus-visible:-outline-offset-2",
        className
      )}
      activeClassName="opacity-35"
      overlayClassName="cursor-grabbing shadow-lg"
    >
      {children ?? <p className="font-medium">{name}</p>}
    </SortableItem>
  )
}
