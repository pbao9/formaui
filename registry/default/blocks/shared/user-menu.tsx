"use client"

import * as React from "react"
import { cn } from "cn"

import { Avatar } from "@/components/forma-ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/forma-ui/dropdown-menu"

export type User = {
  name: string
  email: string
  avatar?: string
}

export type UserMenuAction = {
  label: string
  icon?: React.ReactNode
  tone?: "default" | "danger"
  onSelect: () => void
}

export type UserMenuProps = Omit<React.ComponentProps<typeof DropdownMenuTrigger>, "asChild"> & {
  user: User
  actions: UserMenuAction[]
  side?: "top" | "bottom"
  align?: "start" | "end"
}

export function UserMenu({
  user,
  actions,
  side = "bottom",
  align = "end",
  className,
  children,
  ...props
}: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Account menu for ${user.name}`}
        className={cn(
          "cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          className
        )}
        {...props}
      >
        {children ?? <Avatar aria-hidden name={user.name} src={user.avatar} size="sm" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={align} className="min-w-60">
        <div className="px-2.5 py-2 text-sm">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        {actions.map((action) => (
          <DropdownMenuItem key={action.label} tone={action.tone} onSelect={action.onSelect}>
            {action.icon}
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
