"use client"

import * as React from "react"
import { cn } from "cn"
import { motion } from "motion/react"
import { Tabs } from "radix-ui"

export type ComponentTab = {
  value: string
  label: string
  content: React.ReactNode
}

export function ComponentTabList({
  tabs,
  active,
  label,
  className,
}: {
  tabs: Pick<ComponentTab, "value" | "label">[]
  active: string
  label: string
  className?: string
}) {
  const id = React.useId()

  return (
    <Tabs.List aria-label={label} className={cn("flex items-center", className)}>
      {tabs.map((tab) => (
        <Tabs.Trigger
          key={tab.value}
          value={tab.value}
          className="relative h-9 shrink-0 rounded-full px-3.5 text-sm whitespace-nowrap font-medium text-foreground/75 data-[state=active]:text-foreground"
        >
          {tab.value === active && (
            <motion.span
              layoutId={id}
              className="absolute inset-0 rounded-full bg-foreground/10"
              transition={{ type: "spring", stiffness: 520, damping: 40 }}
            />
          )}
          <span className="relative">{tab.label}</span>
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  )
}

export function ComponentTabs({ tabs, label }: { tabs: ComponentTab[]; label: string }) {
  const [active, setActive] = React.useState(tabs[0].value)

  return (
    <Tabs.Root value={active} onValueChange={setActive}>
      <ComponentTabList tabs={tabs} active={active} label={label} className="mb-2 flex-wrap" />
      {tabs.map((tab) => (
        <Tabs.Content key={tab.value} value={tab.value}>
          {tab.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
