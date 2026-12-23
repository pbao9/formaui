"use client"

import * as React from "react"
import { ChevronDown, Copy, Pencil, Trash2 } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"

export default function DropdownMenuDemo() {
  const [pinned, setPinned] = React.useState(true)
  const [last, setLast] = React.useState("Open the menu to act on this page.")

  return (
    <div className="flex flex-col items-center gap-4">
      <DropdownMenu>
        <DropdownMenuTrigger className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-input bg-card px-4 text-sm font-medium hover:bg-accent">
          Page options
          <ChevronDown className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem shortcut="R" onSelect={() => setLast("Renaming the page.")}>
            <Pencil aria-hidden />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem shortcut="⌘D" onSelect={() => setLast("Made a copy.")}>
            <Copy aria-hidden />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Sidebar</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Pin to the top
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={() => setLast("Moved to the bin.")}>
            <Trash2 aria-hidden />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {last}
      </p>
    </div>
  )
}
