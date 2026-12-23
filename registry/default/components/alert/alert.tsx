import * as React from "react"
import { cn } from "cn"
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react"

const tones = {
  info: {
    icon: Info,
    accent: "text-sky-700 dark:text-sky-300",
    surface: "bg-sky-500/8 border-sky-600/30",
  },
  success: {
    icon: CircleCheck,
    accent: "text-emerald-700 dark:text-emerald-300",
    surface: "bg-emerald-500/8 border-emerald-600/30",
  },
  warning: {
    icon: TriangleAlert,
    accent: "text-amber-700 dark:text-amber-300",
    surface: "bg-amber-500/10 border-amber-600/35",
  },
  danger: {
    icon: CircleAlert,
    accent: "text-red-700 dark:text-red-300",
    surface: "bg-red-500/8 border-red-600/30",
  },
}

export type AlertProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode
  tone?: keyof typeof tones
  action?: React.ReactNode
  onDismiss?: () => void
}

export function Alert({
  title,
  tone = "info",
  action,
  onDismiss,
  className,
  children,
  ...props
}: AlertProps) {
  const { icon: Icon, accent, surface } = tones[tone]

  return (
    <div
      data-slot="alert"
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border p-4 text-sm text-foreground",
        surface,
        className
      )}
      {...props}
    >
      <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", accent)} />
      <div className="min-w-0 flex-1">
        <p className="leading-6 font-medium">{title}</p>
        {children && <div className="leading-6 text-foreground/80">{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="-m-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
