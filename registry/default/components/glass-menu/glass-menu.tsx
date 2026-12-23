"use client"

import * as React from "react"
import { cn } from "cn"
import { ChevronDown } from "lucide-react"
import { Collapsible } from "radix-ui"

export type GlassMenuItem = {
  id: string
  label: string
  icon?: React.ReactNode
  badge?: React.ReactNode
  href?: string
  disabled?: boolean
  children?: GlassMenuItem[]
}

export type GlassMenuGroup = { label?: string; items: GlassMenuItem[] }

export type GlassMenuProps = Omit<React.ComponentProps<"nav">, "children" | "onSelect"> & {
  groups: GlassMenuGroup[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
}

const contains = (item: GlassMenuItem, id: string | undefined): boolean =>
  item.id === id || Boolean(item.children?.some((child) => contains(child, id)))

const rowClass =
  "flex min-h-10 w-full items-center gap-3 rounded-xl py-2 pr-3 text-left text-sm disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 [&>svg]:size-4 [&>svg]:shrink-0"

function MenuEntry({
  item,
  depth,
  current,
  onChoose,
}: {
  item: GlassMenuItem
  depth: number
  current: string | undefined
  onChoose: (id: string) => void
}) {
  const [open, setOpen] = React.useState(() => contains(item, current))
  const style = { paddingLeft: 12 + depth * 28 }

  if (item.children) {
    return (
      <li>
        <Collapsible.Root open={open} onOpenChange={setOpen}>
          <Collapsible.Trigger
            disabled={item.disabled}
            style={style}
            className={cn(
              "group glass-hover",
              rowClass,
              contains(item, current) && "font-semibold"
            )}
          >
            {item.icon}
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.badge}
            <ChevronDown
              aria-hidden
              className="transition-transform group-data-[state=open]:rotate-180"
            />
          </Collapsible.Trigger>
          <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
            <ul className="space-y-0.5 pt-0.5">
              {item.children.map((child) => (
                <MenuEntry
                  key={child.id}
                  item={child}
                  depth={depth + 1}
                  current={current}
                  onChoose={onChoose}
                />
              ))}
            </ul>
          </Collapsible.Content>
        </Collapsible.Root>
      </li>
    )
  }

  const active = item.id === current
  const shared = {
    "aria-current": active ? ("page" as const) : undefined,
    onClick: () => onChoose(item.id),
    style,
    className: cn(
      rowClass,
      active ? "bg-primary font-medium text-primary-foreground" : "glass-hover"
    ),
  }
  const content = (
    <>
      {item.icon}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge}
    </>
  )

  return (
    <li>
      {item.href && !item.disabled ? (
        <a href={item.href} {...shared}>
          {content}
        </a>
      ) : (
        <button type="button" disabled={item.disabled} {...shared}>
          {content}
        </button>
      )}
    </li>
  )
}

export function GlassMenu({
  groups,
  value,
  defaultValue,
  onValueChange,
  className,
  ...props
}: GlassMenuProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = value ?? internalValue

  return (
    <nav
      data-slot="glass-menu"
      className={cn("glass w-64 space-y-4 rounded-3xl p-2.5 text-foreground", className)}
      {...props}
    >
      {groups.map((group, index) => (
        <div key={group.label ?? index}>
          {group.label && (
            <p className="px-3 pt-1.5 pb-1 text-xs text-foreground/75">{group.label}</p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <MenuEntry
                key={item.id}
                item={item}
                depth={0}
                current={current}
                onChoose={(id) => {
                  setInternalValue(id)
                  onValueChange?.(id)
                }}
              />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
