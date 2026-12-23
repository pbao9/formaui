import * as React from "react"
import { cn } from "cn"

const tones = {
  default: "bg-foreground/70",
  primary: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-600",
}

export type GlassTimelineItem = {
  title: string
  time?: string
  description?: React.ReactNode
  icon?: React.ReactNode
  tone?: keyof typeof tones
  pending?: boolean
}

export type GlassTimelineProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: GlassTimelineItem[]
  layout?: "start" | "alternate"
}

export function GlassTimeline({
  items,
  layout = "start",
  className,
  ...props
}: GlassTimelineProps) {
  const alternate = layout === "alternate"

  return (
    <div
      data-slot="glass-timeline"
      className={cn("glass @container w-full rounded-3xl p-6 text-foreground", className)}
      {...props}
    >
      <ol>
        {items.map((item, index) => (
          <li
            key={`${item.title}-${index}`}
            className={cn(
              "relative pb-6 pl-10 last:pb-0",
              alternate && "@lg:w-1/2",
              alternate &&
                (index % 2 ? "@lg:ml-[50%]" : "@lg:-left-0 @lg:pr-10 @lg:pl-0 @lg:text-right")
            )}
          >
            {index < items.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-7 -bottom-1 left-2.75 border-l-2 border-foreground/20",
                  items[index + 1].pending && "border-dashed",
                  alternate && !(index % 2) && "@lg:right-[-1px] @lg:left-auto",
                  alternate && index % 2 && "@lg:left-[-1px]"
                )}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "absolute top-0 left-0 grid size-6 place-items-center",
                alternate && (index % 2 ? "@lg:-left-3" : "@lg:-right-3 @lg:left-auto")
              )}
            >
              {item.icon ? (
                <span className="grid place-items-center [&_svg]:size-5">{item.icon}</span>
              ) : (
                <span
                  className={cn(
                    "size-3 rounded-full",
                    tones[item.tone ?? "default"],
                    item.pending && "animate-pulse motion-reduce:animate-none"
                  )}
                />
              )}
            </span>
            {item.time && (
              <p className="text-xs leading-6 text-foreground/80 tabular-nums">{item.time}</p>
            )}
            <p className="text-sm leading-6 font-semibold">{item.title}</p>
            {item.description && (
              <div className="text-sm leading-6 text-foreground/85">{item.description}</div>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
