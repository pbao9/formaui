import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

export const glassButtonVariants = cva(
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[scale,filter] duration-200 before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-current before:opacity-0 before:transition-opacity hover:before:opacity-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-96 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        regular: "glass glass-soft text-foreground",
        prominent:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.45),inset_0_-1px_0_oklch(0_0_0/0.15),0_8px_20px_-8px_var(--primary)]",
        clear: "text-foreground",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        default: "h-11 px-5 text-sm",
        lg: "h-13 px-7 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "regular", size: "default" },
  }
)

export type GlassButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof glassButtonVariants> & {
    asChild?: boolean
  }

export function GlassButton({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: GlassButtonProps) {
  const Component = asChild ? Slot.Root : "button"
  return (
    <Component
      data-slot="glass-button"
      type={asChild ? undefined : "button"}
      className={cn(glassButtonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
