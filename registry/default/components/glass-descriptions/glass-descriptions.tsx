import * as React from "react"
import { cn } from "cn"

const columnClasses = {
  1: "",
  2: "@md:grid-cols-2",
  3: "@md:grid-cols-2 @2xl:grid-cols-3",
  4: "@md:grid-cols-2 @3xl:grid-cols-4",
}

export type GlassDescriptionItem = {
  label: string
  value: React.ReactNode
  wide?: boolean
}

export type GlassDescriptionsProps = Omit<React.ComponentProps<"section">, "children" | "title"> & {
  items: GlassDescriptionItem[]
  title?: string
  actions?: React.ReactNode
  columns?: keyof typeof columnClasses
  layout?: "stacked" | "inline"
}

export function GlassDescriptions({
  items,
  title,
  actions,
  columns = 2,
  layout = "stacked",
  className,
  ...props
}: GlassDescriptionsProps) {
  const titleId = React.useId()

  return (
    <section
      data-slot="glass-descriptions"
      aria-labelledby={title ? titleId : undefined}
      className={cn("glass @container w-full rounded-3xl p-6 text-foreground", className)}
      {...props}
    >
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 id={titleId} className="text-lg font-semibold">
            {title}
          </h3>
          {actions}
        </div>
      )}
      <dl className={cn("grid gap-x-8 text-sm", columnClasses[columns])}>
        {items.map((item) => (
          <div
            key={item.label}
            className={cn(
              "min-w-0 border-t border-foreground/12 py-3",
              layout === "inline" && "flex justify-between gap-4",
              item.wide && "col-span-full"
            )}
          >
            <dt className="text-foreground/75">{item.label}</dt>
            <dd className={cn("font-medium wrap-break-word", layout === "inline" && "text-right")}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
