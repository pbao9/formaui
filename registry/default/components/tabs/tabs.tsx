"use client"

import * as React from "react"
import { cn } from "cn"
import { motion } from "motion/react"
import { Tabs as TabsPrimitive } from "radix-ui"

export type TabItem = {
  value: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
  content: React.ReactNode
}

export type TabsProps = {
  items: TabItem[]
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  variant?: "pill" | "line"
  className?: string
}

export function Tabs({
  items,
  label,
  value,
  defaultValue = items[0]?.value,
  onValueChange,
  variant = "pill",
  className,
}: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const active = value ?? internalValue
  const indicatorId = React.useId()

  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      value={active}
      onValueChange={(next) => {
        setInternalValue(next)
        onValueChange?.(next)
      }}
      className={cn("w-full", className)}
    >
      <TabsPrimitive.List
        aria-label={label}
        className={cn(
          "flex max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          variant === "pill" ? "w-fit rounded-xl bg-foreground/8 p-1" : "gap-5 border-b"
        )}
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn(
              "relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-foreground [&_svg]:size-4",
              variant === "pill" ? "rounded-lg px-4" : "h-11 rounded-sm px-1"
            )}
          >
            {item.value === active && (
              <motion.span
                layoutId={indicatorId}
                className={
                  variant === "pill"
                    ? "absolute inset-0 rounded-lg bg-card shadow-sm"
                    : "absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary"
                }
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative inline-flex items-center gap-2">
              {item.icon}
              {item.label}
            </span>
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {items.map((item) => (
        <TabsPrimitive.Content
          key={item.value}
          value={item.value}
          className="rounded-lg pt-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          {item.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  )
}
