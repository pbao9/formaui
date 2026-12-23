import * as React from "react"
import { cn } from "cn"
import { CircleCheck, CircleX, Inbox, Info, TriangleAlert } from "lucide-react"

const statuses = {
  success: { icon: CircleCheck, className: "text-emerald-700 dark:text-emerald-300" },
  error: { icon: CircleX, className: "text-red-700 dark:text-red-300" },
  warning: { icon: TriangleAlert, className: "text-amber-800 dark:text-amber-300" },
  info: { icon: Info, className: "text-primary" },
  empty: { icon: Inbox, className: "text-foreground/75" },
}

export type GlassResultProps = Omit<React.ComponentProps<"section">, "title"> & {
  title: string
  description?: React.ReactNode
  status?: keyof typeof statuses
  icon?: React.ReactNode
  actions?: React.ReactNode
}

export function GlassResult({
  title,
  description,
  status = "info",
  icon,
  actions,
  className,
  children,
  ...props
}: GlassResultProps) {
  const { icon: StatusIcon, className: statusClass } = statuses[status]

  return (
    <section
      data-slot="glass-result"
      className={cn(
        "glass flex w-full max-w-md flex-col items-center rounded-3xl px-6 py-9 text-center text-foreground",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "grid size-16 place-items-center rounded-full bg-current/10 [&_svg]:size-8",
          statusClass
        )}
      >
        {icon ?? <StatusIcon />}
      </span>
      <h3 className="mt-5 text-xl font-semibold text-balance">{title}</h3>
      {description && (
        <div className="mt-2 max-w-[40ch] text-sm leading-6 text-pretty text-foreground/85">
          {description}
        </div>
      )}
      {children && <div className="mt-5 w-full text-left text-sm">{children}</div>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>}
    </section>
  )
}
