"use client"

import * as React from "react"
import { cn } from "cn"
import { Check } from "lucide-react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

const itemClass =
  "relative flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0"

export const DropdownMenu = DropdownMenuPrimitive.Root
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger
export const DropdownMenuGroup = DropdownMenuPrimitive.Group

export type DropdownMenuFinish = "solid" | "glass" | "dark"

const finishClass: Record<DropdownMenuFinish, string> = {
  solid: "border bg-popover shadow-lg",
  glass: "glass",
  dark: "dark border bg-popover shadow-xl",
}

function ArrowTip({ finish }: { finish: DropdownMenuFinish }) {
  return React.createElement(
    DropdownMenuPrimitive.Arrow,
    { asChild: true, width: 18, height: 9 },
    <svg viewBox="0 0 18 9" className={cn("overflow-visible", finish === "dark" && "dark")}>
      <path
        d="M0 -1.5H18V0L10.5 7.5Q9 9 7.5 7.5L0 0Z"
        className={finish === "glass" ? "fill-white/80 dark:fill-white/25" : "fill-popover"}
      />
      {finish !== "glass" && <path d="M0 0L7.5 7.5Q9 9 10.5 7.5L18 0" className="fill-none stroke-border" />}
    </svg>
  )
}

export type DropdownMenuContentProps = React.ComponentProps<typeof DropdownMenuPrimitive.Content> & {
  finish?: DropdownMenuFinish
  arrow?: boolean
}

export function DropdownMenuContent({
  className,
  children,
  finish = "solid",
  arrow = false,
  sideOffset = arrow ? 2 : 6,
  ...props
}: DropdownMenuContentProps) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        data-finish={finish}
        sideOffset={sideOffset}
        collisionPadding={12}
        arrowPadding={14}
        className={cn(
          "z-50 flex max-h-(--radix-dropdown-menu-content-available-height) min-w-52 origin-(--radix-dropdown-menu-content-transform-origin) flex-col rounded-xl text-popover-foreground data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none",
          finishClass[finish],
          className
        )}
        {...props}
      >
        <div className="min-h-0 overflow-y-auto p-1">{children}</div>
        {arrow && <ArrowTip finish={finish} />}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  )
}

export type DropdownMenuItemProps = React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  shortcut?: string
  tone?: "default" | "danger"
}

export function DropdownMenuItem({
  className,
  children,
  shortcut,
  tone = "default",
  ...props
}: DropdownMenuItemProps) {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        itemClass,
        tone === "danger" &&
          "text-red-700 data-highlighted:bg-red-500/12 data-highlighted:text-red-800 dark:text-red-300 dark:data-highlighted:text-red-200",
        className
      )}
      {...props}
    >
      {children}
      {shortcut && <kbd className="ml-auto pl-6 font-sans text-xs opacity-75">{shortcut}</kbd>}
    </DropdownMenuPrimitive.Item>
  )
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem className={cn(itemClass, "pr-9", className)} {...props}>
      {children}
      <DropdownMenuPrimitive.ItemIndicator className="absolute right-2.5">
        <Check />
      </DropdownMenuPrimitive.ItemIndicator>
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn("px-2.5 pt-2 pb-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

export function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}
