"use client"

import * as React from "react"
import { cn } from "cn"

import {
  SortableGroups,
  SortableItem,
  SortableItems,
  useSortableGroup,
} from "@/components/forma-ui/sortable-groups"

export type ListGroupData = { id: string; name: string }
export type ListItemData = { id: string; name: string; group: string }

export type ListProviderProps<Item extends ListItemData, Group extends ListGroupData> = {
  groups: Group[]
  data: Item[]
  onDataChange: (data: Item[]) => void
  onMove?: (item: Item, data: Item[]) => void
  children: (group: Group) => React.ReactNode
  className?: string
}

export function ListProvider<Item extends ListItemData, Group extends ListGroupData>({
  groups,
  children,
  className,
  ...props
}: ListProviderProps<Item, Group>) {
  return (
    <SortableGroups
      groups={groups}
      groupOf={(item) => item.group}
      withGroup={(item, group) => ({ ...item, group })}
      {...props}
    >
      <div
        data-slot="list"
        className={cn(
          "flex size-full flex-col overflow-y-auto rounded-xl border bg-card text-card-foreground",
          className
        )}
      >
        {groups.map(children)}
      </div>
    </SortableGroups>
  )
}

export function ListGroup({
  id,
  className,
  ...props
}: Omit<React.ComponentProps<"section">, "id"> & { id: string }) {
  const { ref, isOver } = useSortableGroup(id)
  return (
    <section
      ref={ref}
      data-over={isOver || undefined}
      className={cn("transition-colors data-over:bg-primary/8", className)}
      {...props}
    />
  )
}

export function ListHeader({
  name,
  color,
  count,
  children,
  className,
}: {
  name?: string
  color?: string
  count?: number
  children?: React.ReactNode
  className?: string
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-10 flex items-center gap-2.5 bg-muted px-4 py-2.5 text-sm",
        className
      )}
    >
      {children ?? (
        <>
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <h3 className="font-semibold">{name}</h3>
          {count !== undefined && (
            <span className="text-muted-foreground tabular-nums">{count}</span>
          )}
        </>
      )}
    </header>
  )
}

export function ListItems<Item extends ListItemData>({
  id,
  children,
  className,
}: {
  id: string
  children: (item: Item, index: number) => React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex min-h-14 flex-col gap-1.5 p-2", className)}>
      <SortableItems<Item> id={id}>{children}</SortableItems>
    </div>
  )
}

export function ListItem({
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
        "flex min-h-10 cursor-grab touch-manipulation items-center gap-2.5 rounded-lg border bg-card px-3 py-2 text-sm text-card-foreground select-none focus-visible:-outline-offset-2",
        className
      )}
      activeClassName="opacity-35"
      overlayClassName="cursor-grabbing shadow-lg"
    >
      {children ?? <p className="truncate font-medium">{name}</p>}
    </SortableItem>
  )
}
