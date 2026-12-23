import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

export const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-foreground/9 text-foreground",
        info: "bg-sky-100 text-sky-900 dark:bg-sky-400/18 dark:text-sky-200",
        success: "bg-emerald-100 text-emerald-900 dark:bg-emerald-400/18 dark:text-emerald-200",
        warning: "bg-amber-100 text-amber-950 dark:bg-amber-400/18 dark:text-amber-200",
        danger: "bg-red-100 text-red-900 dark:bg-red-400/18 dark:text-red-200",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
)

export type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    dot?: boolean
  }

export function Badge({ className, tone, dot = false, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
