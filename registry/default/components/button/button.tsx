"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { ChevronDown, LoaderCircle } from "lucide-react"
import { DropdownMenu as DropdownMenuPrimitive, Slot } from "radix-ui"

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-[background-color,border-color,color,scale,filter] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97] active:brightness-95 disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress aria-busy:active:scale-100 aria-busy:active:brightness-100 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        solid: "bg-primary text-primary-foreground hover:bg-primary/90",
        gradient:
          "bg-linear-to-b from-[color-mix(in_oklab,var(--primary)_86%,white)] to-[color-mix(in_oklab,var(--primary)_84%,black)] text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.3),inset_0_0_0_1px_oklch(0_0_0/0.12),0_1px_2px_oklch(0_0_0/0.2)] hover:brightness-92",
        soft: "bg-primary/12 text-primary hover:bg-primary/18",
        outline: "border border-input bg-card text-card-foreground hover:bg-accent",
        ghost: "text-foreground hover:bg-foreground/8",
        danger:
          "bg-red-700 text-white hover:bg-red-800 dark:bg-red-700 dark:hover:bg-red-600",
      },
      size: {
        sm: "h-9 px-3.5 text-sm",
        default: "h-11 px-5 text-sm",
        lg: "h-13 px-7 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "solid", size: "default" },
  }
)

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  children,
  onClick,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className)

  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} onClick={onClick} {...props}>
        {children}
      </Slot.Root>
    )
  }

  return (
    <button
      type="button"
      data-slot="button"
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      className={classes}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...props}
    >
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <LoaderCircle className="animate-spin" aria-hidden />
        </span>
      )}
      <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>
        {children}
      </span>
    </button>
  )
}

type SplitVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>
type SplitSize = "sm" | "default" | "lg"

const splitSurface: Record<SplitVariant, string> = {
  solid: "bg-primary text-primary-foreground",
  gradient:
    "bg-linear-to-b from-[color-mix(in_oklab,var(--primary)_86%,white)] to-[color-mix(in_oklab,var(--primary)_84%,black)] text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.3),inset_0_0_0_1px_oklch(0_0_0/0.12),0_1px_2px_oklch(0_0_0/0.2)]",
  soft: "bg-primary/12 text-primary",
  outline: "border border-input bg-card text-card-foreground",
  ghost: "text-foreground",
  danger: "bg-red-700 text-white dark:bg-red-700",
}

const splitHover: Record<SplitVariant, string> = {
  solid: "hover:bg-black/12 dark:hover:bg-white/12",
  gradient: "hover:bg-black/12 dark:hover:bg-white/12",
  soft: "hover:bg-primary/10",
  outline: "hover:bg-accent",
  ghost: "hover:bg-foreground/8",
  danger: "hover:bg-black/15",
}

const splitDivider: Record<SplitVariant, string> = {
  solid: "bg-primary-foreground/25",
  gradient: "bg-primary-foreground/25",
  soft: "bg-primary/25",
  outline: "bg-input",
  ghost: "bg-border",
  danger: "bg-white/25",
}

const splitActionSize: Record<SplitSize, string> = {
  sm: "h-9 px-3.5 text-sm",
  default: "h-11 px-4.5 text-sm",
  lg: "h-13 px-6 text-base",
}

const splitTriggerSize: Record<SplitSize, string> = {
  sm: "h-9 w-9",
  default: "h-11 w-10",
  lg: "h-13 w-12",
}

export type SplitButtonItem = {
  id: string
  label: React.ReactNode
  icon?: React.ReactNode
  shortcut?: string
  tone?: "default" | "danger"
  disabled?: boolean
  onSelect?: () => void
}

export type SplitButtonProps = Omit<React.ComponentProps<"button">, "children"> & {
  variant?: SplitVariant
  size?: SplitSize
  loading?: boolean
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  children: React.ReactNode
  items: SplitButtonItem[]
  menuLabel?: string
  menuAlign?: "start" | "center" | "end"
  triggerAriaLabel?: string
}

export function SplitButton({
  className,
  variant = "solid",
  size = "default",
  loading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  children,
  items,
  menuLabel,
  menuAlign = "end",
  triggerAriaLabel = "More options",
  onClick,
  ...props
}: SplitButtonProps) {
  return (
    <div
      data-slot="split-button"
      className={cn(
        "inline-flex shrink-0 items-stretch rounded-lg font-medium",
        splitSurface[variant],
        disabled && "opacity-50",
        className
      )}
    >
      <button
        type="button"
        disabled={disabled}
        aria-busy={loading || undefined}
        aria-disabled={loading || undefined}
        onClick={loading ? (event) => event.preventDefault() : onClick}
        className={cn(
          "relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-l-[inherit] whitespace-nowrap transition-[background-color,scale] duration-150 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:pointer-events-none aria-busy:cursor-progress aria-busy:active:scale-100 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
          splitActionSize[size],
          splitHover[variant]
        )}
        {...props}
      >
        {loading && (
          <span className="absolute inset-0 grid place-items-center">
            <LoaderCircle className="animate-spin" aria-hidden />
          </span>
        )}
        <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>
          {leadingIcon}
          {children}
        </span>
      </button>
      <span aria-hidden className={cn("w-px shrink-0 self-stretch", splitDivider[variant])} />
      <DropdownMenuPrimitive.Root>
        <DropdownMenuPrimitive.Trigger
          type="button"
          disabled={disabled}
          aria-label={triggerAriaLabel}
          className={cn(
            "grid shrink-0 cursor-pointer place-items-center rounded-r-[inherit] transition-[background-color,scale] duration-150 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96] disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&[data-state=open]>svg]:rotate-180",
            splitTriggerSize[size],
            splitHover[variant]
          )}
        >
          {trailingIcon ?? <ChevronDown className="transition-transform duration-150" aria-hidden />}
        </DropdownMenuPrimitive.Trigger>
        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content
            align={menuAlign}
            sideOffset={6}
            collisionPadding={12}
            className="z-50 flex max-h-(--radix-dropdown-menu-content-available-height) min-w-48 origin-(--radix-dropdown-menu-content-transform-origin) flex-col rounded-xl border bg-popover text-popover-foreground shadow-lg data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
          >
            <div className="min-h-0 overflow-y-auto p-1">
              {menuLabel && (
                <DropdownMenuPrimitive.Label className="px-2.5 pt-2 pb-1 text-xs text-muted-foreground">
                  {menuLabel}
                </DropdownMenuPrimitive.Label>
              )}
              {items.map((item) => (
                <DropdownMenuPrimitive.Item
                  key={item.id}
                  disabled={item.disabled}
                  onSelect={item.onSelect}
                  className={cn(
                    "relative flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0",
                    item.tone === "danger" &&
                      "text-red-700 data-highlighted:bg-red-500/12 data-highlighted:text-red-800 dark:text-red-300 dark:data-highlighted:text-red-200"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <kbd className="ml-auto pl-6 font-sans text-xs opacity-75">
                      {item.shortcut}
                    </kbd>
                  )}
                </DropdownMenuPrimitive.Item>
              ))}
            </div>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuPrimitive.Root>
    </div>
  )
}
