"use client"

import * as React from "react"
import { cn } from "cn"
import { Plus } from "lucide-react"
import { DropdownMenu } from "radix-ui"

export type GlassFloatAction = {
  label: string
  icon: React.ReactNode
  onSelect: () => void
  disabled?: boolean
}

export type GlassFloatButtonProps = Omit<
  React.ComponentProps<typeof DropdownMenu.Trigger>,
  "asChild" | "children"
> & {
  label: string
  icon?: React.ReactNode
  actions?: GlassFloatAction[]
}

const buttonClass =
  "glass fixed right-6 bottom-6 z-40 grid size-14 place-items-center rounded-full text-foreground transition-transform hover:scale-105 active:scale-95 motion-reduce:transform-none [&_svg]:size-6"

export function GlassFloatButton({
  label,
  icon = <Plus />,
  actions,
  className,
  ...props
}: GlassFloatButtonProps) {
  if (!actions) {
    return (
      <button
        type="button"
        data-slot="glass-float-button"
        aria-label={label}
        className={cn(buttonClass, className)}
        {...props}
      >
        {icon}
      </button>
    )
  }

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        data-slot="glass-float-button"
        aria-label={label}
        className={cn(
          buttonClass,
          "[&_svg]:transition-transform data-[state=open]:[&_svg]:rotate-45",
          className
        )}
        {...props}
      >
        {icon}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="top"
          align="end"
          sideOffset={12}
          collisionPadding={12}
          className="z-50 flex flex-col items-end gap-2 outline-none"
        >
          {actions.map((action, index) => (
            <DropdownMenu.Item
              key={action.label}
              disabled={action.disabled}
              onSelect={action.onSelect}
              style={{ animationDelay: `${(actions.length - 1 - index) * 35}ms` }}
              className="glass relative flex h-11 cursor-pointer animate-in items-center gap-3 rounded-full pr-4 pl-5 text-sm font-medium text-foreground duration-200 outline-none select-none fill-mode-backwards zoom-in-75 slide-in-from-bottom-3 data-disabled:opacity-50 before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-current before:opacity-0 before:transition-opacity data-highlighted:before:opacity-10 motion-reduce:animate-none [&_svg]:size-4.5"
            >
              {action.label}
              {action.icon}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
