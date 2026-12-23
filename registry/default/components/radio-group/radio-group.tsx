"use client"

import * as React from "react"
import { cn } from "cn"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

const indicatorClass =
  "relative grid size-5 shrink-0 place-items-center rounded-full border border-foreground/45 bg-card transition-colors"

const dot = (
  <RadioGroupPrimitive.Indicator className="size-2 animate-in rounded-full bg-primary-foreground duration-150 zoom-in-50 motion-reduce:animate-none" />
)

export function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("grid gap-3", className)}
      {...props}
    />
  )
}

export function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        indicatorClass,
        "cursor-pointer after:absolute after:-inset-2.5 hover:border-foreground/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary",
        className
      )}
      {...props}
    >
      {dot}
    </RadioGroupPrimitive.Item>
  )
}

export type RadioGroupCardProps = Omit<
  React.ComponentProps<typeof RadioGroupPrimitive.Item>,
  "title" | "children"
> & {
  title: React.ReactNode
  description?: React.ReactNode
  aside?: React.ReactNode
}

export function RadioGroupCard({
  title,
  description,
  aside,
  className,
  ...props
}: RadioGroupCardProps) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-card"
      className={cn(
        "group/radio flex cursor-pointer items-start gap-3 rounded-xl border border-input bg-card p-4 text-left text-sm text-card-foreground transition-colors hover:border-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary/6",
        className
      )}
      {...props}
    >
      <span
        className={cn(
          indicatorClass,
          "group-data-[state=checked]/radio:border-primary group-data-[state=checked]/radio:bg-primary"
        )}
      >
        {dot}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {description && <span className="mt-0.5 block text-muted-foreground">{description}</span>}
      </span>
      {aside && <span className="font-medium tabular-nums">{aside}</span>}
    </RadioGroupPrimitive.Item>
  )
}
