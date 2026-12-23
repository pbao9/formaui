"use client"

import * as React from "react"
import { cn } from "cn"
import { Switch as SwitchPrimitive } from "radix-ui"

export type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root>

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "group/switch peer relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-foreground/45 p-0.5 transition-colors duration-200 after:absolute after:-inset-2 hover:bg-foreground/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block h-6 w-6 rounded-full bg-white shadow-[0_1px_3px_oklch(0_0_0/0.3)] transition-[translate,width] duration-200 ease-out group-active/switch:w-7 data-[state=checked]:translate-x-5 group-active/switch:data-[state=checked]:translate-x-4 motion-reduce:transition-none" />
    </SwitchPrimitive.Root>
  )
}
