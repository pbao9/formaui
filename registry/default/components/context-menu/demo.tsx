"use client"

import * as React from "react"
import { Copy, Pencil, Trash2 } from "lucide-react"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu"

export default function ContextMenuDemo() {
  const [pinned, setPinned] = React.useState(true)
  const [last, setLast] = React.useState("Nothing chosen yet.")

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <ContextMenu>
        <ContextMenuTrigger
          tabIndex={0}
          className="flex h-44 w-full items-center justify-center rounded-xl border border-dashed border-input bg-card px-6 text-center text-sm select-none data-[state=open]:bg-accent"
        >
          Right-click or press and hold
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem shortcut="R" onSelect={() => setLast("Renaming the page.")}>
            <Pencil aria-hidden />
            Rename
          </ContextMenuItem>
          <ContextMenuItem shortcut="⌘D" onSelect={() => setLast("Made a copy.")}>
            <Copy aria-hidden />
            Duplicate
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuLabel>Sidebar</ContextMenuLabel>
          <ContextMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Pin to the top
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuItem tone="danger" onSelect={() => setLast("Moved to the bin.")}>
            <Trash2 aria-hidden />
            Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {last}
      </p>
    </div>
  )
}
