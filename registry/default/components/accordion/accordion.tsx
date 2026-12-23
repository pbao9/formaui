"use client"

import * as React from "react"
import { cn } from "cn"
import { Plus } from "lucide-react"
import { Accordion as AccordionPrimitive } from "radix-ui"

export type AccordionItem = {
  value: string
  title: React.ReactNode
  content: React.ReactNode
  disabled?: boolean
}

export type AccordionProps = {
  items: AccordionItem[]
  multiple?: boolean
  defaultValue?: string[]
  className?: string
}

export function Accordion({
  items,
  multiple = false,
  defaultValue = [],
  className,
}: AccordionProps) {
  const children = items.map((item) => (
    <AccordionPrimitive.Item key={item.value} value={item.value} disabled={item.disabled}>
      <AccordionPrimitive.Header>
        <AccordionPrimitive.Trigger className="group/trigger flex w-full cursor-pointer items-center justify-between gap-6 rounded-md py-4 text-left font-medium hover:text-foreground/75 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50">
          {item.title}
          <Plus
            aria-hidden
            className="size-4.5 shrink-0 transition-transform duration-200 group-data-[state=open]/trigger:rotate-45 motion-reduce:transition-none"
          />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none">
        <div className="max-w-[65ch] pb-5 leading-7 text-muted-foreground">{item.content}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  ))
  const classes = cn("w-full divide-y border-y", className)

  return multiple ? (
    <AccordionPrimitive.Root
      data-slot="accordion"
      type="multiple"
      defaultValue={defaultValue}
      className={classes}
    >
      {children}
    </AccordionPrimitive.Root>
  ) : (
    <AccordionPrimitive.Root
      data-slot="accordion"
      type="single"
      collapsible
      defaultValue={defaultValue[0]}
      className={classes}
    >
      {children}
    </AccordionPrimitive.Root>
  )
}
