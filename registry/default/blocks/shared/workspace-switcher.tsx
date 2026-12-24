"use client"

import * as React from "react"
import { cn } from "cn"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/forma-ui/dropdown-menu"
import { Glyph, sidebarFocus, type NavIcon } from "@/components/forma-ui/sidebar-kit"

export type SwitcherWorkspace = {
  id: string
  name: string
  logo: NavIcon
  logoClassName?: string
}

export type WorkspaceSwitching = {
  workspaces: SwitcherWorkspace[]
  workspaceId: string
  onWorkspaceChange: (id: string) => void
}

export function WorkspaceSwitcher({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  indicator = "tabler:selector",
  indicatorClassName,
  className,
}: WorkspaceSwitching & {
  indicator?: string
  indicatorClassName?: string
  className?: string
}) {
  const current = workspaces.find(({ id }) => id === workspaceId) ?? workspaces[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Workspace: ${current.name}. Switch workspace`}
        className={cn(
          "flex min-h-10 min-w-0 items-center gap-2.5 rounded-lg px-2 text-left text-lg font-medium transition-colors hover:bg-foreground/4",
          sidebarFocus,
          className
        )}
      >
        <Glyph icon={current.logo} className={cn("size-8", current.logoClassName)} />
        <span className="truncate group-data-collapsed/sidebar:hidden">{current.name}</span>
        <Glyph
          icon={indicator}
          className={cn(
            "size-4.5 text-muted-foreground group-data-collapsed/sidebar:hidden",
            indicatorClassName
          )}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-56">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        {workspaces.map((workspace) => (
          <DropdownMenuCheckboxItem
            key={workspace.id}
            checked={workspace.id === current.id}
            onCheckedChange={() => onWorkspaceChange(workspace.id)}
          >
            <Glyph icon={workspace.logo} className={cn("size-7", workspace.logoClassName)} />
            {workspace.name}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
