"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, ChevronDown } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"

export type SelectOption = {
  value: string
  label: string
  icon?: React.ReactNode
  disabled?: boolean
}

export type SelectGroup = {
  label?: string
  options: SelectOption[]
}

export type SelectSide = "top" | "right" | "bottom" | "left"
export type SelectAlign = "start" | "center" | "end"

export const selectTriggerClass =
  "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-base text-card-foreground transition-colors hover:border-foreground/35 outline-none focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 data-placeholder:text-muted-foreground sm:text-sm [&>span:first-child]:truncate"

const sideOffset = 6
const collisionPadding = 12

export function useSelectSide(side: SelectSide, minWidth = 0) {
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [cramped, setCramped] = React.useState(false)

  const measure = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const room = Math.max(rect.left, document.documentElement.clientWidth - rect.right)
    setCramped(room < Math.max(rect.width, minWidth) + sideOffset + collisionPadding)
  }

  const sideways = side === "left" || side === "right"
  return { triggerRef, measure, side: sideways && cramped ? ("bottom" as const) : side }
}

export type SelectProps = Omit<React.ComponentProps<typeof SelectPrimitive.Root>, "children"> & {
  groups: SelectGroup[]
  placeholder?: string
  side?: SelectSide
  align?: SelectAlign
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export function Select({
  groups,
  placeholder = "Choose an option",
  side = "bottom",
  align = "start",
  onOpenChange,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  "aria-invalid": ariaInvalid,
  ...props
}: SelectProps) {
  const { triggerRef, measure, side: openSide } = useSelectSide(side)

  return (
    <SelectPrimitive.Root
      onOpenChange={(open) => {
        measure()
        onOpenChange?.(open)
      }}
      {...props}
    >
      <SelectPrimitive.Trigger
        ref={triggerRef}
        id={id}
        data-slot="select"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-invalid={ariaInvalid}
        className={cn(selectTriggerClass, className)}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <ChevronDown className="size-4 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          side={openSide}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <SelectPrimitive.Viewport className="max-h-72 p-1">
            {groups.map((group, index) => (
              <SelectPrimitive.Group key={group.label ?? index}>
                {group.label && (
                  <SelectPrimitive.Label className="px-2.5 pt-2.5 pb-1 text-xs text-muted-foreground">
                    {group.label}
                  </SelectPrimitive.Label>
                )}
                {group.options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="flex min-h-9 cursor-default items-center justify-between gap-4 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4"
                  >
                    <SelectPrimitive.ItemText>
                      <span className="flex items-center gap-2.5">
                        {option.icon}
                        {option.label}
                      </span>
                    </SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator>
                      <Check />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Group>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
