import * as React from "react"
import { cn } from "cn"

export type SaasHeroProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  description: React.ReactNode
  actions?: React.ReactNode
  note?: React.ReactNode
  media?: React.ReactNode
  layout?: "split" | "centered"
}

export function SaasHero({
  title,
  description,
  actions,
  note,
  media,
  layout = "split",
  className,
  children,
  ...props
}: SaasHeroProps) {
  const split = layout === "split"

  return (
    <section
      data-slot="saas-hero"
      className={cn("@container w-full overflow-hidden text-foreground", className)}
      {...props}
    >
      <div
        className={cn(
          "mx-auto grid max-w-7xl gap-x-14 gap-y-12 px-5 py-14 @2xl:px-8 @2xl:py-20",
          split
            ? "items-center @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
            : "justify-items-center text-center"
        )}
      >
        <div className={cn("min-w-0", !split && "flex max-w-3xl flex-col items-center")}>
          <h1 className="text-[clamp(2.5rem,7cqi,4.5rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance">
            {title}
          </h1>
          <p className="mt-6 max-w-[50ch] text-lg leading-8 text-pretty text-muted-foreground">
            {description}
          </p>
          {actions && (
            <div className={cn("mt-8 flex flex-wrap gap-3", !split && "justify-center")}>
              {actions}
            </div>
          )}
          {note && <div className="mt-5 text-sm text-muted-foreground">{note}</div>}
        </div>
        {media && <div className={cn("w-full min-w-0", !split && "max-w-5xl")}>{media}</div>}
      </div>
      {children}
    </section>
  )
}
