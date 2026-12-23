"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, Minus } from "lucide-react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

const sizes = {
  sm: "size-4 after:-inset-3 [&_svg]:size-3",
  default: "size-5 after:-inset-2.5 [&_svg]:size-3.5",
  lg: "size-6 after:-inset-2 [&_svg]:size-4",
  xl: "size-7 after:-inset-1.5 [&_svg]:size-5",
}

const radii = {
  none: "rounded-none",
  sm: "rounded-[15%]",
  md: "rounded-[28%]",
  lg: "rounded-[38%]",
  full: "rounded-full",
}

export type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  size?: keyof typeof sizes
  radius?: keyof typeof radii
}

export function Checkbox({ className, size = "default", radius = "md", ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox peer relative grid shrink-0 cursor-pointer place-items-center border border-foreground/45 bg-card text-primary-foreground transition-colors after:absolute hover:border-foreground/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary",
        sizes[size],
        radii[radius],
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="animate-in duration-150 zoom-in-50 motion-reduce:animate-none">
        <Check className="hidden group-data-[state=checked]/checkbox:block" strokeWidth={3} />
        <Minus className="hidden group-data-[state=indeterminate]/checkbox:block" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
