"use client"

import * as React from "react"
import { cn } from "cn"
import { motion } from "motion/react"
import { RadioGroup } from "radix-ui"

const sizes = {
  sm: "h-8 px-3 text-xs",
  default: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
}

export type GlassSegmentedOption = {
  value: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
}

export type GlassSegmentedProps = Omit<
  React.ComponentProps<typeof RadioGroup.Root>,
  "children" | "asChild"
> & {
  options: GlassSegmentedOption[]
  size?: keyof typeof sizes
  block?: boolean
}

export function GlassSegmented({
  options,
  value,
  defaultValue = options[0]?.value,
  onValueChange,
  size = "default",
  block = false,
  className,
  ...props
}: GlassSegmentedProps) {
  const id = React.useId()
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = value ?? internalValue

  return (
    <RadioGroup.Root
      data-slot="glass-segmented"
      orientation="horizontal"
      value={current}
      onValueChange={(next) => {
        setInternalValue(next)
        onValueChange?.(next)
      }}
      className={cn(
        "glass glass-soft rounded-full p-1 text-foreground",
        block ? "flex w-full" : "inline-flex",
        className
      )}
      {...props}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "relative rounded-full font-medium whitespace-nowrap disabled:opacity-45",
            sizes[size],
            block && "min-w-0 flex-1"
          )}
        >
          {option.value === current && (
            <motion.span
              layoutId={id}
              className="absolute inset-0 rounded-full bg-background shadow-sm"
              transition={{ type: "spring", stiffness: 520, damping: 40 }}
            />
          )}
          <span className="relative flex items-center justify-center gap-2 [&_svg]:size-4">
            {option.icon}
            <span className="truncate">{option.label}</span>
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
