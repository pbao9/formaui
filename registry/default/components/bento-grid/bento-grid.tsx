import * as React from "react"
import { cn } from "cn"

const columnSpans = {
  1: "",
  2: "@lg:col-span-2",
  3: "@lg:col-span-2 @4xl:col-span-3",
  4: "@lg:col-span-2 @4xl:col-span-4",
} as const

const rowSpans = {
  1: "",
  2: "@lg:row-span-2",
} as const

export function BentoGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className="@container w-full">
      <div
        data-slot="bento-grid"
        className={cn(
          "grid auto-rows-[minmax(11rem,auto)] grid-cols-1 gap-3 @lg:grid-cols-2 @4xl:grid-cols-4",
          className
        )}
        {...props}
      />
    </div>
  )
}

export type BentoItemProps = Omit<React.ComponentProps<"article">, "title"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  href?: string
  colSpan?: keyof typeof columnSpans
  rowSpan?: keyof typeof rowSpans
}

export function BentoItem({
  title,
  description,
  icon,
  href,
  colSpan = 1,
  rowSpan = 1,
  className,
  children,
  ...props
}: BentoItemProps) {
  return (
    <article
      data-slot="bento-item"
      className={cn(
        "group/bento relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground transition-colors",
        href && "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring hover:border-foreground/25",
        columnSpans[colSpan],
        rowSpans[rowSpan],
        className
      )}
      {...props}
    >
      {children && <div className="relative min-h-0 flex-1">{children}</div>}
      {(title || description || icon) && (
        <div className={cn("flex flex-col gap-1 p-5", !children && "mt-auto")}>
          {icon && (
            <span className="mb-2 text-muted-foreground [&_svg]:size-5" aria-hidden>
              {icon}
            </span>
          )}
          {title && (
            <h3 className="font-medium">
              {href ? (
                <a href={href} className="outline-none after:absolute after:inset-0">
                  {title}
                </a>
              ) : (
                title
              )}
            </h3>
          )}
          {description && (
            <p className="text-sm leading-6 text-pretty text-muted-foreground">{description}</p>
          )}
        </div>
      )}
    </article>
  )
}
